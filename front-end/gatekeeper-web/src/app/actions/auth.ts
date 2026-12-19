"use server";

import { redirect } from "next/navigation";
import { apiFetch, ApiError } from "@/lib/api/client";
import { createSession, deleteSession } from "@/lib/auth/session";
import { isConsoleRole, ROLE_HOME } from "@/lib/auth/roles";

/** Mirrors `LoginResponse` from api-management-service. */
type LoginResponse = {
  token: string;
  tokenType: string;
  expiresInSeconds: number;
  role: string;
  organizationId: number | null;
};

export type LoginState = {
  error?: string;
  fieldErrors?: { username?: string; password?: string };
  /** Echoed back so the username survives a failed attempt. */
  username?: string;
};

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const username = String(formData.get("username") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  const fieldErrors: LoginState["fieldErrors"] = {};
  if (!username) fieldErrors.username = "Enter your username.";
  if (!password) fieldErrors.password = "Enter your password.";
  if (fieldErrors.username || fieldErrors.password) return { fieldErrors, username };

  let session: LoginResponse;
  try {
    session = await apiFetch<LoginResponse>("/auth/login", {
      method: "POST",
      body: { username, password },
      auth: false,
    });
  } catch (error) {
    return { error: loginErrorMessage(error), username };
  }

  if (!isConsoleRole(session.role)) {
    return { error: "This account doesn't have access to the GateKeeper console.", username };
  }

  await createSession(session.token, session.expiresInSeconds);
  redirect(ROLE_HOME[session.role]);
}

export async function logout() {
  await deleteSession();
  redirect("/login");
}

function loginErrorMessage(error: unknown): string {
  if (!(error instanceof ApiError)) return "Something went wrong. Please try again.";
  if (error.isNetworkError) return error.message;
  switch (error.status) {
    case 400:
    case 401:
      return "Incorrect username or password.";
    case 403:
      return error.message || "Your account isn't allowed to sign in right now.";
    case 429:
      return "Too many attempts. Please wait a moment and try again.";
    default:
      return "Sign-in is unavailable right now. Please try again shortly.";
  }
}
