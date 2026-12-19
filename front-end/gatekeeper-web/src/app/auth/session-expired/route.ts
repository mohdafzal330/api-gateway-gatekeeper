import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth/roles";

/**
 * Reached when the backend returns 401 for a signed-in user. Clears the
 * session cookie and sends the user to sign in again. Without this, proxy.ts
 * would keep treating the still-unexpired cookie as valid.
 */
export function GET(request: NextRequest) {
  const response = NextResponse.redirect(new URL("/login", request.url));
  response.cookies.delete(SESSION_COOKIE);
  return response;
}
