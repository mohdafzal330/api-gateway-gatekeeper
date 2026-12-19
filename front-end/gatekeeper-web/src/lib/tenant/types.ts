/** Mirrors api-management-service tenant DTOs. Safe to import from client components. */
export type { ActionState } from "@/lib/api/action-state";
export type { Organization } from "@/lib/platform/types";

/** HTTP methods accepted by the backend (Spring HttpMethod). */
export const HTTP_METHODS = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"] as const;
export type HttpMethod = (typeof HTTP_METHODS)[number];

export const HEADER_DIRECTIONS = ["REQUEST", "RESPONSE"] as const;
export type HeaderDirection = (typeof HEADER_DIRECTIONS)[number];

export const HEADER_ACTIONS = ["ADD", "REMOVE"] as const;
export type HeaderAction = (typeof HEADER_ACTIONS)[number];

/** HeaderRuleRequest */
export type HeaderRuleInput = {
  direction: HeaderDirection;
  action: HeaderAction;
  headerName: string;
  /** Required for ADD, ignored for REMOVE. */
  headerValue: string | null;
};

/** HeaderRuleResponse */
export type HeaderRule = HeaderRuleInput & { id: number };

/** RouteRequest */
export type RouteInput = {
  /** Stable identifier, unique per organization. Cannot change after creation. */
  routeId: string;
  name: string;
  /** Must start with "/{organization-slug}/". */
  pathPattern: string;
  targetBaseUrl: string;
  /** Must start with "/". */
  targetPathPrefix: string;
  /** null = no rate limit. */
  requestsPerMinute: number | null;
  responseTimeoutMs: number;
  idempotencyEnabled: boolean;
  active: boolean;
  allowedMethods: HttpMethod[];
  headerRules: HeaderRuleInput[];
};

/** RouteResponse */
export type Route = Omit<RouteInput, "headerRules"> & {
  id: number;
  organizationId: number;
  configurationVersion: number;
  headerRules: HeaderRule[];
  createdAt: string;
  updatedAt: string;
};

/**
 * Field keys used for form errors. Header rule fields are indexed,
 * e.g. "headerRules.2.headerValue".
 */
export type RouteField =
  | Exclude<keyof RouteInput, "headerRules">
  | "headerRules"
  | `headerRules.${number}.${"headerName" | "headerValue"}`;

export const CHANGE_TYPES = ["CREATED", "UPDATED", "ACTIVATED", "DEACTIVATED", "DELETED"] as const;
export type ChangeType = (typeof CHANGE_TYPES)[number];

/** RouteVersionResponse. `configurationSnapshot` is the route (RouteResponse) serialized as JSON at that version. */
export type RouteVersion = {
  id: number;
  routeId: string;
  versionNumber: number;
  changeType: ChangeType | string;
  configurationSnapshot: string;
  createdAt: string;
};

/** `AuditRecordResponse`: one control-plane change made to (or for) the organization. */
export type AuditRecord = {
  id: number;
  actor: string;
  action: string;
  resourceType: string;
  resourceId: string;
  correlationId: string | null;
  durationMs: number;
  result: string;
  details: string | null;
  createdAt: string;
};
