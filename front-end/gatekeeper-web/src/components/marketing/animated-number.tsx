"use client";

import { useEffect, useRef, useState } from "react";
import type { PlatformStat } from "@/lib/marketing/stats";

const compact = new Intl.NumberFormat("en", { notation: "compact", maximumFractionDigits: 1 });
const integer = new Intl.NumberFormat("en");

function format(value: number, kind: PlatformStat["format"]) {
  switch (kind) {
    case "compact":
      return compact.format(value);
    case "percent":
      return `${value.toFixed(2)}%`;
    case "ms":
      return `${value.toFixed(1)}ms`;
    default:
      return integer.format(Math.round(value));
  }
}

/**
 * Counts up to `value` the first time it scrolls into view. Server-renders the
 * final value, so the number is correct without JS and for crawlers.
 */
export function AnimatedNumber({ value, format: kind }: Pick<PlatformStat, "value" | "format">) {
  const ref = useRef<HTMLSpanElement>(null);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    const node = ref.current;
    if (!node || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        const start = performance.now();
        const duration = 1600;
        const tick = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          const eased = 1 - Math.pow(1 - t, 4);
          setDisplay(value * eased);
          if (t < 1) frame = requestAnimationFrame(tick);
        };
        frame = requestAnimationFrame(tick);
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [value]);

  return (
    <span ref={ref} className="tabular-nums">
      {format(display, kind)}
    </span>
  );
}
