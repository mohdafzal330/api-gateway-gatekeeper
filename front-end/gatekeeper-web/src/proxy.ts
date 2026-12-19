import { NextResponse, type NextRequest } from "next/server";
import { readClaims } from "@/lib/auth/jwt";
import { ROLE_HOME, Role, SESSION_COOKIE } from "@/lib/auth/roles";

/** Console areas and the role allowed in each. */
const PROTECTED: { prefix: string; role: Role }[] = [
  { prefix: "/platform", role: Role.PlatformAdmin },
  { prefix: "/tenant", role: Role.TenantAdmin },
];

/**
 * Optimistic route guard: reads only the session cookie (no network calls),
 * so it stays cheap on every navigation and prefetch. Pages re-check the
 * session through the DAL, and the backend verifies the JWT on every call.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const claims = readClaims(request.cookies.get(SESSION_COOKIE)?.value);

  if (pathname === "/login") {
    return claims ? NextResponse.redirect(new URL(ROLE_HOME[claims.role], request.url)) : NextResponse.next();
  }

  const area = PROTECTED.find((a) => pathname === a.prefix || pathname.startsWith(`${a.prefix}/`));
  if (!area) return NextResponse.next();

  if (!claims) {
    const response = NextResponse.redirect(new URL("/login", request.url));
    response.cookies.delete(SESSION_COOKIE); // clear expired/garbled cookie
    return response;
  }
  if (claims.role !== area.role) {
    return NextResponse.redirect(new URL(ROLE_HOME[claims.role], request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/login", "/platform/:path*", "/tenant/:path*"],
};
