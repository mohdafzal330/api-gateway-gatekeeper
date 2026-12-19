"use client";

import { useEffect } from "react";

/**
 * Fades in `[data-reveal]` elements as they scroll into view (styles in globals.css).
 * Only elements below the fold are ever hidden, and only once this runs, so the page
 * is fully readable without JavaScript or with reduced motion.
 */
export function ScrollReveal() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting, boundingClientRect } of entries) {
          // Also reveal anything already scrolled past, e.g. after a jump.
          if (!isIntersecting && boundingClientRect.top > 0) continue;
          target.setAttribute("data-reveal", "shown");
          observer.unobserve(target);
        }
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    for (const el of document.querySelectorAll("[data-reveal]")) {
      if (el.getAttribute("data-reveal") === "shown") continue;
      if (el.getBoundingClientRect().top < window.innerHeight) continue;
      el.setAttribute("data-reveal", "pending");
      observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  return null;
}
