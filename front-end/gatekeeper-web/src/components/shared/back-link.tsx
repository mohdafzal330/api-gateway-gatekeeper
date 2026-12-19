import Link from "next/link";
import type { ReactNode } from "react";

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm">
      <Link href={href} className="inline-flex items-center gap-1.5 text-muted transition-colors hover:text-fg">
        <svg viewBox="0 0 20 20" fill="currentColor" className="size-4" aria-hidden>
          <path fillRule="evenodd" d="M11.78 5.22a.75.75 0 0 1 0 1.06L8.06 10l3.72 3.72a.75.75 0 1 1-1.06 1.06l-4.25-4.25a.75.75 0 0 1 0-1.06l4.25-4.25a.75.75 0 0 1 1.06 0Z" clipRule="evenodd" />
        </svg>
        {children}
      </Link>
    </nav>
  );
}
