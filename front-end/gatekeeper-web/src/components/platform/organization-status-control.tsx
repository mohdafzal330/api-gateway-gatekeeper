"use client";

import { useOptimistic, useState, useTransition } from "react";
import { changeOrganizationStatusAction } from "@/app/(console)/platform/organizations/actions";
import { Alert, Spinner } from "@/components/ui/form";
import { ORGANIZATION_STATUSES, STATUS_LABEL, type OrganizationStatus } from "@/lib/platform/types";
import { STATUS_DOT } from "./status-badge";

const DESCRIPTION: Record<OrganizationStatus, string> = {
  PENDING: "Being set up. Not serving traffic yet.",
  ACTIVE: "Live. The tenant admin can sign in and traffic is served.",
  SUSPENDED: "Temporarily blocked. Sign-in and traffic are stopped.",
};

export function OrganizationStatusControl({ id, status }: { id: number; status: OrganizationStatus }) {
  const [optimisticStatus, setOptimisticStatus] = useOptimistic(status);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function select(next: OrganizationStatus) {
    if (next === optimisticStatus || pending) return;
    setError(undefined);
    startTransition(async () => {
      setOptimisticStatus(next);
      const result = await changeOrganizationStatusAction(id, next);
      if (result.error) setError(result.error);
    });
  }

  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="Organization status" className="grid gap-2 sm:grid-cols-3">
        {ORGANIZATION_STATUSES.map((s) => {
          const checked = optimisticStatus === s;
          return (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={pending && !checked}
              onClick={() => select(s)}
              className={`rounded-xl border p-3.5 text-left transition-all disabled:opacity-50 ${
                checked
                  ? "border-brand-400/60 bg-brand-500/[0.07] ring-4 ring-brand-500/10"
                  : "border-contrast/[0.08] hover:border-contrast/20 hover:bg-contrast/[0.02]"
              }`}
            >
              <span className="flex items-center gap-2 text-sm font-medium text-fg">
                <span className={`size-2 rounded-full ${STATUS_DOT[s]}`} />
                {STATUS_LABEL[s]}
                {checked && pending && <Spinner className="ml-auto size-3.5 text-subtle" />}
              </span>
              <span className="mt-1 block text-xs text-subtle">{DESCRIPTION[s]}</span>
            </button>
          );
        })}
      </div>
      {error && <Alert>{error}</Alert>}
    </div>
  );
}
