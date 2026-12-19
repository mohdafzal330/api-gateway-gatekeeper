"use client";

import { useOptimistic, useState, useTransition } from "react";
import { changeRouteStatusAction } from "@/app/(console)/tenant/actions";

/** Inline on/off switch for a route. Updates optimistically and reverts on failure. */
export function RouteActiveToggle({
  id,
  active,
  label,
  showLabel = false,
}: {
  id: number;
  active: boolean;
  label: string;
  showLabel?: boolean;
}) {
  const [optimistic, setOptimistic] = useOptimistic(active);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function toggle() {
    const next = !optimistic;
    setError(undefined);
    startTransition(async () => {
      setOptimistic(next);
      const result = await changeRouteStatusAction(id, next);
      if (result.error) setError(result.error);
    });
  }

  return (
    <span className="relative z-10 inline-flex items-center gap-2.5">
      <button
        type="button"
        role="switch"
        aria-checked={optimistic}
        aria-label={`${label}: ${optimistic ? "active" : "inactive"}`}
        title={error}
        disabled={pending}
        onClick={toggle}
        className={`relative h-6 w-10 shrink-0 rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-400 disabled:opacity-70 ${
          optimistic ? "bg-emerald-500" : "bg-contrast/15"
        } ${error ? "ring-2 ring-rose-500/60" : ""}`}
      >
        <span className={`absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform ${optimistic ? "translate-x-4" : ""}`} />
      </button>
      {showLabel && <span className="text-sm text-fg-strong">{optimistic ? "Active" : "Inactive"}</span>}
      {error && <span role="alert" className="sr-only">{error}</span>}
    </span>
  );
}
