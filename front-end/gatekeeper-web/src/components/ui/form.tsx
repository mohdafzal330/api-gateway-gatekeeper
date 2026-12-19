import type { ReactNode } from "react";

export function Field({
  id,
  label,
  error,
  hint,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-fg-strong">
        {label}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-xs text-rose-600 dark:text-rose-300">
          {error}
        </p>
      ) : (
        hint && <p className="mt-2 text-xs text-subtle">{hint}</p>
      )}
    </div>
  );
}

export function inputClass(invalid = false, size: "md" | "lg" = "md") {
  return (
    `${size === "lg" ? "h-12 text-[15px]" : "h-10 text-sm"} w-full rounded-xl border bg-ink-900/80 px-3.5 text-fg placeholder:text-faint ` +
    "transition-colors outline-none focus:bg-ink-850 focus:ring-4 disabled:opacity-60 " +
    (invalid
      ? "border-rose-500/50 focus:border-rose-400 focus:ring-rose-500/15"
      : "border-contrast/10 hover:border-contrast/20 focus:border-brand-400 focus:ring-brand-500/20")
  );
}

/** aria props that link an input to its error message. */
export function errorProps(id: string, error?: string) {
  return { "aria-invalid": !!error, "aria-describedby": error ? `${id}-error` : undefined };
}

export function Alert({ children, tone = "error" }: { children: ReactNode; tone?: "error" | "success" }) {
  const styles =
    tone === "error"
      ? "border-rose-500/25 bg-rose-500/10 text-rose-700 dark:text-rose-200"
      : "border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-200";
  return (
    <div role={tone === "error" ? "alert" : "status"} className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-sm ${styles}`}>
      <svg viewBox="0 0 20 20" fill="currentColor" className="mt-0.5 size-4 shrink-0 opacity-80" aria-hidden>
        {tone === "error" ? (
          <path fillRule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clipRule="evenodd" />
        ) : (
          <path fillRule="evenodd" d="M10 18a8 8 0 1 0 0-16 8 8 0 0 0 0 16Zm3.86-9.81a.75.75 0 0 0-1.22-.88l-3.24 4.5-1.6-1.6a.75.75 0 1 0-1.06 1.06l2.22 2.22a.75.75 0 0 0 1.14-.09l3.76-5.2Z" clipRule="evenodd" />
        )}
      </svg>
      <span>{children}</span>
    </div>
  );
}

export function Spinner({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={`${className} animate-spin`} aria-hidden>
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="3" opacity="0.25" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

/** Accessible on/off switch backed by a real checkbox, so it works in plain forms. */
export function Switch({
  id,
  name,
  checked,
  onCheckedChange,
  label,
  description,
}: {
  id: string;
  name: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label htmlFor={id} className="flex cursor-pointer items-start justify-between gap-4 rounded-xl border border-contrast/[0.08] bg-contrast/[0.02] p-3.5">
      <span>
        <span className="block text-sm font-medium text-fg-strong">{label}</span>
        {description && <span className="mt-0.5 block text-xs text-subtle">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input
          id={id}
          name={name}
          type="checkbox"
          checked={checked}
          onChange={(e) => onCheckedChange(e.target.checked)}
          className="peer sr-only"
        />
        <span className="h-6 w-10 rounded-full bg-contrast/15 transition-colors peer-checked:bg-brand-500 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-brand-400" />
        <span className="absolute top-1 left-1 size-4 rounded-full bg-white shadow transition-transform peer-checked:translate-x-4" />
      </span>
    </label>
  );
}
