import Link from "next/link";
import type { Route } from "@/lib/tenant/types";
import { PageHeader } from "@/components/shared/page-header";
import { RouteActiveToggle } from "./route-active-toggle";

/** Title, live on/off switch and Configuration | History tabs shared by the route pages. */
export function RouteHeader({ route, tab }: { route: Route; tab: "configuration" | "history" }) {
  const tabs = [
    { key: "configuration", label: "Configuration", href: `/tenant/routes/${route.id}` },
    { key: "history", label: "History", href: `/tenant/routes/${route.id}/history` },
  ] as const;

  return (
    <div className="space-y-5">
      <PageHeader
        title={route.name}
        description={<span className="font-mono text-sm">{route.routeId}</span>}
        actions={
          <span className="flex items-center gap-3 rounded-xl border border-contrast/[0.08] px-3 py-2">
            <span className="text-sm text-muted">Serving traffic</span>
            <RouteActiveToggle id={route.id} active={route.active} label={route.name} showLabel />
          </span>
        }
      />
      <nav aria-label="Route sections" className="flex gap-1 border-b border-contrast/[0.08]">
        {tabs.map((t) => {
          const active = t.key === tab;
          return (
            <Link
              key={t.key}
              href={t.href}
              aria-current={active ? "page" : undefined}
              className={`-mb-px flex items-center gap-2 border-b-2 px-3 pb-2.5 text-sm font-medium transition-colors ${
                active ? "border-brand-500 text-fg" : "border-transparent text-muted hover:text-fg"
              }`}
            >
              {t.label}
              {t.key === "history" && (
                <span className="rounded-md bg-contrast/[0.06] px-1.5 font-mono text-xs text-subtle">v{route.configurationVersion}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
