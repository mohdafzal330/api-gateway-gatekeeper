"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { ButtonLink } from "@/components/ui/button";
import { inputClass } from "@/components/ui/form";
import type { Route } from "@/lib/tenant/types";
import { MethodList } from "./method-badge";
import { RouteActiveToggle } from "./route-active-toggle";

type Filter = "ALL" | "ACTIVE" | "INACTIVE";
const FILTERS: { value: Filter; label: string }[] = [
  { value: "ALL", label: "All" },
  { value: "ACTIVE", label: "Active" },
  { value: "INACTIVE", label: "Inactive" },
];

/** Client-side search/filter over the full list the API returns. */
export function RoutesTable({ routes }: { routes: Route[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const q = useDeferredValue(query).trim().toLowerCase();

  const counts = useMemo(
    () => ({ ALL: routes.length, ACTIVE: routes.filter((r) => r.active).length, INACTIVE: routes.filter((r) => !r.active).length }),
    [routes],
  );

  const rows = useMemo(
    () =>
      routes
        .filter((r) => filter === "ALL" || (filter === "ACTIVE") === r.active)
        .filter((r) => !q || [r.name, r.routeId, r.pathPattern, r.targetBaseUrl].some((v) => v.toLowerCase().includes(q)))
        .sort((a, b) => a.pathPattern.localeCompare(b.pathPattern)),
    [routes, filter, q],
  );

  if (routes.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-contrast/10 px-6 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-500/10 text-accent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden>
            <path d="M4 6h6l4 6-4 6H4M14 12h6M17 9l3 3-3 3" />
          </svg>
        </div>
        <h2 className="mt-4 font-semibold text-fg">No routes yet</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">Create a route to expose one of your services through the gateway.</p>
        <ButtonLink href="/tenant/routes/new" className="mt-6">
          Create route
        </ButtonLink>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-contrast/[0.08] bg-ink-900/70">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-contrast/[0.06] p-3">
        <div role="tablist" aria-label="Filter by status" className="flex gap-1">
          {FILTERS.map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => setFilter(f.value)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                filter === f.value ? "bg-contrast/[0.07] font-medium text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {f.label}
              <span className="rounded-md bg-contrast/[0.06] px-1.5 text-xs text-subtle tabular-nums">{counts[f.value]}</span>
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, ID, path or upstream"
          aria-label="Search routes"
          className={`${inputClass()} h-9 sm:w-72`}
        />
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs tracking-wide text-subtle uppercase">
              <th scope="col" className="px-6 py-3 font-medium">Route</th>
              <th scope="col" className="px-6 py-3 font-medium">Path → Upstream</th>
              <th scope="col" className="hidden px-6 py-3 font-medium lg:table-cell">Policy</th>
              <th scope="col" className="hidden px-6 py-3 font-medium md:table-cell">Version</th>
              <th scope="col" className="px-6 py-3 font-medium">Active</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} className="relative border-t border-contrast/[0.05] align-top transition-colors hover:bg-contrast/[0.025]">
                <td className="px-6 py-3.5">
                  {/* ::after makes the whole row clickable; the toggle sits above it (z-10). */}
                  <Link
                    href={`/tenant/routes/${r.id}`}
                    className="font-medium text-fg after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-brand-400"
                  >
                    {r.name}
                  </Link>
                  <div className="font-mono text-xs text-subtle">{r.routeId}</div>
                </td>
                <td className="max-w-md px-6 py-3.5">
                  <MethodList methods={r.allowedMethods} />
                  <div className="mt-1.5 truncate font-mono text-xs">
                    <span className="text-fg-strong">{r.pathPattern}</span>
                    <span className="text-faint"> → </span>
                    <span className="text-muted">
                      {r.targetBaseUrl.replace(/\/+$/, "")}
                      {r.targetPathPrefix === "/" ? "" : r.targetPathPrefix}
                    </span>
                  </div>
                </td>
                <td className="hidden px-6 py-3.5 text-xs whitespace-nowrap text-muted lg:table-cell">
                  <div>{r.requestsPerMinute ? `${r.requestsPerMinute.toLocaleString("en")} req/min` : "No rate limit"}</div>
                  <div className="text-subtle">{r.responseTimeoutMs.toLocaleString("en")} ms timeout</div>
                  {r.headerRules.length > 0 && (
                    <div className="text-subtle">
                      {r.headerRules.length} header rule{r.headerRules.length === 1 ? "" : "s"}
                    </div>
                  )}
                </td>
                <td className="hidden px-6 py-3.5 font-mono text-xs text-subtle md:table-cell">v{r.configurationVersion}</td>
                <td className="px-6 py-3.5">
                  <RouteActiveToggle id={r.id} active={r.active} label={r.name} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="border-t border-contrast/[0.05] px-6 py-10 text-center text-sm text-muted">No routes match your filters.</p>}
      </div>
    </div>
  );
}
