import crypto from "crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";

export const ADMIN_COOKIE_NAME = "ecw_admin_session";
export const ADMIN_SESSION_TTL_SECONDS = 60 * 60 * 24; // 24 hours

interface AdminSessionPayload {
  sub: "admin";
  iat: number;
  exp: number;
}

export function getAdminPassword(): string | null {
  const value = process.env.ADMIN_PASSWORD?.trim();
  return value ? value : null;
}

export function getSessionSecret(): string | null {
  const value =
    process.env.ADMIN_SESSION_SECRET?.trim() ||
    process.env.JWT_SECRET?.trim();
  return value ? value : null;
}

export function isAdminAuthConfigured(): boolean {
  return Boolean(getAdminPassword() && getSessionSecret());
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyAdminPassword(candidate: string): boolean {
  const configuredPassword = getAdminPassword();
  if (!configuredPassword || !candidate) {
    return false;
  }
  return timingSafeEqualStrings(candidate, configuredPassword);
}

export function createAdminSessionToken(): string | null {
  const secret = getSessionSecret();
  if (!secret) {
    return null;
  }

  const now = Date.now();
  const payload: AdminSessionPayload = {
    sub: "admin",
    iat: now,
    exp: now + ADMIN_SESSION_TTL_SECONDS * 1000,
  };

  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const signature = crypto
    .createHmac("sha256", secret)
    .update(payloadB64)
    .digest("hex");

  return `${payloadB64}.${signature}`;
}

export function verifyAdminSessionToken(token: string | null | undefined): boolean {
  const secret = getSessionSecret();
  if (!secret || !token || typeof token !== "string") {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payloadB64, signature] = parts;
  if (!payloadB64 || !signature) {
    return false;
  }

  try {
    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(payloadB64)
      .digest("hex");

    const sigBuf = Buffer.from(signature, "utf-8");
    const expectedBuf = Buffer.from(expectedSignature, "utf-8");
    if (sigBuf.length !== expectedBuf.length) {
      return false;
    }
    if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) {
      return false;
    }

    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf-8")
    ) as Partial<AdminSessionPayload>;

    if (
      !decoded ||
      decoded.sub !== "admin" ||
      typeof decoded.exp !== "number" ||
      decoded.exp <= Date.now()
    ) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export function getAdminCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict" as const,
    path: "/",
    maxAge: ADMIN_SESSION_TTL_SECONDS,
  };
}

export async function isRequestAdminAuthenticated(
  request?: NextRequest
): Promise<boolean> {
  if (request) {
    const apiToken = process.env.ADMIN_API_TOKEN?.trim();
    const authHeader = request.headers.get("authorization");
    if (apiToken && authHeader?.startsWith("Bearer ")) {
      const candidate = authHeader.slice(7).trim();
      if (candidate && timingSafeEqualStrings(candidate, apiToken)) {
        return true;
      }
    }

    const cookieToken = request.cookies.get(ADMIN_COOKIE_NAME)?.value;
    return verifyAdminSessionToken(cookieToken);
  }

  const cookieStore = await cookies();
  const cookieToken = cookieStore.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminSessionToken(cookieToken);
}
