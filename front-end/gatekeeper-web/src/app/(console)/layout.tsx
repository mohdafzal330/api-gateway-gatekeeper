import { Suspense } from "react";
import { Logo } from "@/components/ui/logo";
import { UserMenu } from "@/components/console/user-menu";
import { ThemeToggle } from "@/components/ui/theme-toggle";

/** Shared shell for both consoles. The session-dependent bit streams in behind Suspense. */
export default function ConsoleLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <header className="sticky top-0 z-40 border-b border-contrast/[0.06] bg-ink-950/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
          <Logo />
          <div className="flex items-center gap-2 sm:gap-4">
            <ThemeToggle />
            <Suspense fallback={<div className="h-9 w-48 animate-pulse rounded-xl bg-contrast/[0.05]" />}>
              <UserMenu />
            </Suspense>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </>
  );
}
