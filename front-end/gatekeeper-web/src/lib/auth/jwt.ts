import { isConsoleRole, type Role } from "./roles";

/**
 * Claims the console relies on. The token is signed by the backend with a
 * secret the frontend does not hold, so these claims are only used for
 * *optimistic* decisions (routing, showing UI). Every backend call re-verifies
 * the token, which is the real security boundary.
 */
export type SessionClaims = {
  username: string;
  role: Role;
  organizationId: number | null;
  /** Expiry, seconds since epoch. */
  exp: number;
};

function decodeBase64Url(segment: string): string {
  const base64 = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
  // atob is available in Node 16+ and the edge runtime, so this also works in proxy.ts.
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

/** Returns the claims of an unexpired console token, or null. */
export function readClaims(token: string | undefined | null): SessionClaims | null {
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 3) return null;

  try {
    const payload = JSON.parse(decodeBase64Url(parts[1])) as Record<string, unknown>;
    const { sub, role, organizationId, exp } = payload;

    if (typeof sub !== "string" || typeof exp !== "number" || !isConsoleRole(role)) {
      return null;
    }
    if (exp * 1000 <= Date.now()) return null;

    return {
      username: sub,
      role,
      organizationId: typeof organizationId === "number" ? organizationId : null,
      exp,
    };
  } catch {
    return null;
  }
}
