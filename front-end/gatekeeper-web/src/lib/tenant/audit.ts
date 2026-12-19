import type { AuditRecord } from "./types";

export type AuditCategory = "ROUTES" | "ORGANIZATION" | "ADMINS";
export type AuditTone = "create" | "update" | "on" | "off" | "delete";

type ActionInfo = {
  label: string;
  category: AuditCategory;
  tone: AuditTone;
  /** Only the GateKeeper platform team can make this change. */
  byPlatform?: boolean;
};

/** The actions api-management-service records (RouteService, OrganizationService). */
const ACTIONS: Record<string, ActionInfo> = {
  CREATE_ROUTE: { label: "Route created", category: "ROUTES", tone: "create" },
  UPDATE_ROUTE: { label: "Route updated", category: "ROUTES", tone: "update" },
  ACTIVATE_ROUTE: { label: "Route switched on", category: "ROUTES", tone: "on" },
  DEACTIVATE_ROUTE: { label: "Route switched off", category: "ROUTES", tone: "off" },
  DELETE_ROUTE: { label: "Route deleted", category: "ROUTES", tone: "delete" },
  UPDATE_OWN_ORGANIZATION: { label: "Organization renamed", category: "ORGANIZATION", tone: "update" },
  CREATE_ORGANIZATION: { label: "Organization created", category: "ORGANIZATION", tone: "create", byPlatform: true },
  UPDATE_ORGANIZATION: { label: "Organization updated", category: "ORGANIZATION", tone: "update", byPlatform: true },
  CHANGE_ORGANIZATION_STATUS: { label: "Organization status changed", category: "ORGANIZATION", tone: "update", byPlatform: true },
  DELETE_ORGANIZATION: { label: "Organization deleted", category: "ORGANIZATION", tone: "delete", byPlatform: true },
  CREATE_TENANT_ADMIN: { label: "Tenant admin created", category: "ADMINS", tone: "create", byPlatform: true },
  UPDATE_TENANT_ADMIN: { label: "Tenant admin updated", category: "ADMINS", tone: "update", byPlatform: true },
  DELETE_TENANT_ADMIN: { label: "Tenant admin removed", category: "ADMINS", tone: "delete", byPlatform: true },
};

const CATEGORY_BY_RESOURCE: Record<string, AuditCategory> = {
  API_ROUTE: "ROUTES",
  ORGANIZATION: "ORGANIZATION",
  MANAGEMENT_USER: "ADMINS",
};

export const AUDIT_CATEGORIES: { value: AuditCategory; label: string }[] = [
  { value: "ROUTES", label: "Routes" },
  { value: "ORGANIZATION", label: "Organization" },
  { value: "ADMINS", label: "Admins" },
];

/**
 * How to show an action. Actions this console doesn't know yet (the backend may add
 * more) still render, with a label made from the action name.
 */
export function describeAction(record: Pick<AuditRecord, "action" | "resourceType">): ActionInfo {
  const known = ACTIONS[record.action];
  if (known) return known;
  const words = record.action.toLowerCase().replace(/_/g, " ");
  const tone: AuditTone = /^(create|add)/.test(words) ? "create" : /^(delete|remove)/.test(words) ? "delete" : "update";
  return {
    label: words.charAt(0).toUpperCase() + words.slice(1),
    category: CATEGORY_BY_RESOURCE[record.resourceType] ?? "ORGANIZATION",
    tone,
  };
}

export const isSuccess = (record: Pick<AuditRecord, "result">) => record.result.toUpperCase() === "SUCCESS";

/** The configuration version a route record mentions ("…version 3 created"), if any. */
export function mentionedVersion(record: Pick<AuditRecord, "details">): number | null {
  const match = record.details?.match(/version (\d+)/i);
  return match ? Number(match[1]) : null;
}

/** Day the record falls on, as "2026-12-19", using the backend's own wall-clock time. */
export const dayKey = (createdAt: string) => createdAt.slice(0, 10);

const CSV_COLUMNS: (keyof AuditRecord)[] = [
  "createdAt",
  "actor",
  "action",
  "resourceType",
  "resourceId",
  "result",
  "durationMs",
  "correlationId",
  "details",
  "id",
];

const csvCell = (value: unknown) => {
  const text = value == null ? "" : String(value);
  // Quote everything, and stop spreadsheet apps from running cells as formulas.
  const safe = /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
  return `"${safe.replace(/"/g, '""')}"`;
};

export function toCsv(records: AuditRecord[]): string {
  const lines = [CSV_COLUMNS.join(","), ...records.map((r) => CSV_COLUMNS.map((c) => csvCell(r[c])).join(","))];
  return lines.join("\r\n");
}
