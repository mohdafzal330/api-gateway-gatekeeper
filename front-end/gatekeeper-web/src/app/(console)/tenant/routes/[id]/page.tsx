import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { formatDateTime } from "@/lib/format";
import { getOwnOrganization, getRoute, withTenantAccess } from "@/lib/tenant/api";
import { Alert } from "@/components/ui/form";
import { BackLink } from "@/components/shared/back-link";
import Link from "next/link";
import { Card } from "@/components/shared/page-header";
import { RouteHeader } from "@/components/tenant/route-header";
import { RouteForm } from "@/components/tenant/route-form";
import { RouteFormSkeleton } from "@/components/tenant/route-form-skeleton";
import { DeleteRouteButton } from "@/components/tenant/delete-route";
import { TenantUnavailable } from "@/components/tenant/tenant-unavailable";

export const metadata: Metadata = { title: "Route" };

export default function RoutePage({ params, searchParams }: PageProps<"/tenant/routes/[id]">) {
  return (
    <div className="space-y-8">
      <BackLink href="/tenant/routes">All routes</BackLink>
      <Suspense fallback={<RouteFormSkeleton />}>
        <RouteDetail params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function RouteDetail({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireRole(Role.TenantAdmin);
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();
  const justCreated = (await searchParams).created === "1";

  const result = await withTenantAccess(() => Promise.all([getOwnOrganization(), getRoute(id)]));
  if (!result.ok) return <TenantUnavailable />;
  const [organization, route] = result.data;
  if (!route) notFound();

  return (
    <div className="space-y-6">
      <RouteHeader route={route} tab="configuration" />
      {justCreated && <Alert tone="success">Route created. The gateway picks it up as configuration version {route.configurationVersion}.</Alert>}

      <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
        {/* key: remount the form when another route is opened */}
        <RouteForm key={route.id} slug={organization.slug} route={route} />

        <div className="space-y-6 xl:sticky xl:top-26 xl:self-start">
          <Card title="Details">
            <dl className="space-y-4 text-sm">
              {[
                ["Configuration version", <span key="v" className="font-mono">v{route.configurationVersion}</span>],
                ["Created", formatDateTime(route.createdAt)],
                ["Last updated", formatDateTime(route.updatedAt)],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex justify-between gap-4">
                  <dt className="text-subtle">{label}</dt>
                  <dd className="text-right text-fg-strong">{value}</dd>
                </div>
              ))}
            </dl>
            <Link href={`/tenant/routes/${route.id}/history`} className="mt-5 inline-block text-sm font-medium text-accent hover:underline">
              View version history →
            </Link>
          </Card>
          <Card title="Danger zone" className="border-rose-500/20">
            <p className="mb-4 text-sm text-muted">Deleting a route stops its traffic immediately.</p>
            <DeleteRouteButton route={route} />
          </Card>
        </div>
      </div>
    </div>
  );
}
