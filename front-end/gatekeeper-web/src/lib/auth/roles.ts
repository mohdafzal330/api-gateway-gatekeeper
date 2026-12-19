/**
 * Console roles. Values match the `role` claim issued by api-management-service.
 * Safe to import from anywhere (server, client, proxy).
 */
export const Role = {
  PlatformAdmin: "PLATFORM_ADMIN",
  TenantAdmin: "TENANT_ADMIN",
} as const;

export type Role = (typeof Role)[keyof typeof Role];

export const SESSION_COOKIE = "gk_session";

/** Landing route for each role after sign-in. */
export const ROLE_HOME: Record<Role, string> = {
  [Role.PlatformAdmin]: "/platform",
  [Role.TenantAdmin]: "/tenant",
};

export const ROLE_LABEL: Record<Role, string> = {
  [Role.PlatformAdmin]: "Platform Admin",
  [Role.TenantAdmin]: "Tenant Admin",
};

export function isConsoleRole(value: unknown): value is Role {
  return value === Role.PlatformAdmin || value === Role.TenantAdmin;
}
