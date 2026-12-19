"use client";

import { useEffect, useState } from "react";

/** In-page links that underline whichever section is currently being read. */
export function SectionNavLinks({ items }: { items: { href: `#${string}`; label: string }[] }) {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          const href = `#${target.id}`;
          if (isIntersecting) setActive(href);
          else setActive((current) => (current === href ? null : current));
        }
      },
      // A thin band a little below where links land, so only one section matches, even a short one.
      { rootMargin: "-20% 0px -79% 0px" },
    );
    for (const { href } of items) {
      const section = document.getElementById(href.slice(1));
      if (section) observer.observe(section);
    }
    return () => observer.disconnect();
  }, [items]);

  return items.map(({ href, label }) => {
    const isActive = active === href;
    return (
      <a
        key={href}
        href={href}
        aria-current={isActive ? "location" : undefined}
        className={`relative rounded-lg px-3 py-2 text-sm transition-colors after:absolute after:inset-x-3 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-brand-400 after:transition-transform after:duration-300 hover:text-fg ${
          isActive ? "text-fg after:scale-x-100" : "text-muted after:scale-x-0"
        }`}
      >
        {label}
      </a>
    );
  });
}
