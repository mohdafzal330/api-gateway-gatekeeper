"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";
import { formatDate } from "@/lib/format";
import { ORGANIZATION_STATUSES, STATUS_LABEL, type Organization, type OrganizationStatus } from "@/lib/platform/types";
import { inputClass } from "@/components/ui/form";
import { StatusBadge } from "./status-badge";
import { NewOrganizationButton } from "./organization-form";

type Filter = "ALL" | OrganizationStatus;

/**
 * Searching and filtering run in the browser: the list endpoint returns every
 * organization, so this avoids a round trip per keystroke. If the backend adds
 * pagination, move query/status into searchParams and pass them to the API.
 */
export function OrganizationsTable({ organizations }: { organizations: Organization[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("ALL");
  const deferredQuery = useDeferredValue(query);

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { ALL: organizations.length, PENDING: 0, ACTIVE: 0, SUSPENDED: 0 };
    for (const org of organizations) if (org.status in result) result[org.status]++;
    return result;
  }, [organizations]);

  const rows = useMemo(() => {
    const q = deferredQuery.trim().toLowerCase();
    return organizations
      .filter((org) => filter === "ALL" || org.status === filter)
      .filter((org) => !q || org.name.toLowerCase().includes(q) || org.slug.includes(q))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [organizations, filter, deferredQuery]);

  if (organizations.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-contrast/10 px-6 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-500/10 text-accent">
          <BuildingIcon />
        </div>
        <h2 className="mt-4 font-semibold text-fg">No organizations yet</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">Create your first organization, then add a tenant admin who can configure its routes.</p>
        <div className="mt-6">
          <NewOrganizationButton label="Create organization" />
        </div>
      </div>
    );
  }

  const filters: Filter[] = ["ALL", ...ORGANIZATION_STATUSES];

  return (
    <div className="overflow-hidden rounded-2xl border border-contrast/[0.08] bg-ink-900/70">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-contrast/[0.06] p-3">
        <div role="tablist" aria-label="Filter by status" className="flex flex-wrap gap-1">
          {filters.map((f) => (
            <button
              key={f}
              role="tab"
              aria-selected={filter === f}
              onClick={() => setFilter(f)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                filter === f ? "bg-contrast/[0.07] font-medium text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {f === "ALL" ? "All" : STATUS_LABEL[f]}
              <span className="rounded-md bg-contrast/[0.06] px-1.5 text-xs text-subtle tabular-nums">{counts[f]}</span>
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <svg viewBox="0 0 20 20" fill="currentColor" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint" aria-hidden>
            <path fillRule="evenodd" d="M9 3.5a5.5 5.5 0 1 0 0 11 5.5 5.5 0 0 0 0-11ZM2 9a7 7 0 1 1 12.45 4.39l3.08 3.08a.75.75 0 1 1-1.06 1.06l-3.08-3.08A7 7 0 0 1 2 9Z" clipRule="evenodd" />
          </svg>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name or slug"
            aria-label="Search organizations"
            className={`${inputClass()} h-9 pl-9`}
          />
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="text-xs tracking-wide text-subtle uppercase">
              <th scope="col" className="px-6 py-3 font-medium">Organization</th>
              <th scope="col" className="px-6 py-3 font-medium">Status</th>
              <th scope="col" className="hidden px-6 py-3 font-medium md:table-cell">Created</th>
              <th scope="col" className="hidden px-6 py-3 font-medium md:table-cell">Updated</th>
              <th scope="col" className="w-10 px-6 py-3"><span className="sr-only">Open</span></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((org) => (
              <tr key={org.id} className="group relative border-t border-contrast/[0.05] transition-colors hover:bg-contrast/[0.025]">
                <td className="px-6 py-3.5">
                  {/* The link's ::after covers the row, so the whole row is clickable. */}
                  <Link
                    href={`/platform/organizations/${org.id}`}
                    className="font-medium text-fg after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-brand-400"
                  >
                    {org.name}
                  </Link>
                  <div className="font-mono text-xs text-subtle">{org.slug}</div>
                </td>
                <td className="px-6 py-3.5">
                  <StatusBadge status={org.status} />
                </td>
                <td className="hidden px-6 py-3.5 text-muted md:table-cell">{formatDate(org.createdAt)}</td>
                <td className="hidden px-6 py-3.5 text-muted md:table-cell">{formatDate(org.updatedAt)}</td>
                <td className="px-6 py-3.5 text-faint transition-colors group-hover:text-fg">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden>
                    <path fillRule="evenodd" d="M8.22 5.22a.75.75 0 0 1 1.06 0l4.25 4.25a.75.75 0 0 1 0 1.06l-4.25 4.25a.75.75 0 0 1-1.06-1.06L11.94 10 8.22 6.28a.75.75 0 0 1 0-1.06Z" clipRule="evenodd" />
                  </svg>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && (
          <p className="border-t border-contrast/[0.05] px-6 py-10 text-center text-sm text-muted">No organizations match your filters.</p>
        )}
      </div>
    </div>
  );
}

export function BuildingIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden>
      <path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M2 21h20" />
    </svg>
  );
}
