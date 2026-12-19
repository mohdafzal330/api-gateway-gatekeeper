import "server-only";
import { redirect } from "next/navigation";
import { config } from "@/lib/config";
import { getSessionToken } from "@/lib/auth/session";

/** Shape of `ExceptionResponse` returned by api-management-service. */
type BackendError = {
  status?: string;
  message?: string;
  path?: string;
  timestamp?: string;
};

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }

  /** The backend could not be reached at all (down, DNS, timeout). */
  get isNetworkError() {
    return this.status === 0;
  }
}

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  /** Attach the signed-in user's JWT. Defaults to true. */
  auth?: boolean;
};

/**
 * Single entry point for calls to the backend. Adds the bearer token,
 * a timeout, JSON handling and normalised errors, so feature code
 * (routes, services, organisations...) stays small.
 */
export async function apiFetch<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, auth = true } = options;

  const headers: Record<string, string> = { Accept: "application/json" };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  // The backend stores this on the audit record of every change, so one change can be
  // traced through the logs. Writes only run in Server Actions, never while prerendering.
  if (method !== "GET") headers["X-Correlation-ID"] = crypto.randomUUID();
  if (auth) {
    const token = await getSessionToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  let response: Response;
  try {
    response = await fetch(`${config.apiBaseUrl}${path}`, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(config.apiTimeoutMs),
    });
  } catch {
    throw new ApiError(0, "We couldn't reach the GateKeeper service. Please try again shortly.");
  }

  if (!response.ok) {
    // The backend rejected our token (expired, revoked or re-keyed). Clear the
    // session in a Route Handler, since cookies can't be changed while rendering.
    if (response.status === 401 && auth) redirect("/auth/session-expired");

    const error = (await response.json().catch(() => null)) as BackendError | null;
    throw new ApiError(response.status, error?.message || response.statusText || "Request failed");
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}
