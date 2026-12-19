"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { toActionState as mapError, type FieldMatcher } from "@/lib/api/action-errors";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import * as api from "@/lib/platform/api";
import {
  ORGANIZATION_STATUSES,
  type ActionState,
  type OrganizationInput,
  type OrganizationStatus,
  type TenantAdminInput,
} from "@/lib/platform/types";
import { hasErrors, validateOrganization, validateTenantAdmin } from "@/lib/platform/validation";

type OrgFields = keyof OrganizationInput;
type AdminFields = "username" | "password";

// Every action re-checks the role: Server Actions are public endpoints,
// so hiding a button in the UI is not authorization.
const authorize = () => requireRole(Role.PlatformAdmin);

/** Invalidates every platform page, so lists, counts and details all refresh. */
const revalidatePlatform = () => revalidatePath("/platform", "layout");

// ---------------------------------------------------------------- Organizations

export async function createOrganizationAction(_prev: ActionState<OrgFields>, formData: FormData): Promise<ActionState<OrgFields>> {
  await authorize();
  const input = readOrganization(formData);
  const fieldErrors = validateOrganization(input);
  if (hasErrors(fieldErrors)) return { fieldErrors, at: Date.now() };

  let id: number;
  try {
    id = (await api.createOrganization(input)).id;
  } catch (error) {
    return toActionState(error);
  }
  revalidatePlatform();
  redirect(`/platform/organizations/${id}`);
}

export async function updateOrganizationAction(
  id: number,
  _prev: ActionState<OrgFields>,
  formData: FormData,
): Promise<ActionState<OrgFields>> {
  await authorize();
  const input = readOrganization(formData);
  const fieldErrors = validateOrganization(input);
  if (hasErrors(fieldErrors)) return { fieldErrors, at: Date.now() };

  try {
    await api.updateOrganization(id, input);
  } catch (error) {
    return toActionState(error);
  }
  revalidatePlatform();
  return { ok: true, at: Date.now() };
}

export async function changeOrganizationStatusAction(id: number, status: OrganizationStatus): Promise<ActionState> {
  await authorize();
  if (!ORGANIZATION_STATUSES.includes(status)) return { error: "Unknown status.", at: Date.now() };

  try {
    await api.changeOrganizationStatus(id, status);
  } catch (error) {
    return toActionState(error);
  }
  revalidatePlatform();
  return { ok: true, at: Date.now() };
}

export async function deleteOrganizationAction(
  id: number,
  _prev: ActionState<"confirm">,
  formData: FormData,
): Promise<ActionState<"confirm">> {
  await authorize();
  const organization = await api.getOrganization(id);
  if (!organization) redirect("/platform/organizations");

  if (String(formData.get("confirm") ?? "").trim() !== organization.slug) {
    return { fieldErrors: { confirm: `Type "${organization.slug}" to confirm.` }, at: Date.now() };
  }

  try {
    await api.deleteOrganization(id);
  } catch (error) {
    return toActionState(error);
  }
  revalidatePlatform();
  redirect("/platform/organizations");
}

// ---------------------------------------------------------------- Tenant admin

export async function createTenantAdminAction(
  organizationId: number,
  _prev: ActionState<AdminFields>,
  formData: FormData,
): Promise<ActionState<AdminFields>> {
  return saveTenantAdmin("create", organizationId, formData);
}

export async function updateTenantAdminAction(
  organizationId: number,
  _prev: ActionState<AdminFields>,
  formData: FormData,
): Promise<ActionState<AdminFields>> {
  return saveTenantAdmin("update", organizationId, formData);
}

export async function deleteTenantAdminAction(organizationId: number): Promise<ActionState> {
  await authorize();
  try {
    await api.deleteTenantAdmin(organizationId);
  } catch (error) {
    return toActionState(error);
  }
  revalidatePlatform();
  return { ok: true, at: Date.now() };
}

async function saveTenantAdmin(
  mode: "create" | "update",
  organizationId: number,
  formData: FormData,
): Promise<ActionState<AdminFields>> {
  await authorize();
  const input: TenantAdminInput = {
    username: String(formData.get("username") ?? "").trim(),
    password: String(formData.get("password") ?? ""),
    enabled: formData.get("enabled") === "on",
  };
  const fieldErrors = validateTenantAdmin(input);
  if (hasErrors(fieldErrors)) return { fieldErrors, at: Date.now() };

  try {
    if (mode === "create") await api.createTenantAdmin(organizationId, input);
    else await api.updateTenantAdmin(organizationId, input);
  } catch (error) {
    return toActionState(error);
  }
  revalidatePlatform();
  return { ok: true, at: Date.now() };
}

// ---------------------------------------------------------------- Helpers

// "username" first: it also contains "name".
const FIELDS: readonly FieldMatcher<OrgFields | AdminFields>[] = [
  [/username/i, "username"],
  [/slug/i, "slug"],
  [/name/i, "name"],
];

// Typed loosely so each action can return it as its own ActionState<...>.
const toActionState = (error: unknown): ActionState<string> =>
  mapError<string>(error, { fields: FIELDS, notFound: "This organization no longer exists. Refresh the page." });

function readOrganization(formData: FormData): OrganizationInput {
  return {
    name: String(formData.get("name") ?? "").trim(),
    slug: String(formData.get("slug") ?? "").trim().toLowerCase(),
  };
}
