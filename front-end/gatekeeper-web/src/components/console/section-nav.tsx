"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export type NavItem = {
  href: string;
  label: string;
  /** SVG path data for a 24×24 stroke icon. */
  icon: string;
  /** Only highlight on an exact match (for section roots like /platform). */
  exact?: boolean;
};

/** Sidebar navigation for a console section. */
export function SectionNav({ label, items }: { label: string; items: NavItem[] }) {
  return <NavList label={label} items={items} pathname={usePathname()} />;
}

/** Same nav with nothing highlighted, used as the Suspense fallback before the pathname is known. */
export function SectionNavFallback({ label, items }: { label: string; items: NavItem[] }) {
  return <NavList label={label} items={items} pathname={null} />;
}

function NavList({ label, items, pathname }: { label: string; items: NavItem[]; pathname: string | null }) {
  return (
    <nav aria-label={label} className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map((item) => {
        const active =
          pathname !== null &&
          (item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`));
        return (
          <Link
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={`flex shrink-0 items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
              active ? "bg-brand-500/10 text-accent" : "text-muted hover:bg-contrast/[0.04] hover:text-fg"
            }`}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-[18px]" aria-hidden>
              <path d={item.icon} />
            </svg>
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}
