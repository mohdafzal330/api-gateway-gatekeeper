"use client";

import { useActionState, useEffect, useState, useTransition } from "react";
import {
  createTenantAdminAction,
  deleteTenantAdminAction,
  updateTenantAdminAction,
} from "@/app/(console)/platform/organizations/actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Alert, Field, Spinner, Switch, errorProps, inputClass } from "@/components/ui/form";
import type { ActionState, OrganizationStatus, TenantAdmin } from "@/lib/platform/types";
import { LIMITS } from "@/lib/platform/validation";
import { Card } from "@/components/shared/page-header";
import { dangerButton } from "./delete-organization";
import { PencilIcon, PlusIcon } from "./organization-form";

type State = ActionState<"username" | "password">;
type FormAction = (state: State, formData: FormData) => Promise<State>;

/** One organization has at most one tenant admin (enforced by the backend too). */
export function TenantAdminCard({
  organizationId,
  organizationStatus,
  admin,
}: {
  organizationId: number;
  organizationStatus: OrganizationStatus;
  admin: TenantAdmin | null;
}) {
  const [dialog, setDialog] = useState<"create" | "edit" | "delete" | null>(null);
  const close = () => setDialog(null);

  return (
    <Card
      title="Tenant admin"
      description="The person who manages this organization's routes and services. One per organization."
      actions={
        admin && (
          <>
            <Button variant="secondary" onClick={() => setDialog("edit")}>
              <PencilIcon />
              Edit
            </Button>
            <Button variant="ghost" onClick={() => setDialog("delete")} className="text-rose-600 dark:text-rose-300">
              Remove
            </Button>
          </>
        )
      }
    >
      {admin ? (
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex size-11 items-center justify-center rounded-full bg-gradient-to-br from-brand-400 to-signal-400 font-semibold text-slate-950 uppercase">
            {admin.username.charAt(0)}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-medium text-fg">{admin.username}</p>
            <p className="text-xs text-subtle">User ID {admin.id}</p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
              admin.enabled
                ? "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300"
                : "bg-contrast/[0.05] text-muted ring-contrast/10"
            }`}
          >
            {admin.enabled ? "Sign-in enabled" : "Sign-in disabled"}
          </span>
          {admin.enabled && organizationStatus !== "ACTIVE" && (
            <p className="w-full text-xs text-amber-700 dark:text-amber-300">
              This admin won&apos;t be able to sign in until the organization is Active.
            </p>
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center py-4 text-center">
          <div className="flex size-11 items-center justify-center rounded-full border border-dashed border-contrast/20 text-subtle">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" className="size-5" aria-hidden>
              <path d="M16 19a4 4 0 0 0-8 0M12 12a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" />
            </svg>
          </div>
          <p className="mt-3 font-medium text-fg">No tenant admin yet</p>
          <p className="mt-1 max-w-sm text-sm text-muted">
            Create an account so this organization can sign in and configure its APIs.
          </p>
          <Button className="mt-5" onClick={() => setDialog("create")}>
            <PlusIcon />
            Create tenant admin
          </Button>
        </div>
      )}

      <Dialog open={dialog === "create"} onClose={close} title="Create tenant admin" description="Share these credentials with the organization securely.">
        <TenantAdminForm action={createTenantAdminAction.bind(null, organizationId)} submitLabel="Create admin" onDone={close} />
      </Dialog>

      {admin && (
        <>
          <Dialog
            open={dialog === "edit"}
            onClose={close}
            title="Edit tenant admin"
            description="The API requires a password on every update, so set a new one (or re-enter the current one)."
          >
            <TenantAdminForm
              action={updateTenantAdminAction.bind(null, organizationId)}
              defaults={admin}
              submitLabel="Save changes"
              onDone={close}
            />
          </Dialog>
          <Dialog
            open={dialog === "delete"}
            onClose={close}
            size="sm"
            title="Remove tenant admin?"
            description={
              <>
                <span className="font-medium text-fg-strong">{admin.username}</span> will lose access to the console immediately.
                You can create a new admin afterwards.
              </>
            }
          >
            <RemoveAdmin organizationId={organizationId} onDone={close} />
          </Dialog>
        </>
      )}
    </Card>
  );
}

function TenantAdminForm({
  action,
  defaults,
  submitLabel,
  onDone,
}: {
  action: FormAction;
  defaults?: TenantAdmin;
  submitLabel: string;
  onDone: () => void;
}) {
  const [state, formAction, pending] = useActionState(action, {});
  // Controlled inputs: React resets uncontrolled fields after every form action,
  // which would wipe what the user typed when the server returns an error.
  const [username, setUsername] = useState(defaults?.username ?? "");
  const [password, setPassword] = useState("");
  const [enabled, setEnabled] = useState(defaults?.enabled ?? true);
  const [showPassword, setShowPassword] = useState(false);
  const errors = state.fieldErrors ?? {};

  useEffect(() => {
    if (state.ok) onDone();
  }, [state, onDone]);

  function generate() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%&*";
    const bytes = crypto.getRandomValues(new Uint32Array(16));
    setPassword(Array.from(bytes, (n) => alphabet[n % alphabet.length]).join(""));
    setShowPassword(true);
  }

  return (
    <form action={formAction} noValidate className="space-y-5">
      {state.error && <Alert>{state.error}</Alert>}

      <Field id="admin-username" label="Username" error={errors.username}>
        <input
          id="admin-username"
          name="username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          maxLength={LIMITS.username}
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          autoFocus
          placeholder="acme-admin"
          className={inputClass(!!errors.username)}
          {...errorProps("admin-username", errors.username)}
        />
      </Field>

      <Field
        id="admin-password"
        label={defaults ? "New password" : "Password"}
        error={errors.password}
        hint={`At least ${LIMITS.passwordMin} characters.`}
      >
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              id="admin-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              maxLength={LIMITS.passwordMax}
              autoComplete="new-password"
              className={`${inputClass(!!errors.password)} pr-16 font-mono`}
              {...errorProps("admin-password", errors.password)}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute inset-y-0 right-0 px-3 text-xs font-medium text-subtle hover:text-fg"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <Button type="button" variant="secondary" onClick={generate}>
            Generate
          </Button>
          {password && (
            <Button type="button" variant="ghost" onClick={() => navigator.clipboard?.writeText(password)} title="Copy password">
              Copy
            </Button>
          )}
        </div>
      </Field>

      <Switch
        id="admin-enabled"
        name="enabled"
        checked={enabled}
        onCheckedChange={setEnabled}
        label="Allow sign-in"
        description="Turn off to block this admin without deleting the account."
      />

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" onClick={onDone}>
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

function RemoveAdmin({ organizationId, onDone }: { organizationId: number; onDone: () => void }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  return (
    <div className="space-y-5">
      {error && <Alert>{error}</Alert>}
      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancel
        </Button>
        <Button
          type="button"
          disabled={pending}
          className={dangerButton}
          onClick={() =>
            startTransition(async () => {
              const result = await deleteTenantAdminAction(organizationId);
              if (result.error) setError(result.error);
              else onDone();
            })
          }
        >
          {pending && <Spinner />}
          Remove admin
        </Button>
      </div>
    </div>
  );
}
