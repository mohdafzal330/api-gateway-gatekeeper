import { formatDateTime } from "@/lib/format";
import { differsFromCurrent, parseSnapshot, type VersionEntry } from "@/lib/tenant/history";
import type { Route } from "@/lib/tenant/types";
import { RestoreVersionButton } from "./restore-version";

const CHANGE_STYLE: Record<string, { label: string; badge: string; dot: string }> = {
  CREATED: { label: "Created", badge: "bg-sky-500/10 text-sky-700 dark:text-sky-300", dot: "bg-sky-500" },
  UPDATED: { label: "Updated", badge: "bg-brand-500/10 text-accent", dot: "bg-brand-500" },
  ACTIVATED: { label: "Activated", badge: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300", dot: "bg-emerald-500" },
  DEACTIVATED: { label: "Deactivated", badge: "bg-contrast/[0.06] text-muted", dot: "bg-contrast/30" },
  DELETED: { label: "Deleted", badge: "bg-rose-500/10 text-rose-700 dark:text-rose-300", dot: "bg-rose-500" },
};
const FALLBACK = { label: "Changed", badge: "bg-contrast/[0.06] text-muted", dot: "bg-contrast/30" };

/** Timeline of a route's saved configurations, newest first. */
export function RouteHistory({ route, entries }: { route: Route; entries: VersionEntry[] }) {
  if (entries.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-contrast/10 px-6 py-14 text-center">
        <p className="font-medium text-fg">No history yet</p>
        <p className="mt-1 text-sm text-muted">Versions appear here each time this route is created, changed or switched on or off.</p>
      </div>
    );
  }

  const current = parseSnapshot(JSON.stringify(route));
  const latest = entries[0].version.versionNumber;

  return (
    <ol className="relative space-y-4 before:absolute before:top-3 before:bottom-3 before:left-[15px] before:w-px before:bg-contrast/10">
      {entries.map(({ version, snapshot, changes, summary }) => {
        const style = CHANGE_STYLE[version.changeType] ?? { ...FALLBACK, label: version.changeType };
        const isLatest = version.versionNumber === latest;
        const canRestore =
          !isLatest && version.changeType !== "DELETED" && !!snapshot && !!current && differsFromCurrent(snapshot, current);

        return (
          <li key={version.id} className="relative pl-11">
            <span className="absolute top-4 left-[9px] flex size-[13px] items-center justify-center rounded-full bg-ink-950 ring-4 ring-ink-950">
              <span className={`size-[9px] rounded-full ${style.dot}`} />
            </span>

            <article className="rounded-2xl border border-contrast/[0.08] bg-ink-900/70 p-5">
              <header className="flex flex-wrap items-center gap-x-3 gap-y-2">
                <span className="font-mono text-sm font-semibold text-fg">v{version.versionNumber}</span>
                <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${style.badge}`}>{style.label}</span>
                {isLatest && (
                  <span className="rounded-full px-2 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-emerald-500/30 ring-inset dark:text-emerald-300">
                    Current
                  </span>
                )}
                <time dateTime={version.createdAt} className="text-sm text-subtle">
                  {formatDateTime(version.createdAt)}
                </time>
                {canRestore && (
                  <span className="ml-auto">
                    <RestoreVersionButton routeId={route.id} versionNumber={version.versionNumber} nextVersion={route.configurationVersion + 1} />
                  </span>
                )}
              </header>

              <p className="mt-2 text-sm text-fg-soft">{summary}</p>

              {changes.length > 0 && (
                <details className="group mt-3">
                  <summary className="cursor-pointer list-none text-sm font-medium text-accent marker:hidden hover:underline">
                    <span className="group-open:hidden">Show {changes.length} change{changes.length === 1 ? "" : "s"}</span>
                    <span className="hidden group-open:inline">Hide changes</span>
                  </summary>
                  <div className="mt-3 overflow-x-auto rounded-xl border border-contrast/[0.06]">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="text-xs tracking-wide text-subtle uppercase">
                          <th scope="col" className="px-4 py-2 font-medium">Setting</th>
                          <th scope="col" className="px-4 py-2 font-medium">Before</th>
                          <th scope="col" className="px-4 py-2 font-medium">After</th>
                        </tr>
                      </thead>
                      <tbody>
                        {changes.map((c, i) => (
                          <tr key={`${c.field}-${i}`} className="border-t border-contrast/[0.05] align-top">
                            <td className="px-4 py-2 whitespace-nowrap text-muted">{c.label}</td>
                            <td className="px-4 py-2 font-mono text-xs break-all text-rose-700 dark:text-rose-300">
                              {c.before ? <del className="decoration-rose-500/40">{c.before}</del> : <span className="text-faint">—</span>}
                            </td>
                            <td className="px-4 py-2 font-mono text-xs break-all text-emerald-700 dark:text-emerald-300">
                              {c.after || <span className="text-faint">—</span>}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}

              <details className="group mt-2">
                <summary className="cursor-pointer list-none text-sm text-subtle marker:hidden hover:text-fg">
                  <span className="group-open:hidden">View saved configuration</span>
                  <span className="hidden group-open:inline">Hide saved configuration</span>
                </summary>
                <pre className="mt-3 max-h-80 overflow-auto rounded-xl border border-contrast/[0.06] bg-contrast/[0.02] p-4 font-mono text-xs leading-relaxed text-fg-soft">
                  {prettyJson(version.configurationSnapshot)}
                </pre>
              </details>
            </article>
          </li>
        );
      })}
    </ol>
  );
}

function prettyJson(json: string) {
  try {
    return JSON.stringify(JSON.parse(json), null, 2);
  } catch {
    return json;
  }
}
