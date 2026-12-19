import Link from "next/link";
import type { ReactNode } from "react";
import { describeAction, isSuccess, mentionedVersion, type AuditTone } from "@/lib/tenant/audit";
import type { AuditRecord } from "@/lib/tenant/types";
import { CopyButton } from "./copy-button";

const TONE: Record<AuditTone, { icon: string; className: string }> = {
  create: { icon: "M12 5v14M5 12h14", className: "bg-sky-500/10 text-sky-700 dark:text-sky-300" },
  update: { icon: "M4 20h4L19 9l-4-4L4 16v4ZM14 6l4 4", className: "bg-brand-500/10 text-accent" },
  on: { icon: "M5 12.5 10 17 19 7", className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300" },
  off: { icon: "M8 12h8", className: "bg-contrast/[0.06] text-muted" },
  delete: { icon: "M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", className: "bg-rose-500/10 text-rose-700 dark:text-rose-300" },
};

export type AuditContext = {
  /** Username of the signed-in admin, shown as "You". */
  you: string;
  /** Route ID → numeric id, for routes that still exist. */
  routeIds: Record<string, number>;
};

/** The thing an audit record is about, linked when it can still be opened. */
function Resource({ record, routeIds }: { record: AuditRecord; routeIds: AuditContext["routeIds"] }) {
  if (record.resourceType === "API_ROUTE") {
    const id = routeIds[record.resourceId];
    const code = <code className="font-mono text-[13px]">{record.resourceId}</code>;
    return id ? (
      <Link href={`/tenant/routes/${id}`} className="text-fg-strong hover:text-accent hover:underline">
        {code}
      </Link>
    ) : (
      <span className="text-muted" title="This route no longer exists">
        {code} <span className="text-xs text-subtle">(deleted)</span>
      </span>
    );
  }
  // Organization and admin records point at internal numeric ids, which mean nothing here.
  if (record.resourceType === "ORGANIZATION" || record.resourceType === "MANAGEMENT_USER") return null;
  return <code className="font-mono text-[13px] text-muted">{record.resourceId}</code>;
}

function Actor({ record, you }: { record: AuditRecord; you: string }) {
  const { byPlatform } = describeAction(record);
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-medium text-fg-soft">{record.actor === you ? "You" : record.actor}</span>
      {byPlatform && record.actor !== you && (
        <span className="rounded-md bg-contrast/[0.06] px-1.5 py-px text-[11px] font-medium text-subtle">GateKeeper team</span>
      )}
    </span>
  );
}

/** One row of the audit log. `compact` drops the expandable technical details. */
export function AuditEntry({ record, you, routeIds, compact = false }: AuditContext & { record: AuditRecord; compact?: boolean }) {
  const info = describeAction(record);
  const tone = TONE[info.tone];
  const ok = isSuccess(record);
  const version = record.resourceType === "API_ROUTE" ? mentionedVersion(record) : null;
  const routeId = record.resourceType === "API_ROUTE" ? routeIds[record.resourceId] : undefined;
  const time = record.createdAt.slice(11, 19);

  return (
    <div className="flex gap-3.5">
      <span className={`mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg ${tone.className}`} aria-hidden>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4">
          <path d={tone.icon} />
        </svg>
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="font-medium text-fg">{info.label}</span>
          <Resource record={record} routeIds={routeIds} />
          {!ok && (
            <span className="rounded-full bg-rose-500/10 px-2 py-0.5 text-xs font-medium text-rose-700 dark:text-rose-300">
              {record.result.toLowerCase()}
            </span>
          )}
          <time dateTime={record.createdAt} className="ml-auto font-mono text-xs text-subtle tabular-nums" title={record.createdAt}>
            {compact ? record.createdAt.slice(0, 10) + " " + time.slice(0, 5) : time}
          </time>
        </div>

        <p className="mt-0.5 text-sm text-muted">
          <Actor record={record} you={you} />
          {record.details && <span className="text-subtle"> · {record.details}</span>}
        </p>

        {!compact && (
          <details className="group mt-1.5">
            <summary className="w-fit cursor-pointer list-none text-xs font-medium text-subtle marker:hidden hover:text-fg-soft">
              <span className="group-open:hidden">Details</span>
              <span className="hidden group-open:inline">Hide details</span>
            </summary>
            <dl className="mt-2 grid gap-x-6 gap-y-1.5 rounded-xl border border-contrast/[0.06] bg-contrast/[0.02] p-3 text-xs sm:grid-cols-[auto_1fr]">
              <Row label="Action"><code className="font-mono">{record.action}</code></Row>
              <Row label="Resource">
                <code className="font-mono">{record.resourceType}</code> <span className="text-faint">/</span>{" "}
                <code className="font-mono">{record.resourceId}</code>
              </Row>
              <Row label="Result">{record.result}</Row>
              <Row label="Duration">{record.durationMs.toLocaleString("en")} ms</Row>
              <Row label="Correlation ID">
                {record.correlationId ? (
                  <span className="inline-flex items-center gap-2">
                    <code className="font-mono break-all">{record.correlationId}</code>
                    <CopyButton value={record.correlationId} label="Copy correlation ID" />
                  </span>
                ) : (
                  <span className="text-subtle">None</span>
                )}
              </Row>
              <Row label="Recorded at"><code className="font-mono">{record.createdAt}</code></Row>
              <Row label="Record ID"><code className="font-mono">#{record.id}</code></Row>
              {routeId && version && (
                <Row label="Configuration">
                  <Link href={`/tenant/routes/${routeId}/history`} className="font-medium text-accent hover:underline">
                    Open version history (v{version})
                  </Link>
                </Row>
              )}
            </dl>
          </details>
        )}
      </div>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <>
      <dt className="text-subtle">{label}</dt>
      <dd className="min-w-0 text-fg-soft">{children}</dd>
    </>
  );
}
