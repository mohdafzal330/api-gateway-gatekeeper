import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { getRoute, listRouteVersions, withTenantAccess } from "@/lib/tenant/api";
import { buildHistory } from "@/lib/tenant/history";
import { BackLink } from "@/components/shared/back-link";
import { Skeleton } from "@/components/shared/page-header";
import { RouteHeader } from "@/components/tenant/route-header";
import { RouteHistory } from "@/components/tenant/route-history";
import { TenantUnavailable } from "@/components/tenant/tenant-unavailable";

export const metadata: Metadata = { title: "Route history" };

export default function RouteHistoryPage({ params }: PageProps<"/tenant/routes/[id]/history">) {
  return (
    <div className="space-y-8">
      <BackLink href="/tenant/routes">All routes</BackLink>
      <Suspense fallback={<HistorySkeleton />}>
        <History params={params} />
      </Suspense>
    </div>
  );
}

async function History({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(Role.TenantAdmin);
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();

  // Versions are keyed by the route's string ID, so the route is loaded first.
  const result = await withTenantAccess(async () => {
    const route = await getRoute(id);
    return { route, versions: route ? await listRouteVersions(route.routeId) : [] };
  });
  if (!result.ok) return <TenantUnavailable />;
  const { route, versions } = result.data;
  if (!route) notFound();

  return (
    <div className="space-y-6">
      <RouteHeader route={route} tab="history" />
      <p className="text-sm text-muted">
        Every change to this route is saved as a version. Restoring an older version saves its configuration as a new version.
      </p>
      <RouteHistory route={route} entries={buildHistory(versions)} />
    </div>
  );
}

function HistorySkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="h-10 w-full" />
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="ml-11 h-28 rounded-2xl" />
      ))}
    </div>
  );
}
