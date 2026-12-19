import type { ReactNode } from "react";

type Feature = { title: string; body: string; icon: ReactNode };

const icon = (d: string) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5" aria-hidden>
    <path d={d} />
  </svg>
);

const FEATURES: Feature[] = [
  {
    title: "Dynamic routing",
    body: "Map public paths to upstream services with wildcards and path params. Changes go live without redeploys.",
    icon: icon("M4 6h6l4 6-4 6H4M14 12h6M17 9l3 3-3 3"),
  },
  {
    title: "Method & header rules",
    body: "Allow only the HTTP methods you expect, and require, inject or strip headers per route.",
    icon: icon("M4 7h16M4 12h10M4 17h6M17 15l2 2 3-4"),
  },
  {
    title: "Authentication at the edge",
    body: "Validate JWTs before traffic ever reaches your services, so upstreams only see trusted requests.",
    icon: icon("M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6l-7-3ZM9 12l2 2 4-4"),
  },
  {
    title: "Versioned configuration",
    body: "Every route change creates a new version. Compare, review and roll back with confidence.",
    icon: icon("M6 3v12M18 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM18 9a9 9 0 0 1-9 9"),
  },
  {
    title: "Full audit trail",
    body: "Know who changed what and when. Every control-plane action is recorded for compliance.",
    icon: icon("M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M9 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v0a2 2 0 0 1-2 2h-2a2 2 0 0 1-2-2ZM9 12h6M9 16h4"),
  },
  {
    title: "Real-time analytics",
    body: "Throughput, latency and error rates per route, so you spot regressions before your users do.",
    icon: icon("M3 3v18h18M7 15l4-4 3 3 5-6"),
  },
];

export function Features() {
  return (
    <section id="features" aria-labelledby="features-heading" className="scroll-mt-20 py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="max-w-2xl" data-reveal="">
          <p className="text-sm font-medium text-accent">Features</p>
          <h2 id="features-heading" className="mt-3 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            Everything between your clients and your services
          </h2>
          <p className="mt-4 text-lg text-muted">
            A control plane for your organisation&apos;s APIs, and a data plane built to stay out of the way.
          </p>
        </div>

        <ul className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-contrast/[0.06] bg-contrast/[0.06] sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => (
            <li key={f.title} className="group relative bg-ink-950 p-8 transition-colors hover:bg-ink-900">
              {/* The content moves, not the cell, so the grid lines stay put. */}
              <div data-reveal="" style={{ animationDelay: `${(i % 3) * 90}ms` }}>
                <div className="flex size-10 items-center justify-center rounded-xl border border-brand-400/20 bg-brand-500/10 text-accent transition-colors group-hover:border-brand-400/40 group-hover:text-accent">
                  {f.icon}
                </div>
                <h3 className="mt-5 font-semibold text-fg">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{f.body}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
