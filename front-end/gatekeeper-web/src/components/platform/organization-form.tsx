"use client";

import { useActionState, useEffect, useState } from "react";
import { createOrganizationAction, updateOrganizationAction } from "@/app/(console)/platform/organizations/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, Field, Spinner, errorProps, inputClass } from "@/components/ui/form";
import type { ActionState, Organization, OrganizationInput } from "@/lib/platform/types";
import { LIMITS, slugify } from "@/lib/platform/validation";

type State = ActionState<keyof OrganizationInput>;
type FormAction = (state: State, formData: FormData) => Promise<State>;

export function NewOrganizationButton({ label = "New organization" }: { label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>
        <PlusIcon />
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="New organization"
        description="New organizations start as Pending. Activate them when the tenant is ready to go live."
      >
        <OrganizationForm action={createOrganizationAction} submitLabel="Create organization" onCancel={() => setOpen(false)} onSaved={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

export function EditOrganizationButton({ organization }: { organization: Organization }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <PencilIcon />
        Edit
      </Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Edit organization">
        <OrganizationForm
          action={updateOrganizationAction.bind(null, organization.id)}
          defaults={organization}
          submitLabel="Save changes"
          onCancel={() => setOpen(false)}
          onSaved={() => setOpen(false)}
        />
      </Dialog>
    </>
  );
}

function OrganizationForm({
  action,
  defaults,
  submitLabel,
  onCancel,
  onSaved,
}: {
  action: FormAction;
  defaults?: OrganizationInput;
  submitLabel: string;
  onCancel: () => void;
  onSaved: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const [name, setName] = useState(defaults?.name ?? "");
  const [slug, setSlug] = useState(defaults?.slug ?? "");
  // For new organizations the slug follows the name until the user edits it.
  const [slugTouched, setSlugTouched] = useState(!!defaults);

  useEffect(() => {
    if (state.ok) onSaved();
  }, [state, onSaved]);

  const errors = state.fieldErrors ?? {};

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.error && <Alert>{state.error}</Alert>}

      <Field id="org-name" label="Name" error={errors.name}>
        <input
          id="org-name"
          name="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (!slugTouched) setSlug(slugify(e.target.value));
          }}
          maxLength={LIMITS.orgName}
          required
          autoFocus
          placeholder="Acme Corporation"
          className={inputClass(!!errors.name)}
          {...errorProps("org-name", errors.name)}
        />
      </Field>

      <Field
        id="org-slug"
        label="Slug"
        error={errors.slug}
        hint="Unique identifier used in URLs and gateway config. Lowercase letters, numbers and hyphens."
      >
        <div className="flex">
          <span className="inline-flex items-center rounded-l-xl border border-r-0 border-contrast/10 bg-contrast/[0.03] px-3 font-mono text-xs text-subtle">
            org/
          </span>
          <input
            id="org-slug"
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase().replace(/\s+/g, "-"));
            }}
            maxLength={LIMITS.orgSlug}
            required
            spellCheck={false}
            autoCapitalize="none"
            placeholder="acme-corporation"
            className={`${inputClass(!!errors.slug)} rounded-l-none font-mono`}
            {...errorProps("org-slug", errors.slug)}
          />
        </div>
      </Field>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending}>
          {pending && <Spinner />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

export function PlusIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden>
      <path d="M10.75 4.75a.75.75 0 0 0-1.5 0v4.5h-4.5a.75.75 0 0 0 0 1.5h4.5v4.5a.75.75 0 0 0 1.5 0v-4.5h4.5a.75.75 0 0 0 0-1.5h-4.5v-4.5Z" />
    </svg>
  );
}

export function PencilIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden>
      <path d="m5.43 13.82-.5 2.03a.5.5 0 0 0 .61.6l2.03-.5a2 2 0 0 0 .93-.53l7.19-7.19a1.5 1.5 0 0 0 0-2.12l-.71-.7a1.5 1.5 0 0 0-2.12 0L5.96 12.9a2 2 0 0 0-.53.93Z" />
    </svg>
  );
}
