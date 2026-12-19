/**
 * Validation rules copied from the backend DTO annotations, so users get
 * instant, specific feedback. The backend still validates everything.
 * Shared by client forms and Server Actions.
 */
import type { OrganizationInput, TenantAdminInput } from "./types";

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const LIMITS = {
  orgName: 150,
  orgSlug: 100,
  username: 100,
  passwordMin: 8,
  passwordMax: 100,
} as const;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, LIMITS.orgSlug)
    .replace(/-+$/, "");
}

type Errors<K extends string> = Partial<Record<K, string>>;

export function validateOrganization(input: OrganizationInput): Errors<keyof OrganizationInput> {
  const errors: Errors<keyof OrganizationInput> = {};
  if (!input.name) errors.name = "Name is required.";
  else if (input.name.length > LIMITS.orgName) errors.name = `Use at most ${LIMITS.orgName} characters.`;

  if (!input.slug) errors.slug = "Slug is required.";
  else if (input.slug.length > LIMITS.orgSlug) errors.slug = `Use at most ${LIMITS.orgSlug} characters.`;
  else if (!SLUG_PATTERN.test(input.slug)) errors.slug = "Use lowercase letters, numbers and single hyphens.";
  return errors;
}

export function validateTenantAdmin(input: TenantAdminInput): Errors<"username" | "password"> {
  const errors: Errors<"username" | "password"> = {};
  if (!input.username) errors.username = "Username is required.";
  else if (input.username.length > LIMITS.username) errors.username = `Use at most ${LIMITS.username} characters.`;
  else if (/\s/.test(input.username)) errors.username = "Username can't contain spaces.";

  if (!input.password) errors.password = "Password is required.";
  else if (input.password.length < LIMITS.passwordMin) errors.password = `Use at least ${LIMITS.passwordMin} characters.`;
  else if (input.password.length > LIMITS.passwordMax) errors.password = `Use at most ${LIMITS.passwordMax} characters.`;
  return errors;
}

export function hasErrors(errors: object): boolean {
  return Object.keys(errors).length > 0;
}
