/**
 * PLACEHOLDER customers. These are invented names, not real companies.
 * Replace with real customers (and their logo files in /public) once you have
 * their permission to display them.
 */
const CUSTOMERS = [
  { name: "Lumenpay", shape: "circle" },
  { name: "Orbitly", shape: "ring" },
  { name: "Kestrel Health", shape: "diamond" },
  { name: "Tidewater", shape: "wave" },
  { name: "Nimbus Retail", shape: "cloud" },
  { name: "Quanta Labs", shape: "square" },
  { name: "Fieldstone", shape: "triangle" },
  { name: "Brightlane", shape: "bars" },
] as const;

type Shape = (typeof CUSTOMERS)[number]["shape"];

function Glyph({ shape }: { shape: Shape }) {
  const common = { className: "size-6", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2 };
  switch (shape) {
    case "circle":
      return <svg {...common}><circle cx="12" cy="12" r="8" fill="currentColor" stroke="none" /></svg>;
    case "ring":
      return <svg {...common}><circle cx="12" cy="12" r="8" /><circle cx="18" cy="7" r="2" fill="currentColor" /></svg>;
    case "diamond":
      return <svg {...common}><path d="M12 3 21 12 12 21 3 12Z" /></svg>;
    case "wave":
      return <svg {...common}><path d="M2 14c3-4 5-4 8 0s5 4 8 0 3-3 4-2" strokeLinecap="round" /></svg>;
    case "cloud":
      return <svg {...common}><path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18Z" /></svg>;
    case "square":
      return <svg {...common}><rect x="4" y="4" width="16" height="16" rx="4" /><rect x="9" y="9" width="6" height="6" rx="1" fill="currentColor" /></svg>;
    case "triangle":
      return <svg {...common}><path d="M12 4 21 20H3Z" strokeLinejoin="round" /></svg>;
    case "bars":
      return <svg {...common}><path d="M5 20V12M12 20V4M19 20v-6" strokeLinecap="round" /></svg>;
  }
}

export function Customers() {
  // Rendered twice back-to-back so the marquee loops seamlessly.
  const row = [...CUSTOMERS, ...CUSTOMERS];

  return (
    <section id="customers" aria-labelledby="customers-heading" className="scroll-mt-20 py-20">
      <div data-reveal="" className="mx-auto max-w-7xl px-6 text-center">
        <h2 id="customers-heading" className="text-sm font-medium tracking-wide text-muted">
          Trusted by engineering teams shipping APIs at scale
        </h2>
      </div>

      <div data-reveal="" className="relative mt-10 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <ul className="flex w-max animate-marquee gap-14 pr-14 hover:[animation-play-state:paused]">
          {row.map((c, i) => (
            <li
              key={`${c.name}-${i}`}
              aria-hidden={i >= CUSTOMERS.length}
              className="flex items-center gap-2.5 text-muted transition-colors hover:text-fg-strong"
            >
              <Glyph shape={c.shape} />
              <span className="text-lg font-semibold tracking-tight whitespace-nowrap">{c.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
