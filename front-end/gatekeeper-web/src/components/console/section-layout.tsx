import { Suspense, type ReactNode } from "react";
import { SectionNav, SectionNavFallback, type NavItem } from "./section-nav";

/** Two-column console layout: section nav on the left, page on the right. */
export function SectionLayout({ label, items, children }: { label: string; items: NavItem[]; children: ReactNode }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[200px_1fr]">
      <aside className="min-w-0 lg:sticky lg:top-26 lg:self-start">
        <p className="mb-3 hidden px-3 text-xs font-medium tracking-wide text-subtle uppercase lg:block">{label}</p>
        <Suspense fallback={<SectionNavFallback label={label} items={items} />}>
          <SectionNav label={label} items={items} />
        </Suspense>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export const ICONS = {
  home: "M3 12 12 4l9 8M5 10v10h14V10",
  building: "M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16M16 9h2a2 2 0 0 1 2 2v10M8 7h4M8 11h4M8 15h4M2 21h20",
  routes: "M4 6h6l4 6-4 6H4M14 12h6M17 9l3 3-3 3",
  activity: "M9 4h6l1 2h3v15H5V6h3l1-2ZM9 11h6M9 15h4",
  settings: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1Z",
} as const;
