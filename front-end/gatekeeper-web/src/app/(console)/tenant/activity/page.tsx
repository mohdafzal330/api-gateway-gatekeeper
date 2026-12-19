import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { listAuditRecords, listRoutes, withTenantAccess } from "@/lib/tenant/api";
import { PageHeader, Skeleton } from "@/components/shared/page-header";
import { AuditLog } from "@/components/tenant/audit-log";
import { TenantUnavailable } from "@/components/tenant/tenant-unavailable";

export const metadata: Metadata = { title: "Audit log" };

export default function ActivityPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Audit log"
        description="Every change to your routes and organization: who made it, when, and what it affected."
      />
      <Suspense fallback={<LogSkeleton />}>
        <Activity />
      </Suspense>
    </div>
  );
}

async function Activity() {
  const user = await requireRole(Role.TenantAdmin);
  const result = await withTenantAccess(() => Promise.all([listAuditRecords(), listRoutes()]));
  if (!result.ok) return <TenantUnavailable />;
  const [records, routes] = result.data;

  return <AuditLog records={records} you={user.username} routeIds={Object.fromEntries(routes.map((r) => [r.routeId, r.id]))} />;
}

function LogSkeleton() {
  return (
    <div className="space-y-px overflow-hidden rounded-2xl border border-contrast/[0.08]">
      <Skeleton className="h-15 rounded-none" />
      <Skeleton className="h-8 rounded-none opacity-80" />
      {Array.from({ length: 6 }, (_, i) => (
        <Skeleton key={i} className="h-[88px] rounded-none opacity-60" />
      ))}
    </div>
  );
}
