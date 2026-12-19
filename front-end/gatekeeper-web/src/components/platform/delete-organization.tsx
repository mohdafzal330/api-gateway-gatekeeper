"use client";

import { useActionState, useState } from "react";
import { deleteOrganizationAction } from "@/app/(console)/platform/organizations/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, Field, Spinner, errorProps, inputClass } from "@/components/ui/form";
import type { ActionState, Organization } from "@/lib/platform/types";

const dangerButton = "bg-rose-600 text-white shadow-none hover:bg-rose-500 hover:shadow-none";

export function DeleteOrganizationButton({ organization }: { organization: Organization }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} className="text-rose-600 dark:text-rose-300">
        Delete organization
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size="sm"
        title="Delete organization?"
        description={
          <>
            <span className="font-medium text-fg-strong">{organization.name}</span> will be removed from the platform and
            stop serving traffic. This can&apos;t be undone from the console.
          </>
        }
      >
        <DeleteForm organization={organization} onCancel={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function DeleteForm({ organization, onCancel }: { organization: Organization; onCancel: () => void }) {
  const [state, formAction, pending] = useActionState<ActionState<"confirm">, FormData>(
    deleteOrganizationAction.bind(null, organization.id),
    {},
  );
  const [value, setValue] = useState("");
  const error = state.fieldErrors?.confirm;

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Alert>{state.error}</Alert>}
      <Field
        id="confirm-slug"
        label="Type the organization slug to confirm"
        error={error}
        hint={<span className="font-mono">{organization.slug}</span>}
      >
        <input
          id="confirm-slug"
          name="confirm"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          className={`${inputClass(!!error)} font-mono`}
          {...errorProps("confirm-slug", error)}
        />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending || value.trim() !== organization.slug} className={dangerButton}>
          {pending && <Spinner />}
          Delete organization
        </Button>
      </div>
    </form>
  );
}

export { dangerButton };
