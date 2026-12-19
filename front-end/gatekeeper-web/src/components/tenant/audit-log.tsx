"use client";

import { useDeferredValue, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/form";
import { AUDIT_CATEGORIES, dayKey, describeAction, toCsv, type AuditCategory } from "@/lib/tenant/audit";
import type { AuditRecord } from "@/lib/tenant/types";
import { AuditEntry, type AuditContext } from "./audit-entry";

const PAGE_SIZE = 50;
type Filter = "ALL" | AuditCategory;

const dayFormat = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
// The backend sends wall-clock time with no zone, so read the day back the same way.
const formatDay = (key: string) => {
  const date = new Date(`${key}T00:00:00`);
  return Number.isNaN(date.getTime()) ? key : dayFormat.format(date);
};

/**
 * The organization's audit log. The API returns every record at once (newest first),
 * so filtering happens here and rows render in pages to keep long logs fast.
 */
export function AuditLog({ records, you, routeIds }: AuditContext & { records: AuditRecord[] }) {
  const [filter, setFilter] = useState<Filter>("ALL");
  const [actor, setActor] = useState("");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE_SIZE);
  const q = useDeferredValue(query).trim().toLowerCase();

  const categoryOf = useMemo(() => new Map(records.map((r) => [r.id, describeAction(r).category])), [records]);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { ALL: records.length, ROUTES: 0, ORGANIZATION: 0, ADMINS: 0 };
    for (const r of records) c[categoryOf.get(r.id)!]++;
    return c;
  }, [records, categoryOf]);

  const actors = useMemo(() => [...new Set(records.map((r) => r.actor))].sort(), [records]);

  const rows = useMemo(
    () =>
      records.filter(
        (r) =>
          (filter === "ALL" || categoryOf.get(r.id) === filter) &&
          (!actor || r.actor === actor) &&
          (!q ||
            [describeAction(r).label, r.action, r.actor, r.resourceId, r.details ?? "", r.correlationId ?? ""].some((v) =>
              v.toLowerCase().includes(q),
            )),
      ),
    [records, categoryOf, filter, actor, q],
  );

  const visible = rows.slice(0, limit);
  const days = useMemo(() => {
    const groups: { key: string; items: AuditRecord[] }[] = [];
    for (const r of visible) {
      const key = dayKey(r.createdAt);
      if (groups.at(-1)?.key !== key) groups.push({ key, items: [] });
      groups.at(-1)!.items.push(r);
    }
    return groups;
  }, [visible]);

  // Any filter change starts again from the first page.
  const update = <T,>(set: (v: T) => void) => (v: T) => {
    set(v);
    setLimit(PAGE_SIZE);
  };

  function exportCsv() {
    const blob = new Blob(["\uFEFF" + toCsv(rows)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement("a"), { href: url, download: `gatekeeper-audit-log-${dayKey(new Date().toISOString())}.csv` });
    a.click();
    URL.revokeObjectURL(url);
  }

  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center rounded-2xl border border-dashed border-contrast/10 px-6 py-16 text-center">
        <div className="flex size-12 items-center justify-center rounded-2xl bg-brand-500/10 text-accent">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden>
            <path d="M9 4h6l1 2h3v15H5V6h3l1-2ZM9 11h6M9 15h4" />
          </svg>
        </div>
        <h2 className="mt-4 font-semibold text-fg">No activity yet</h2>
        <p className="mt-1 max-w-sm text-sm text-muted">
          Changes to your routes and organization will be recorded here, with who made them and when.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-contrast/[0.08] bg-ink-900/70">
      <div className="flex flex-wrap items-center gap-3 border-b border-contrast/[0.06] p-3">
        <div role="tablist" aria-label="Filter by area" className="flex flex-wrap gap-1">
          {[{ value: "ALL" as const, label: "All" }, ...AUDIT_CATEGORIES].map((f) => (
            <button
              key={f.value}
              role="tab"
              aria-selected={filter === f.value}
              onClick={() => update(setFilter)(f.value)}
              className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-sm transition-colors ${
                filter === f.value ? "bg-contrast/[0.07] font-medium text-fg" : "text-muted hover:text-fg"
              }`}
            >
              {f.label}
              <span className="rounded-md bg-contrast/[0.06] px-1.5 text-xs text-subtle tabular-nums">{counts[f.value]}</span>
            </button>
          ))}
        </div>

        <div className="ml-auto flex flex-wrap items-center justify-end gap-2">
          {actors.length > 1 && (
            <select
              value={actor}
              onChange={(e) => update(setActor)(e.target.value)}
              aria-label="Filter by person"
              className={`${inputClass()} h-9 sm:w-44`}
            >
              <option value="">Everyone</option>
              {actors.map((a) => (
                <option key={a} value={a}>
                  {a === you ? `${a} (you)` : a}
                </option>
              ))}
            </select>
          )}
          <input
            type="search"
            value={query}
            onChange={(e) => update(setQuery)(e.target.value)}
            placeholder="Search route, person, details or ID"
            aria-label="Search activity"
            className={`${inputClass()} h-9 sm:w-56`}
          />
          <Button variant="secondary" onClick={exportCsv} disabled={rows.length === 0} className="h-9 px-3" title="Download the filtered records as CSV">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden>
              <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />
            </svg>
            Export CSV
          </Button>
        </div>
      </div>

      {rows.length === 0 ? (
        <p className="px-6 py-12 text-center text-sm text-muted">No activity matches your filters.</p>
      ) : (
        <div>
          {days.map((day) => (
            <section key={day.key} aria-labelledby={`day-${day.key}`}>
              <h3
                id={`day-${day.key}`}
                className="flex items-center justify-between border-y border-contrast/[0.05] bg-contrast/[0.02] px-5 py-2 text-xs font-medium tracking-wide text-subtle uppercase"
              >
                {formatDay(day.key)}
                <span className="font-normal tabular-nums normal-case">
                  {day.items.length} event{day.items.length === 1 ? "" : "s"}
                </span>
              </h3>
              <ul className="divide-y divide-contrast/[0.05]">
                {day.items.map((r) => (
                  <li key={r.id} className="px-5 py-4">
                    <AuditEntry record={r} you={you} routeIds={routeIds} />
                  </li>
                ))}
              </ul>
            </section>
          ))}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-contrast/[0.06] px-5 py-3 text-sm text-subtle">
            <span className="tabular-nums">
              Showing {visible.length.toLocaleString("en")} of {rows.length.toLocaleString("en")}
              {rows.length !== records.length && ` (${records.length.toLocaleString("en")} in total)`}
            </span>
            {visible.length < rows.length && (
              <Button variant="ghost" onClick={() => setLimit((l) => l + PAGE_SIZE)} className="h-8 px-3">
                Show {Math.min(PAGE_SIZE, rows.length - visible.length)} more
              </Button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
