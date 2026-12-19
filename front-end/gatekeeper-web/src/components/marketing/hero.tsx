import { ButtonLink } from "@/components/ui/button";
import { ArrowRight } from "./site-header";

export function Hero() {
  return (
    <section className="relative overflow-hidden">
      {/* Backdrop */}
      <div aria-hidden className="bg-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top,black_30%,transparent_75%)]" />
      <div aria-hidden className="absolute -top-40 left-1/2 h-[560px] w-[900px] -translate-x-1/2 rounded-full bg-brand-500/20 blur-[120px]" />
      <div aria-hidden className="absolute top-40 -right-40 h-[360px] w-[480px] rounded-full bg-signal-400/10 blur-[120px]" />

      <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-6 pt-20 pb-24 lg:grid-cols-[1.05fr_1fr] lg:pt-28">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-contrast/10 bg-contrast/[0.04] px-3 py-1 text-xs font-medium text-fg-soft">
            <span className="size-1.5 animate-pulse-dot rounded-full bg-emerald-400" />
            All systems operational
          </p>

          <h1 className="mt-6 text-4xl font-semibold tracking-tight text-fg sm:text-5xl lg:text-6xl lg:leading-[1.05]">
            One gateway for <span className="text-gradient">every API</span> you ship.
          </h1>

          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            GateKeeper routes, secures and observes your traffic at the edge. Configure routes, methods and header
            rules for your organisation in minutes, with every change versioned and audited.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-3">
            <ButtonLink href="/login" size="lg">
              Sign in to console
              <ArrowRight />
            </ButtonLink>
            <ButtonLink href="#features" size="lg" variant="secondary">
              Explore features
            </ButtonLink>
          </div>

          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-4 text-sm">
            {[
              ["Multi-tenant", "isolated by design"],
              ["Zero-downtime", "config rollouts"],
              ["JWT", "auth at the edge"],
            ].map(([title, detail]) => (
              <div key={title}>
                <dt className="font-medium text-fg">{title}</dt>
                <dd className="text-subtle">{detail}</dd>
              </div>
            ))}
          </dl>
        </div>

        <TrafficCard />
      </div>
    </section>
  );
}

const ROUTES = [
  { method: "GET", path: "/v1/orders/**", target: "orders-svc", rps: "12.4k", ok: true },
  { method: "POST", path: "/v1/payments", target: "payments-svc", rps: "3.1k", ok: true },
  { method: "GET", path: "/v1/catalog/**", target: "catalog-svc", rps: "28.9k", ok: true },
  { method: "PUT", path: "/v1/users/{id}", target: "identity-svc", rps: "940", ok: false },
];

const METHOD_COLOR: Record<string, string> = {
  GET: "text-emerald-300 bg-emerald-400/10",
  POST: "text-sky-300 bg-sky-400/10",
  PUT: "text-amber-300 bg-amber-400/10",
};

/** Illustrative console preview: traffic flowing through the gateway to upstream services. */
function TrafficCard() {
  return (
    <div className="relative" aria-hidden data-theme="dark">
      <div className="absolute -inset-px rounded-[22px] bg-gradient-to-br from-brand-400/40 via-contrast/5 to-signal-400/30" />
      <div className="relative rounded-[21px] bg-ink-900/95 p-5 shadow-2xl shadow-black/50 backdrop-blur">
        {/* Window chrome */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            <span className="size-2.5 rounded-full bg-contrast/10" />
            <span className="size-2.5 rounded-full bg-contrast/10" />
            <span className="size-2.5 rounded-full bg-contrast/10" />
          </div>
          <span className="font-mono text-[11px] text-subtle">acme-corp · production</span>
        </div>

        {/* Flow diagram */}
        <div className="mt-5 rounded-xl border border-contrast/[0.06] bg-ink-950/60 p-4">
          <svg viewBox="0 0 360 120" className="w-full">
            <defs>
              <linearGradient id="hero-flow" x1="0" x2="1">
                <stop offset="0" stopColor="#9483ff" />
                <stop offset="1" stopColor="#2dd4ee" />
              </linearGradient>
            </defs>
            {[20, 60, 100].map((y) => (
              <path key={`in-${y}`} d={`M58 ${y} C 110 ${y}, 120 60, 150 60`} fill="none" stroke="url(#hero-flow)" strokeWidth="1.5" strokeDasharray="4 8" className="animate-flow" opacity="0.8" />
            ))}
            {[20, 60, 100].map((y) => (
              <path key={`out-${y}`} d={`M210 60 C 240 60, 250 ${y}, 302 ${y}`} fill="none" stroke="url(#hero-flow)" strokeWidth="1.5" strokeDasharray="4 8" className="animate-flow" opacity="0.8" />
            ))}
            {[20, 60, 100].map((y, i) => (
              <g key={`c-${y}`}>
                <rect x="4" y={y - 11} width="54" height="22" rx="6" fill="#131a2a" stroke="#2c374c" />
                <text x="31" y={y + 4} textAnchor="middle" fontSize="9" fill="#94a3b8" fontFamily="var(--font-geist-mono)">
                  {["web", "mobile", "partner"][i]}
                </text>
              </g>
            ))}
            <rect x="150" y="36" width="60" height="48" rx="12" fill="#1b1640" stroke="#7c5cff" />
            <text x="180" y="57" textAnchor="middle" fontSize="9" fill="#e2e8f0" fontWeight="600">GATE</text>
            <text x="180" y="70" textAnchor="middle" fontSize="9" fill="#e2e8f0" fontWeight="600">KEEPER</text>
            {[20, 60, 100].map((y, i) => (
              <g key={`s-${y}`}>
                <rect x="302" y={y - 11} width="54" height="22" rx="6" fill="#131a2a" stroke="#2c374c" />
                <text x="329" y={y + 4} textAnchor="middle" fontSize="9" fill="#94a3b8" fontFamily="var(--font-geist-mono)">
                  {["orders", "payments", "catalog"][i]}
                </text>
              </g>
            ))}
          </svg>
        </div>

        {/* Route table */}
        <div className="mt-4 overflow-hidden rounded-xl border border-contrast/[0.06]">
          <div className="grid grid-cols-[64px_1fr_auto] gap-3 bg-contrast/[0.02] px-4 py-2 text-[11px] font-medium tracking-wide text-subtle uppercase">
            <span>Method</span>
            <span>Route → Upstream</span>
            <span>Req/s</span>
          </div>
          {ROUTES.map((r) => (
            <div key={r.path} className="grid grid-cols-[64px_1fr_auto] items-center gap-3 border-t border-contrast/[0.05] px-4 py-2.5 font-mono text-xs">
              <span className={`w-fit rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${METHOD_COLOR[r.method]}`}>{r.method}</span>
              <span className="truncate text-fg-soft">
                {r.path} <span className="text-faint">→</span> <span className="text-subtle">{r.target}</span>
              </span>
              <span className="flex items-center gap-2 text-muted">
                {r.rps}
                <span className={`size-1.5 rounded-full ${r.ok ? "bg-emerald-400" : "bg-amber-400"}`} />
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
