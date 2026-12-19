import "server-only";
import { cookies } from "next/headers";
import { config } from "@/lib/config";
import { SESSION_COOKIE } from "./roles";

/** Stores the backend-issued JWT in an httpOnly cookie, inaccessible to client JS. */
export async function createSession(token: string, expiresInSeconds: number) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: config.isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: expiresInSeconds,
  });
}

export async function getSessionToken(): Promise<string | undefined> {
  return (await cookies()).get(SESSION_COOKIE)?.value;
}

export async function deleteSession() {
  (await cookies()).delete(SESSION_COOKIE);
}
