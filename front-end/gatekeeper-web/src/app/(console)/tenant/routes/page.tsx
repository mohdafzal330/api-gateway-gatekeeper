import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { listRoutes, withTenantAccess } from "@/lib/tenant/api";
import { ButtonLink } from "@/components/ui/button";
import { PageHeader, Skeleton } from "@/components/shared/page-header";
import { RoutesTable } from "@/components/tenant/routes-table";
import { TenantUnavailable } from "@/components/tenant/tenant-unavailable";

export const metadata: Metadata = { title: "Routes" };

export default function RoutesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Routes"
        description="Public paths on the gateway and the services they forward to."
        actions={<ButtonLink href="/tenant/routes/new">New route</ButtonLink>}
      />
      <Suspense fallback={<TableSkeleton />}>
        <Routes />
      </Suspense>
    </div>
  );
}

async function Routes() {
  await requireRole(Role.TenantAdmin);
  const result = await withTenantAccess(listRoutes);
  return result.ok ? <RoutesTable routes={result.data} /> : <TenantUnavailable />;
}

function TableSkeleton() {
  return (
    <div className="space-y-px overflow-hidden rounded-2xl border border-contrast/[0.08]">
      <Skeleton className="h-14 rounded-none" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-[74px] rounded-none opacity-60" />
      ))}
    </div>
  );
}
