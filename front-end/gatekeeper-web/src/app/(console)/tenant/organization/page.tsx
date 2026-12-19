import type { Metadata } from "next";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { formatDateTime } from "@/lib/format";
import { getOwnOrganization, withTenantAccess } from "@/lib/tenant/api";
import { Card, PageHeader, Skeleton } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/platform/status-badge";
import { OrganizationNameForm } from "@/components/tenant/organization-name-form";
import { TenantUnavailable } from "@/components/tenant/tenant-unavailable";

export const metadata: Metadata = { title: "Organization" };

export default function OrganizationSettingsPage() {
  return (
    <div className="space-y-8">
      <PageHeader title="Organization" description="How your organization appears on GateKeeper." />
      <Suspense fallback={<Skeleton className="h-80 rounded-2xl" />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  await requireRole(Role.TenantAdmin);
  const result = await withTenantAccess(getOwnOrganization);
  if (!result.ok) return <TenantUnavailable />;
  const organization = result.data;

  return (
    <div className="grid gap-6 xl:grid-cols-[1fr_300px]">
      <Card title="Profile">
        <OrganizationNameForm organization={organization} />
      </Card>
      <Card title="Details">
        <dl className="space-y-4 text-sm">
          <div className="flex items-center justify-between gap-4">
            <dt className="text-subtle">Status</dt>
            <dd><StatusBadge status={organization.status} /></dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-subtle">Organization ID</dt>
            <dd className="text-fg-strong">{organization.id}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-subtle">Created</dt>
            <dd className="text-right text-fg-strong">{formatDateTime(organization.createdAt)}</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
