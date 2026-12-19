/**
 * Turns route version snapshots into something people can read: parsed
 * snapshots, field-by-field diffs and one-line summaries. Pure functions,
 * safe on server and client.
 */
import type { HeaderRuleInput, Route, RouteInput, RouteVersion } from "./types";

/** The parts of a snapshot that describe configuration (ids and timestamps are ignored). */
export type RouteSnapshot = Pick<
  Route,
  | "routeId"
  | "name"
  | "pathPattern"
  | "targetBaseUrl"
  | "targetPathPrefix"
  | "requestsPerMinute"
  | "responseTimeoutMs"
  | "idempotencyEnabled"
  | "active"
  | "allowedMethods"
> & { headerRules: HeaderRuleInput[] };

export type FieldChange = {
  field: string;
  label: string;
  before: string;
  after: string;
};

export type VersionEntry = {
  version: RouteVersion;
  snapshot: RouteSnapshot | null;
  /** Changes compared with the previous (older) version. Empty for the first version. */
  changes: FieldChange[];
  summary: string;
};

/** Parses a configurationSnapshot. Returns null if it isn't a route snapshot. */
export function parseSnapshot(json: string): RouteSnapshot | null {
  try {
    const raw = JSON.parse(json) as Record<string, unknown>;
    if (typeof raw !== "object" || raw === null || typeof raw.pathPattern !== "string") return null;
    const rules = Array.isArray(raw.headerRules) ? (raw.headerRules as Record<string, unknown>[]) : [];
    return {
      routeId: String(raw.routeId ?? ""),
      name: String(raw.name ?? ""),
      pathPattern: raw.pathPattern,
      targetBaseUrl: String(raw.targetBaseUrl ?? ""),
      targetPathPrefix: String(raw.targetPathPrefix ?? "/"),
      requestsPerMinute: typeof raw.requestsPerMinute === "number" ? raw.requestsPerMinute : null,
      responseTimeoutMs: Number(raw.responseTimeoutMs ?? 0),
      idempotencyEnabled: raw.idempotencyEnabled === true,
      active: raw.active === true,
      allowedMethods: (Array.isArray(raw.allowedMethods) ? raw.allowedMethods.map(String) : []) as Route["allowedMethods"],
      headerRules: rules.map((r) => ({
        direction: String(r.direction ?? "") as HeaderRuleInput["direction"],
        action: String(r.action ?? "") as HeaderRuleInput["action"],
        headerName: String(r.headerName ?? ""),
        headerValue: r.headerValue == null ? null : String(r.headerValue),
      })),
    };
  } catch {
    return null;
  }
}

const METHOD_ORDER = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];
const methods = (s: RouteSnapshot) =>
  [...s.allowedMethods].sort((a, b) => METHOD_ORDER.indexOf(a) - METHOD_ORDER.indexOf(b)).join(", ") || "none";
const rule = (r: HeaderRuleInput) =>
  `${r.direction === "RESPONSE" ? "Response" : "Request"}: ${r.action === "REMOVE" ? "remove" : "add"} ${r.headerName}${
    r.action === "ADD" && r.headerValue ? ` = ${r.headerValue}` : ""
  }`;
const onOff = (v: boolean) => (v ? "On" : "Off");

/** Fields compared between versions, in display order. */
const FIELDS: { field: string; label: string; read: (s: RouteSnapshot) => string }[] = [
  { field: "name", label: "Name", read: (s) => s.name },
  { field: "pathPattern", label: "Path pattern", read: (s) => s.pathPattern },
  { field: "allowedMethods", label: "Methods", read: methods },
  { field: "targetBaseUrl", label: "Target base URL", read: (s) => s.targetBaseUrl },
  { field: "targetPathPrefix", label: "Target path prefix", read: (s) => s.targetPathPrefix },
  { field: "requestsPerMinute", label: "Rate limit", read: (s) => (s.requestsPerMinute ? `${s.requestsPerMinute} req/min` : "No limit") },
  { field: "responseTimeoutMs", label: "Timeout", read: (s) => `${s.responseTimeoutMs} ms` },
  { field: "idempotencyEnabled", label: "Idempotency", read: (s) => onOff(s.idempotencyEnabled) },
  { field: "active", label: "Active", read: (s) => onOff(s.active) },
];

export function diffSnapshots(before: RouteSnapshot, after: RouteSnapshot): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const f of FIELDS) {
    const a = f.read(before);
    const b = f.read(after);
    if (a !== b) changes.push({ field: f.field, label: f.label, before: a, after: b });
  }
  // Header rules are compared as sets, so reordering alone isn't a change.
  const prev = new Set(before.headerRules.map(rule));
  const next = new Set(after.headerRules.map(rule));
  for (const r of next) if (!prev.has(r)) changes.push({ field: "headerRules", label: "Header rule added", before: "", after: r });
  for (const r of prev) if (!next.has(r)) changes.push({ field: "headerRules", label: "Header rule removed", before: r, after: "" });
  return changes;
}

/** Pairs each version with its parsed snapshot and its changes versus the previous version. Input: newest first. */
export function buildHistory(versions: RouteVersion[]): VersionEntry[] {
  const sorted = [...versions].sort((a, b) => b.versionNumber - a.versionNumber);
  const snapshots = sorted.map((v) => parseSnapshot(v.configurationSnapshot));
  return sorted.map((version, i) => {
    const snapshot = snapshots[i];
    const previous = snapshots[i + 1];
    const changes = snapshot && previous ? diffSnapshots(previous, snapshot) : [];
    return { version, snapshot, changes, summary: summarize(version, changes, !!previous) };
  });
}

function summarize(version: RouteVersion, changes: FieldChange[], hasPrevious: boolean): string {
  switch (version.changeType) {
    case "CREATED":
      return "Route created.";
    case "DELETED":
      return "Route deleted.";
    case "ACTIVATED":
      return "Route switched on.";
    case "DEACTIVATED":
      return "Route switched off.";
  }
  if (!hasPrevious) return "Configuration saved.";
  if (changes.length === 0) return "Saved with no configuration changes.";
  const labels = [...new Set(changes.map((c) => (c.field === "headerRules" ? "header rules" : c.label.toLowerCase())))];
  const shown = labels.slice(0, 3).join(", ");
  return `Changed ${shown}${labels.length > 3 ? ` and ${labels.length - 3} more` : ""}.`;
}

/** Builds an update request that restores a snapshot, keeping the route's current on/off state. */
export function snapshotToInput(snapshot: RouteSnapshot, currentlyActive: boolean): RouteInput {
  return {
    routeId: snapshot.routeId,
    name: snapshot.name,
    pathPattern: snapshot.pathPattern,
    targetBaseUrl: snapshot.targetBaseUrl,
    targetPathPrefix: snapshot.targetPathPrefix,
    requestsPerMinute: snapshot.requestsPerMinute,
    responseTimeoutMs: snapshot.responseTimeoutMs,
    idempotencyEnabled: snapshot.idempotencyEnabled,
    active: currentlyActive,
    allowedMethods: snapshot.allowedMethods,
    headerRules: snapshot.headerRules,
  };
}

/** True when restoring would change the live configuration (ignoring on/off state). */
export function differsFromCurrent(snapshot: RouteSnapshot, current: RouteSnapshot): boolean {
  return diffSnapshots({ ...current, active: snapshot.active }, snapshot).length > 0;
}
