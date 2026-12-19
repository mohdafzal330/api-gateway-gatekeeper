import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getCurrentUser, requireRole } from "@/lib/auth/dal";
import { Role } from "@/lib/auth/roles";
import { formatDate } from "@/lib/format";
import { listOrganizations } from "@/lib/platform/api";
import { ORGANIZATION_STATUSES, STATUS_LABEL } from "@/lib/platform/types";
import { Card, PageHeader, Skeleton } from "@/components/shared/page-header";
import { STATUS_DOT, StatusBadge } from "@/components/platform/status-badge";
import { NewOrganizationButton } from "@/components/platform/organization-form";

export const metadata: Metadata = { title: "Platform console" };

export default function PlatformOverview() {
  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={
          <Suspense fallback={<span>Platform console</span>}>
            <Greeting />
          </Suspense>
        }
        title="Overview"
        description="Health of the tenants on your gateway at a glance."
        actions={<NewOrganizationButton />}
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
  await requireRole(Role.PlatformAdmin);
  const organizations = await listOrganizations();

  const counts = Object.fromEntries(
    ORGANIZATION_STATUSES.map((s) => [s, organizations.filter((o) => o.status === s).length]),
  ) as Record<(typeof ORGANIZATION_STATUSES)[number], number>;

  const recent = [...organizations].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div className="space-y-6">
      <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Stat label="Organizations" value={organizations.length} />
        {ORGANIZATION_STATUSES.map((s) => (
          <Stat key={s} label={STATUS_LABEL[s]} value={counts[s]} dot={STATUS_DOT[s]} />
        ))}
      </dl>

      <Card
        title="Recently created"
        actions={
          <Link href="/platform/organizations" className="text-sm font-medium text-accent hover:underline">
            View all
          </Link>
        }
      >
        {recent.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted">No organizations yet. Create one to get started.</p>
        ) : (
          <ul className="-my-3 divide-y divide-contrast/[0.06]">
            {recent.map((org) => (
              <li key={org.id}>
                <Link href={`/platform/organizations/${org.id}`} className="-mx-3 flex items-center gap-4 rounded-xl px-3 py-3 transition-colors hover:bg-contrast/[0.03]">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-fg">{org.name}</p>
                    <p className="font-mono text-xs text-subtle">{org.slug}</p>
                  </div>
                  <span className="hidden text-sm text-subtle sm:block">{formatDate(org.createdAt)}</span>
                  <StatusBadge status={org.status} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Card>
    </div>
  );
}

function Stat({ label, value, dot }: { label: string; value: number; dot?: string }) {
  return (
    <div className="rounded-2xl border border-contrast/[0.08] bg-ink-900/70 p-5">
      <dt className="flex items-center gap-2 text-sm text-muted">
        {dot && <span className={`size-2 rounded-full ${dot}`} />}
        {label}
      </dt>
      <dd className="mt-2 text-3xl font-semibold tracking-tight text-fg tabular-nums">{value}</dd>
    </div>
  );
}

function OverviewSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[106px] rounded-2xl" />
        ))}
      </div>
      <Skeleton className="h-72 rounded-2xl" />
    </div>
  );
}
