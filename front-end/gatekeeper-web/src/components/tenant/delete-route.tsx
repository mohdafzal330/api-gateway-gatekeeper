"use client";

import { useActionState, useState } from "react";
import { deleteRouteAction } from "@/app/(console)/tenant/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, Field, Spinner, errorProps, inputClass } from "@/components/ui/form";
import { dangerButton } from "@/components/platform/delete-organization";
import type { ActionState, Route } from "@/lib/tenant/types";

export function DeleteRouteButton({ route }: { route: Route }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)} className="text-rose-600 dark:text-rose-300">
        Delete route
      </Button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        size="sm"
        title="Delete route?"
        description={
          <>
            The gateway stops serving <span className="font-mono text-fg-strong">{route.pathPattern}</span> immediately. This
            can&apos;t be undone.
          </>
        }
      >
        <DeleteForm route={route} onCancel={() => setOpen(false)} />
      </Dialog>
    </>
  );
}

function DeleteForm({ route, onCancel }: { route: Route; onCancel: () => void }) {
  const [state, formAction, pending] = useActionState<ActionState<"confirm">, FormData>(deleteRouteAction.bind(null, route.id), {});
  const [value, setValue] = useState("");
  const error = state.fieldErrors?.confirm;

  return (
    <form action={formAction} className="space-y-5">
      {state.error && <Alert>{state.error}</Alert>}
      <Field id="confirm-route" label="Type the route ID to confirm" error={error} hint={<span className="font-mono">{route.routeId}</span>}>
        <input
          id="confirm-route"
          name="confirm"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          autoComplete="off"
          spellCheck={false}
          autoFocus
          className={`${inputClass(!!error)} font-mono`}
          {...errorProps("confirm-route", error)}
        />
      </Field>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={pending || value.trim() !== route.routeId} className={dangerButton}>
          {pending && <Spinner />}
          Delete route
        </Button>
      </div>
    </form>
  );
}
