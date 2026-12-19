/** Shown when the backend refuses tenant calls (403), which it does while the organization isn't Active. */
export function TenantUnavailable() {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-amber-500/30 bg-amber-500/[0.04] px-6 py-16 text-center">
      <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 dark:text-amber-300">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-6" aria-hidden>
          <path d="M12 9v4M12 17h.01M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
        </svg>
      </div>
      <h2 className="mt-4 text-lg font-semibold text-fg">Your organization isn&apos;t active</h2>
      <p className="mt-1 max-w-md text-sm text-muted">
        Routes and settings become available once the GateKeeper platform team activates your organization. If it was
        active before, it may have been suspended. Contact the platform team for help.
      </p>
    </div>
  );
}
