import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser, requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { formatDate } from "@/lib/format";
import { getOwnOrganization, listAuditRecords, listRoutes, withTenantAccess } from "@/lib/tenant/api";
import { tenantPathPrefix } from "@/lib/tenant/validation";
import { ButtonLink } from "@/components/ui/button";
import { Card, PageHeader, Skeleton } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/platform/status-badge";
import { ActiveBadge, MethodList } from "@/components/tenant/method-badge";
import { TenantUnavailable } from "@/components/tenant/tenant-unavailable";
import { AuditEntry } from "@/components/tenant/audit-entry";

export const metadata: Metadata = { title: "Tenant console" };

export default function TenantOverview() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Suspense fallback={<span>Tenant console</span>}>
            <Greeting />
          </Suspense>
        }
        title="Overview"
        description="Your organization's routes on the GateKeeper gateway."
        actions={<ButtonLink href="/tenant/routes/new">New route</ButtonLink>}
      />
      <Suspense fallback={<OverviewSkeleton />}>
        <OverviewData />
      </Suspense>
    </div>
  );
}

async function Greeting() {
  const user = await getCurrentUser();
  return <span>Welcome back, {user.username}</span>;
}

async function OverviewData() {
  const user = await requireRole(Role.TenantAdmin);
  const result = await withTenantAccess(() => Promise.all([getOwnOrganization(), listRoutes(), listAuditRecords()]));
  if (!result.ok) return <TenantUnavailable />;
  const [organization, routes, audit] = result.data;
  const routeIds = Object.fromEntries(routes.map((r) => [r.routeId, r.id]));

  const active = routes.filter((r) => r.active).length;
  const recent = [...routes].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5);

  return (
    <div className="space-y-6">
      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-contrast/[0.08] bg-ink-900/70 p-5 sm:col-span-2">
          <dt className="text-sm text-muted">Organization</dt>
          <dd className="mt-2 flex flex-wrap items-center gap-3">
            <span className="text-xl font-semibold text-fg">{organization.name}</span>
            <StatusBadge status={organization.status} />
          </dd>
          <dd className="mt-1 text-sm text-subtle">
            Route prefix <code className="font-mono text-fg-soft">{tenantPathPrefix(organization.slug)}</code>
          </dd>
        </div>
        <Stat label="Active routes" value={active} />
        <Stat label="Inactive routes" value={routes.length - active} />
      </dl>

      <Card
        title="Recently updated routes"
        actions={<Link href="/tenant/routes" className="text-sm font-medium text-accent hover:underline">View all</Link>}
      >
        {recent.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-muted">No routes yet.</p>
            <ButtonLink href="/tenant/routes/new" variant="secondary" className="mt-4">Create your first route</ButtonLink>
          </div>
        ) : (
          <ul className="-my-3 divide-y divide-contrast/[0.06]">
            {recent.map((r) => (
              <li key={r.id}>
                <Link href={`/tenant/routes/${r.id}`} className="-mx-3 flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-contrast/[0.03]">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-fg">{r.name}</p>
                    <p className="truncate font-mono text-xs text-subtle">{r.pathPattern}</p>
                  </div>
                  <span className="hidden md:block"><MethodList methods={r.allowedMethods} /></span>
                  <span className="hidden text-sm text-subtle sm:block">{formatDate(r.updatedAt)}</span>
                  <ActiveBadge active={r.active} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Card
        title="Recent activity"
        actions={<Link href="/tenant/activity" className="text-sm font-medium text-accent hover:underline">Open audit log</Link>}
      >
        {audit.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No changes recorded yet.</p>
        ) : (
          <ul className="-my-3 divide-y divide-contrast/[0.06]">
            {audit.slice(0, 5).map((record) => (
              <li key={record.id} className="py-3">
                <AuditEntry record={record} you={user.username} routeIds={routeIds} compact />
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-contrast/[0.08] bg-ink-900/70 p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-2 text-3xl font-semibold tracking-tight text-fg tabular-nums">{value}</dd>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Skeleton className="h-[118px] rounded-2xl sm:col-span-2" />
        <Skeleton className="h-[118px] rounded-2xl" />
        <Skeleton className="h-[118px] rounded-2xl" />
      </div>
      <Skeleton className="h-72 rounded-2xl" />
      <Skeleton className="h-64 rounded-2xl" />
    </div>
  );
}
