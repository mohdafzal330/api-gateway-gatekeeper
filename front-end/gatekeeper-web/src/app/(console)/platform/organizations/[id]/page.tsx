import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { formatDateTime } from "@/lib/format";
import { getOrganization, getTenantAdmin } from "@/lib/platform/api";
import { Card, PageHeader, Skeleton } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/platform/status-badge";
import { EditOrganizationButton } from "@/components/platform/organization-form";
import { OrganizationStatusControl } from "@/components/platform/organization-status-control";
import { DeleteOrganizationButton } from "@/components/platform/delete-organization";
import { TenantAdminCard } from "@/components/platform/tenant-admin-card";

export const metadata: Metadata = { title: "Organization" };

export default function OrganizationPage({ params }: PageProps<"/platform/organizations/[id]">) {
  return (
    <div className="space-y-8">
      <Breadcrumb />
      {/* params is request data here, so it is awaited inside the boundary. */}
      <Suspense fallback={<DetailSkeleton />}>
        <OrganizationDetail params={params} />
      </Suspense>
    </div>
  );
}

async function OrganizationDetail({ params }: { params: Promise<{ id: string }> }) {
  await requireRole(Role.PlatformAdmin);
  const id = Number((await params).id);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();

  // Independent requests run in parallel.
  const [organization, admin] = await Promise.all([getOrganization(id), getTenantAdmin(id)]);
  if (!organization) notFound();

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          <span className="flex flex-wrap items-center gap-3">
            {organization.name}
            <StatusBadge status={organization.status} />
          </span>
        }
        description={<span className="font-mono text-sm">{organization.slug}</span>}
        actions={<EditOrganizationButton organization={organization} />}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Card title="Status" description="Controls whether this organization can sign in and serve traffic.">
            <OrganizationStatusControl id={organization.id} status={organization.status} />
          </Card>
          <TenantAdminCard organizationId={organization.id} organizationStatus={organization.status} admin={admin} />
        </div>

        <div className="space-y-6">
          <Card title="Details">
            <dl className="space-y-4 text-sm">
              {[
                ["Organization ID", organization.id],
                ["Slug", <span key="slug" className="font-mono">{organization.slug}</span>],
                ["Created", formatDateTime(organization.createdAt)],
                ["Last updated", formatDateTime(organization.updatedAt)],
              ].map(([label, value]) => (
                <div key={String(label)} className="flex justify-between gap-4">
                  <dt className="text-subtle">{label}</dt>
                  <dd className="text-right text-fg-strong">{value}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card title="Danger zone" className="border-rose-500/20">
            <p className="mb-4 text-sm text-muted">Deleting an organization stops all of its traffic and hides it from the console.</p>
            <DeleteOrganizationButton organization={organization} />
          </Card>
        </div>
      </div>
    </div>
  );
}

function Breadcrumb() {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <Link href="/platform/organizations" className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-fg">
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden>
          <path fillRule="evenodd" d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
        </svg>
        All organizations
      </Link>
    </nav>
  );
}

function DetailSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-9 w-72" />
      <Skeleton className="h-4 w-40" />
      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <Skeleton className="h-44 rounded-2xl" />
          <Skeleton className="h-40 rounded-2xl" />
        </div>
        <Skeleton className="h-56 rounded-2xl" />
      </div>
    </div>
  );
}
