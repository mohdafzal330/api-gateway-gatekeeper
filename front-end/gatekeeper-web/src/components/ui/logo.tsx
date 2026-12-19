import Link from "next/link";

export function LogoMark({ className = "size-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="gk-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#9483ff" />
          <stop offset="1" stopColor="#2dd4ee" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="url(#gk-logo)" />
      {/* Gate: two pillars with a passage between them */}
      <path d="M9 24V12a7 7 0 0 1 14 0v12" fill="none" stroke="#05070d" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M16 15v9" stroke="#05070d" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-lg focus-visible:outline-2 focus-visible:outline-brand-400">
      <LogoMark />
      <span className="text-[17px] font-semibold tracking-tight text-fg">GateKeeper</span>
    </Link>
  );
}
