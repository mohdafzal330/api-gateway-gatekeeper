import "server-only";
import { apiFetch, ApiError } from "@/lib/api/client";
import type {
  Organization,
  OrganizationInput,
  OrganizationStatus,
  TenantAdmin,
  TenantAdminInput,
} from "./types";

/** Platform-admin endpoints of api-management-service: /api/platform/organizations */
const BASE = "/platform/organizations";

export const listOrganizations = () => apiFetch<Organization[]>(BASE);

/** Returns null when the organization doesn't exist (or was deleted). */
export async function getOrganization(id: number): Promise<Organization | null> {
  return orNullOn404(apiFetch<Organization>(`${BASE}/${id}`));
}

export const createOrganization = (input: OrganizationInput) =>
  apiFetch<Organization>(BASE, { method: "POST", body: input });

export const updateOrganization = (id: number, input: OrganizationInput) =>
  apiFetch<Organization>(`${BASE}/${id}`, { method: "PUT", body: input });

export const changeOrganizationStatus = (id: number, status: OrganizationStatus) =>
  apiFetch<Organization>(`${BASE}/${id}/status`, { method: "PATCH", body: { status } });

/** Soft delete on the backend. */
export const deleteOrganization = (id: number) => apiFetch<void>(`${BASE}/${id}`, { method: "DELETE" });

/** Returns null when the organization has no tenant admin yet. */
export async function getTenantAdmin(organizationId: number): Promise<TenantAdmin | null> {
  return orNullOn404(apiFetch<TenantAdmin>(`${BASE}/${organizationId}/tenant-admin`));
}

export const createTenantAdmin = (organizationId: number, input: TenantAdminInput) =>
  apiFetch<TenantAdmin>(`${BASE}/${organizationId}/tenant-admin`, { method: "POST", body: input });

export const updateTenantAdmin = (organizationId: number, input: TenantAdminInput) =>
  apiFetch<TenantAdmin>(`${BASE}/${organizationId}/tenant-admin`, { method: "PUT", body: input });

export const deleteTenantAdmin = (organizationId: number) =>
  apiFetch<void>(`${BASE}/${organizationId}/tenant-admin`, { method: "DELETE" });

async function orNullOn404<T>(request: Promise<T>): Promise<T | null> {
  try {
    return await request;
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) return null;
    throw error;
  }
}
