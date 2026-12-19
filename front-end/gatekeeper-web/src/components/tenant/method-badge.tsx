const COLORS: Record<string, string> = {
  GET: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  POST: "bg-sky-500/10 text-sky-700 dark:text-sky-300",
  PUT: "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  PATCH: "bg-violet-500/10 text-violet-700 dark:text-violet-300",
  DELETE: "bg-rose-500/10 text-rose-700 dark:text-rose-300",
};

export function MethodBadge({ method }: { method: string }) {
  return (
    <span className={`inline-flex rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${COLORS[method] ?? "bg-contrast/[0.06] text-muted"}`}>
      {method}
    </span>
  );
}

const ORDER = ["GET", "POST", "PUT", "PATCH", "DELETE", "HEAD", "OPTIONS"];

export function MethodList({ methods }: { methods: string[] }) {
  const sorted = [...methods].sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  return (
    <span className="flex flex-wrap gap-1">
      {sorted.map((m) => (
        <MethodBadge key={m} method={m} />
      ))}
    </span>
  );
}

export function ActiveBadge({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${
        active
          ? "bg-emerald-500/10 text-emerald-700 ring-emerald-500/25 dark:text-emerald-300"
          : "bg-contrast/[0.05] text-muted ring-contrast/10"
      }`}
    >
      <span className={`size-1.5 rounded-full ${active ? "bg-emerald-500" : "bg-contrast/30"}`} />
      {active ? "Active" : "Inactive"}
    </span>
  );
}
