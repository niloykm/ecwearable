import { NextRequest, NextResponse } from "next/server";
import {
  ADMIN_COOKIE_NAME,
  createAdminSessionToken,
  getAdminCookieOptions,
  isAdminAuthConfigured,
  verifyAdminPassword,
} from "@/lib/adminAuth";

export const runtime = "nodejs";

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000; // 15 minutes
const failedAttemptsByIp = new Map<string, { count: number; resetAt: number }>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

function pruneExpiredAttempts(now: number) {
  if (failedAttemptsByIp.size <= 200) return;
  for (const [ip, record] of failedAttemptsByIp.entries()) {
    if (record.resetAt <= now) {
      failedAttemptsByIp.delete(ip);
    }
  }
}

export async function POST(request: NextRequest) {
  const now = Date.now();
  const clientIp = getClientIp(request);
  pruneExpiredAttempts(now);

  const existingRecord = failedAttemptsByIp.get(clientIp);
  if (
    existingRecord &&
    existingRecord.resetAt > now &&
    existingRecord.count >= MAX_FAILED_ATTEMPTS
  ) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((existingRecord.resetAt - now) / 1000)
    );
    return NextResponse.json(
      {
        success: false,
        error: "Too many login attempts. Please try again later.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(retryAfterSeconds),
        },
      }
    );
  }

  let body: { password?: unknown };
  try {
    body = (await request.json()) as { password?: unknown };
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const password = body?.password;
  if (typeof password !== "string" || password.length === 0) {
    return NextResponse.json(
      { success: false, error: "Password is required." },
      { status: 400 }
    );
  }

  if (!isAdminAuthConfigured()) {
    return NextResponse.json(
      {
        success: false,
        error: "Admin authentication is not configured on this server.",
      },
      { status: 503 }
    );
  }

  if (!verifyAdminPassword(password)) {
    const activeRecord =
      existingRecord && existingRecord.resetAt > now
        ? existingRecord
        : { count: 0, resetAt: now + WINDOW_MS };
    activeRecord.count += 1;
    failedAttemptsByIp.set(clientIp, activeRecord);

    return NextResponse.json(
      { success: false, error: "Invalid admin credentials." },
      { status: 401 }
    );
  }

  failedAttemptsByIp.delete(clientIp);
  const token = createAdminSessionToken();
  if (!token) {
    return NextResponse.json(
      {
        success: false,
        error: "Admin authentication is not configured on this server.",
      },
      { status: 503 }
    );
  }

  const response = NextResponse.json({
    success: true,
    authenticated: true,
  });
  response.cookies.set(ADMIN_COOKIE_NAME, token, getAdminCookieOptions());
  return response;
}
