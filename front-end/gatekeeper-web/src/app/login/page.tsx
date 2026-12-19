import type { Metadata } from "next";
import Link from "next/link";
import { Logo, LogoMark } from "@/components/ui/logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Sign in",
};

/**
 * Static page: signed-in users are redirected away by proxy.ts, so nothing
 * here reads the session and the whole page can be prerendered.
 */
export default function LoginPage() {
  return (
    <div className="grid min-h-dvh flex-1 lg:grid-cols-[1.1fr_1fr]">
      <BrandPanel />

      <main className="relative flex flex-col px-6 py-8 sm:px-12">
        <div className="flex items-center justify-between lg:justify-end">
          <div className="lg:hidden">
            <Logo />
          </div>
          <div className="flex items-center gap-4">
            <Link href="/" className="text-sm text-muted transition-colors hover:text-fg">
              ← Back to home
            </Link>
            <ThemeToggle />
          </div>
        </div>

        <div className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          <h1 className="text-3xl font-semibold tracking-tight text-fg">Welcome back</h1>
          <p className="mt-2 text-muted">Sign in to the GateKeeper console.</p>

          <div className="mt-10">
            <LoginForm />
          </div>

          <div className="mt-8 rounded-xl border border-contrast/[0.06] bg-contrast/[0.02] p-4 text-sm text-muted">
            <p className="font-medium text-fg-soft">Who can sign in?</p>
            <ul className="mt-2 space-y-1.5">
              <li className="flex gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-brand-400" />
                <span>
                  <span className="text-fg-strong">Tenant admins</span>: manage your organisation&apos;s routes and services.
                </span>
              </li>
              <li className="flex gap-2">
                <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-signal-400" />
                <span>
                  <span className="text-fg-strong">Platform admins</span>: operate the gateway and onboard tenants.
                </span>
              </li>
            </ul>
            <p className="mt-3 text-xs text-subtle">
              Don&apos;t have an account? Ask your organisation&apos;s GateKeeper administrator.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}

function BrandPanel() {
  return (
    <aside className="relative hidden overflow-hidden border-r border-contrast/[0.06] bg-ink-900 lg:flex lg:flex-col lg:justify-between lg:p-12">
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_30%_40%,black_20%,transparent_70%)]" />
      <div aria-hidden className="absolute -top-32 -left-32 size-[520px] rounded-full bg-brand-500/25 blur-[120px]" />
      <div aria-hidden className="absolute -right-20 bottom-0 size-[380px] rounded-full bg-signal-400/10 blur-[120px]" />

      <div className="relative">
        <Logo />
      </div>

      <div className="relative max-w-md">
        <LogoMark className="size-14" />
        <p className="mt-8 text-3xl leading-snug font-semibold tracking-tight text-fg">
          Control every request. <span className="text-gradient">Configure in minutes.</span>
        </p>
        <p className="mt-4 text-muted">
          Routes, methods, header rules and access policies for your organisation, all versioned and audited.
        </p>

        <ul className="mt-10 space-y-3 text-sm text-fg-soft">
          {["Versioned route configuration with rollback", "JWT authentication at the edge", "Complete audit trail of every change"].map(
            (item) => (
              <li key={item} className="flex items-center gap-3">
                <span className="flex size-5 items-center justify-center rounded-full bg-brand-500/15 text-accent">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="size-3" aria-hidden>
                    <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
                  </svg>
                </span>
                {item}
              </li>
            ),
          )}
        </ul>
      </div>

      <p className="relative text-xs text-subtle">Protected by GateKeeper. Sessions expire automatically.</p>
    </aside>
  );
}
