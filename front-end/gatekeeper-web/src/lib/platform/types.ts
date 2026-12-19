/** Mirrors api-management-service DTOs. Safe to import from client components. */

export const ORGANIZATION_STATUSES = ["PENDING", "ACTIVE", "SUSPENDED"] as const;
export type OrganizationStatus = (typeof ORGANIZATION_STATUSES)[number];

export const STATUS_LABEL: Record<OrganizationStatus, string> = {
  PENDING: "Pending",
  ACTIVE: "Active",
  SUSPENDED: "Suspended",
};

/** OrganizationResponse */
export type Organization = {
  id: number;
  name: string;
  slug: string;
  status: OrganizationStatus;
  /** ISO LocalDateTime without zone, e.g. 2026-12-19T07:11:06.775502 */
  createdAt: string;
  updatedAt: string;
};

/** OrganizationRequest */
export type OrganizationInput = {
  name: string;
  slug: string;
};

/** TenantAdminResponse */
export type TenantAdmin = {
  id: number;
  username: string;
  organizationId: number;
  enabled: boolean;
};

/** TenantAdminRequest */
export type TenantAdminInput = {
  username: string;
  password: string;
  enabled: boolean;
};

export type { ActionState } from "@/lib/api/action-state";
