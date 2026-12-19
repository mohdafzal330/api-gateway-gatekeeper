import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { listOrganizations } from "@/lib/platform/api";
import { PageHeader, Skeleton } from "@/components/shared/page-header";
import { NewOrganizationButton } from "@/components/platform/organization-form";
import { OrganizationsTable } from "@/components/platform/organizations-table";

export const metadata: Metadata = { title: "Organizations" };

export default function OrganizationsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Organizations"
        description="Tenants using the gateway. Open one to manage its status and tenant admin."
        actions={<NewOrganizationButton />}
      />
      <Suspense fallback={<TableSkeleton />}>
        <Organizations />
      </Suspense>
    </div>
  );
}

async function Organizations() {
  await requireRole(Role.PlatformAdmin);
  const organizations = await listOrganizations();
  return <OrganizationsTable organizations={organizations} />;
}

function TableSkeleton() {
  return (
    <div className="space-y-px overflow-hidden rounded-2xl border border-contrast/[0.08]">
      <Skeleton className="h-14 rounded-none" />
      {Array.from({ length: 5 }, (_, i) => (
        <Skeleton key={i} className="h-16 rounded-none opacity-60" />
      ))}
    </div>
  );
}
