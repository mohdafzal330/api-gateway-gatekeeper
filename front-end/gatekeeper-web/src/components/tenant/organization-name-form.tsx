"use client";

import { useActionState, useState } from "react";
import { updateOrganizationNameAction } from "@/app/(console)/tenant/actions";
import { Button } from "@/components/ui/button";
import { Alert, Field, Spinner, errorProps, inputClass } from "@/components/ui/form";
import type { ActionState, Organization } from "@/lib/tenant/types";
import { ROUTE_LIMITS, tenantPathPrefix } from "@/lib/tenant/validation";

/** Tenants can rename their organization; the slug is owned by the platform team. */
export function OrganizationNameForm({ organization }: { organization: Organization }) {
  const [state, formAction, pending] = useActionState<ActionState<"name">, FormData>(updateOrganizationNameAction, {});
  const [name, setName] = useState(organization.name);
  // Adopt a newer saved name (e.g. changed in another tab) unless the user is mid-edit.
  const [syncedName, setSyncedName] = useState(organization.name);
  if (organization.name !== syncedName) {
    setSyncedName(organization.name);
    if (name === syncedName) setName(organization.name);
  }
  const dirty = name.trim() !== organization.name;
  const error = state.fieldErrors?.name;

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Alert>{state.error}</Alert>}
      {state.ok && !dirty && <Alert tone="success">Organization name updated.</Alert>}

      <Field id="org-name" label="Organization name" error={error}>
        <input
          id="org-name"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={ROUTE_LIMITS.orgName}
          required
          className={inputClass(!!error)}
          {...errorProps("org-name", error)}
        />
      </Field>

      <Field
        id="org-slug"
        label="Slug"
        hint={
          <>
            Managed by the GateKeeper platform team. All your routes live under{" "}
            <code className="font-mono">{tenantPathPrefix(organization.slug)}</code>, so it can&apos;t be changed here.
          </>
        }
      >
        <div className="relative">
          <input id="org-slug" value={organization.slug} readOnly aria-readonly className={`${inputClass()} cursor-not-allowed pr-10 font-mono opacity-70`} />
          <svg viewBox="0 0 20 20" fill="currentColor" className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-subtle" aria-hidden>
            <path fillRule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clipRule="evenodd" />
          </svg>
        </div>
      </Field>

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" disabled={!dirty || pending} onClick={() => setName(organization.name)}>
          Reset
        </Button>
        <Button type="submit" disabled={!dirty || pending}>
          {pending && <Spinner />}
          Save name
        </Button>
      </div>
    </form>
  );
}
