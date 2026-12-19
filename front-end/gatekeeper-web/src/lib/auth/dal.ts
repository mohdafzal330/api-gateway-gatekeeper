import "server-only";
import { cache } from "react";
import { io } from "next/cache";
import { redirect } from "next/navigation";
import { readClaims } from "./jwt";
import { getSessionToken } from "./session";
import { ROLE_HOME, type Role } from "./roles";

export type CurrentUser = {
  username: string;
  role: Role;
  organizationId: number | null;
};

/**
 * Data Access Layer entry point. Reads the session once per request
 * (deduplicated with React `cache`) and redirects to /login if there is none.
 * Call it behind a <Suspense> boundary: it reads cookies at request time.
 */
export const getCurrentUser = cache(async (): Promise<CurrentUser> => {
  const token = await getSessionToken();
  // readClaims compares the token expiry with the clock. With Partial Prefetching,
  // cookies() can resolve during a runtime prerender, so tell Next.js that a
  // request-time read follows (otherwise: "Date.now() while prerendering").
  await io();
  const claims = readClaims(token);
  if (!claims) redirect("/login");
  return {
    username: claims.username,
    role: claims.role,
    organizationId: claims.organizationId,
  };
});

/** Like getCurrentUser, but sends users with another role to their own console. */
export async function requireRole(role: Role): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (user.role !== role) redirect(ROLE_HOME[user.role]);
  return user;
}
