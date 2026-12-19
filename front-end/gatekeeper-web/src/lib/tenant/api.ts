import "server-only";
import { cache } from "react";
import { apiFetch, ApiError } from "@/lib/api/client";
import type { AuditRecord, Organization, Route, RouteInput, RouteVersion } from "./types";

/**
 * Tenant-admin endpoints of api-management-service (/api/tenant/**). The backend
 * scopes every call to the organization in the caller's JWT, so no org id is sent.
 */

/** Deduplicated per request: layout, header and pages can all ask for it. */
export const getOwnOrganization = cache(() => apiFetch<Organization>("/tenant/organization"));

export const updateOwnOrganization = (name: string) =>
  apiFetch<Organization>("/tenant/organization", { method: "PUT", body: { name } });

export const listRoutes = () => apiFetch<Route[]>("/tenant/routes");

/** Returns null when the route doesn't exist (or belongs to another tenant). */
export async function getRoute(id: number): Promise<Route | null> {
  try {
    return await apiFetch<Route>(`/tenant/routes/${id}`);
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}

export const createRoute = (input: RouteInput) => apiFetch<Route>("/tenant/routes", { method: "POST", body: input });

export const updateRoute = (id: number, input: RouteInput) =>
  apiFetch<Route>(`/tenant/routes/${id}`, { method: "PUT", body: input });

export const changeRouteStatus = (id: number, active: boolean) =>
  apiFetch<Route>(`/tenant/routes/${id}/status`, { method: "PATCH", body: { active } });

export const deleteRoute = (id: number) => apiFetch<void>(`/tenant/routes/${id}`, { method: "DELETE" });

/** Every saved configuration of a route, newest first. Keyed by the route's string ID, not its numeric id. */
export const listRouteVersions = (routeId: string) =>
  apiFetch<RouteVersion[]>(`/tenant/route-versions/${encodeURIComponent(routeId)}`);

/** Every audit record of the signed-in tenant's organization, newest first. */
export const listAuditRecords = () => apiFetch<AuditRecord[]>("/tenant/audit-records");

/**
 * The backend answers 403 on every tenant endpoint while the organization isn't
 * Active. Pages use this to show a clear notice instead of an error screen.
 */
export async function withTenantAccess<T>(load: () => Promise<T>): Promise<{ ok: true; data: T } | { ok: false }> {
  try {
    return { ok: true, data: await load() };
  } catch (error) {
    if (error instanceof ApiError && error.status === 403) return { ok: false };
    throw error;
  }
}
