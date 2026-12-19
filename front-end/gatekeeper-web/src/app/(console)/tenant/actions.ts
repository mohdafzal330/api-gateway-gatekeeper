"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { toActionState as mapError, type FieldMatcher } from "@/lib/api/action-errors";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import * as api from "@/lib/tenant/api";
import {
  HTTP_METHODS,
  type ActionState,
  type HeaderRuleInput,
  type HttpMethod,
  type RouteField,
  type RouteInput,
} from "@/lib/tenant/types";
import { validateOrganizationName, validateRoute } from "@/lib/tenant/validation";
import { parseSnapshot, snapshotToInput } from "@/lib/tenant/history";

// Server Actions are public endpoints: re-check the role in every one.
const authorize = () => requireRole(Role.TenantAdmin);
const revalidateTenant = () => revalidatePath("/tenant", "layout");

// ---------------------------------------------------------------- Organization

export async function updateOrganizationNameAction(_prev: ActionState<"name">, formData: FormData): Promise<ActionState<"name">> {
  await authorize();
  const name = String(formData.get("name") ?? "").trim();
  const error = validateOrganizationName(name);
  if (error) return { fieldErrors: { name: error }, at: Date.now() };

  try {
    await api.updateOwnOrganization(name);
  } catch (e) {
    return toActionState(e);
  }
  revalidateTenant();
  return { ok: true, at: Date.now() };
}

// ---------------------------------------------------------------- Routes

export async function createRouteAction(_prev: ActionState<RouteField>, raw: unknown): Promise<ActionState<RouteField>> {
  await authorize();
  const input = normalizeRoute(raw);
  const invalid = await validateForTenant(input, "create");
  if (invalid) return invalid;

  let id: number;
  try {
    id = (await api.createRoute(input)).id;
  } catch (e) {
    return toActionState(e);
  }
  revalidateTenant();
  redirect(`/tenant/routes/${id}?created=1`);
}

export async function updateRouteAction(id: number, _prev: ActionState<RouteField>, raw: unknown): Promise<ActionState<RouteField>> {
  await authorize();
  const input = normalizeRoute(raw);
  const invalid = await validateForTenant(input, "update");
  if (invalid) return invalid;

  try {
    await api.updateRoute(id, input);
  } catch (e) {
    return toActionState(e);
  }
  revalidateTenant();
  return { ok: true, at: Date.now() };
}

export async function changeRouteStatusAction(id: number, active: boolean): Promise<ActionState> {
  await authorize();
  try {
    await api.changeRouteStatus(id, active === true);
  } catch (e) {
    return toActionState(e);
  }
  revalidateTenant();
  return { ok: true, at: Date.now() };
}

export async function deleteRouteAction(id: number, _prev: ActionState<"confirm">, formData: FormData): Promise<ActionState<"confirm">> {
  await authorize();
  const route = await api.getRoute(id);
  if (!route) redirect("/tenant/routes");

  if (String(formData.get("confirm") ?? "").trim() !== route.routeId) {
    return { fieldErrors: { confirm: `Type "${route.routeId}" to confirm.` }, at: Date.now() };
  }
  try {
    await api.deleteRoute(id);
  } catch (e) {
    return toActionState(e);
  }
  revalidateTenant();
  redirect("/tenant/routes");
}

/**
 * Re-applies the configuration saved in an earlier version. The snapshot is read
 * on the server (never trusted from the client) and sent as a normal update, so the
 * backend records it as a new version. The route's current on/off state is kept.
 */
export async function restoreRouteVersionAction(id: number, versionNumber: number): Promise<ActionState> {
  await authorize();
  const route = await api.getRoute(id);
  if (!route) return { error: "This route no longer exists.", at: Date.now() };

  let snapshotJson: string | undefined;
  try {
    const versions = await api.listRouteVersions(route.routeId);
    const version = versions.find((v) => v.versionNumber === versionNumber);
    if (version?.changeType === "DELETED") return { error: "A deleted configuration can't be restored.", at: Date.now() };
    snapshotJson = version?.configurationSnapshot;
  } catch (e) {
    return toActionState(e);
  }
  const snapshot = snapshotJson ? parseSnapshot(snapshotJson) : null;
  if (!snapshot || snapshot.routeId !== route.routeId) {
    return { error: `Version ${versionNumber} can't be restored: its saved configuration is unavailable.`, at: Date.now() };
  }

  const input = snapshotToInput(snapshot, route.active);
  const invalid = await validateForTenant(input, "update");
  if (invalid) {
    return { error: `Version ${versionNumber} no longer passes validation, so it can't be restored as-is. Edit the route instead.`, at: Date.now() };
  }
  try {
    await api.updateRoute(id, input);
  } catch (e) {
    return toActionState(e);
  }
  revalidateTenant();
  return { ok: true, at: Date.now() };
}

// ---------------------------------------------------------------- Helpers

/** Validates against the caller's own organization slug (the required path prefix). */
async function validateForTenant(input: RouteInput, mode: "create" | "update"): Promise<ActionState<RouteField> | null> {
  let slug: string;
  try {
    slug = (await api.getOwnOrganization()).slug;
  } catch (e) {
    return toActionState(e);
  }
  const fieldErrors = validateRoute(input, slug, mode);
  return Object.keys(fieldErrors).length ? { fieldErrors, error: "Fix the highlighted fields.", at: Date.now() } : null;
}

/** Rebuilds a RouteInput from untrusted client data, keeping only known fields. */
function normalizeRoute(raw: unknown): RouteInput {
  const r = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
  const int = (v: unknown) => (typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN);

  const methods = Array.isArray(r.allowedMethods) ? r.allowedMethods.map((m) => str(m).toUpperCase()) : [];
  const rules = Array.isArray(r.headerRules) ? r.headerRules : [];
  const rpm = r.requestsPerMinute === null || r.requestsPerMinute === "" || r.requestsPerMinute === undefined ? null : int(r.requestsPerMinute);

  return {
    routeId: str(r.routeId),
    name: str(r.name),
    pathPattern: str(r.pathPattern),
    targetBaseUrl: str(r.targetBaseUrl),
    targetPathPrefix: str(r.targetPathPrefix) || "/",
    requestsPerMinute: rpm,
    responseTimeoutMs: int(r.responseTimeoutMs),
    idempotencyEnabled: r.idempotencyEnabled === true,
    active: r.active === true,
    allowedMethods: [...new Set(methods)].filter((m): m is HttpMethod => (HTTP_METHODS as readonly string[]).includes(m)),
    headerRules: rules.map((rule): HeaderRuleInput => {
      const h = (rule && typeof rule === "object" ? rule : {}) as Record<string, unknown>;
      const action = str(h.action).toUpperCase() as HeaderRuleInput["action"];
      return {
        direction: str(h.direction).toUpperCase() as HeaderRuleInput["direction"],
        action,
        headerName: str(h.headerName),
        // REMOVE rules carry no value.
        headerValue: action === "REMOVE" ? null : str(h.headerValue) || null,
      };
    }), // invalid direction/action values are rejected by validateRoute, not dropped
  };
}

// Backend messages → form fields. Order matters ("targetPathPrefix" before generic "path").
const FIELDS: readonly FieldMatcher<RouteField | "name">[] = [
  [/route ?id/i, "routeId"],
  [/targetPathPrefix/i, "targetPathPrefix"],
  [/targetBaseUrl/i, "targetBaseUrl"],
  [/pathPattern/i, "pathPattern"],
  [/http method/i, "allowedMethods"],
  [/header/i, "headerRules"],
  [/name/i, "name"],
];

const toActionState = (error: unknown): ActionState<string> =>
  mapError<string>(error, {
    fields: FIELDS,
    notFound: "This route no longer exists. Refresh the page.",
    forbidden: "Your organization isn't active, so changes are blocked. Contact the GateKeeper platform team.",
  });
