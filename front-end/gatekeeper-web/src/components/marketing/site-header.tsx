import { Logo } from "@/components/ui/logo";
import { ButtonLink } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SectionNavLinks } from "./section-nav-links";

const NAV: { href: `#${string}`; label: string }[] = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#customers", label: "Customers" },
];

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-contrast/[0.06] bg-ink-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          <SectionNavLinks items={NAV} />
        </nav>
        <div className="flex items-center gap-2 sm:gap-3">
          <ThemeToggle />
          <ButtonLink href="/login" variant="secondary">
            Sign in
            <ArrowRight />
          </ButtonLink>
        </div>
      </div>
    </header>
  );
}

export function ArrowRight({ className = "size-4" }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path
        fillRule="evenodd"
        d="M3 10a.75.75 0 0 1 .75-.75h10.64l-4.22-4.22a.75.75 0 1 1 1.06-1.06l5.5 5.5a.75.75 0 0 1 0 1.06l-5.5 5.5a.75.75 0 1 1-1.06-1.06l4.22-4.22H3.75A.75.75 0 0 1 3 10Z"
        clipRule="evenodd"
      />
    </svg>
  );
}
