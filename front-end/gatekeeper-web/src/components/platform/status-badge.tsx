import { STATUS_LABEL, type OrganizationStatus } from "@/lib/platform/types";

const STYLES: Record<OrganizationStatus, { badge: string; dot: string }> = {
  ACTIVE: { badge: "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300", dot: "bg-emerald-500" },
  PENDING: { badge: "bg-amber-500/10 text-amber-700 ring-amber-500/25 dark:text-amber-300", dot: "bg-amber-500" },
  SUSPENDED: { badge: "bg-rose-500/10 text-rose-700 ring-rose-500/25 dark:text-rose-300", dot: "bg-rose-500" },
};

export function StatusBadge({ status }: { status: OrganizationStatus }) {
  const style = STYLES[status] ?? STYLES.PENDING;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${style.badge}`}>
      <span className={`size-1.5 rounded-full ${style.dot}`} />
      {STATUS_LABEL[status] ?? status}
    </span>
  );
}

export const STATUS_DOT = Object.fromEntries(
  Object.entries(STYLES).map(([status, style]) => [status, style.dot]),
) as Record<OrganizationStatus, string>;
