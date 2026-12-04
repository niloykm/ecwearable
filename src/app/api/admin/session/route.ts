import { NextRequest, NextResponse } from "next/server";
import {
  isAdminAuthConfigured,
  isRequestAdminAuthenticated,
} from "@/lib/adminAuth";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const authenticated = await isRequestAdminAuthenticated(request);
  return NextResponse.json(
    {
      authenticated,
      configured: isAdminAuthConfigured(),
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
