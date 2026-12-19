import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { getOwnOrganization, withTenantAccess } from "@/lib/tenant/api";
import { PageHeader } from "@/components/shared/page-header";
import { RouteFormSkeleton } from "@/components/tenant/route-form-skeleton";
import { RouteForm } from "@/components/tenant/route-form";
import { TenantUnavailable } from "@/components/tenant/tenant-unavailable";
import { BackLink } from "@/components/shared/back-link";

export const metadata: Metadata = { title: "New route" };

export default function NewRoutePage() {
  return (
    <div className="space-y-8">
      <BackLink href="/tenant/routes">All routes</BackLink>
      <PageHeader title="New route" description="Expose one of your services through the gateway." />
      <Suspense fallback={<RouteFormSkeleton />}>
        <NewRoute />
      </Suspense>
    </div>
  );
}

async function NewRoute() {
  await requireRole(Role.TenantAdmin);
  // The organization slug is the required path prefix for every route.
  const result = await withTenantAccess(getOwnOrganization);
  return result.ok ? <RouteForm slug={result.data.slug} /> : <TenantUnavailable />;
}
