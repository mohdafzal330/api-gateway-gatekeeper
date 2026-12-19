import "server-only";

/**
 * Server-side configuration. Values here are never sent to the browser:
 * every call to the backend goes through Server Actions / Server Components,
 * so the backend does not need CORS and the JWT never touches client JS.
 */
export const config = {
  apiBaseUrl: (process.env.API_BASE_URL ?? "http://localhost:8081/api").replace(/\/+$/, ""),
  /** Abort backend calls that hang, so a slow backend can't pin server workers. */
  apiTimeoutMs: 10_000,
  isProduction: process.env.NODE_ENV === "production",
} as const;
