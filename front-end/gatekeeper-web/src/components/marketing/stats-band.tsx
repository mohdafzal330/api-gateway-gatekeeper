import { getPlatformStats } from "@/lib/marketing/stats";
import { AnimatedNumber } from "./animated-number";

export async function StatsBand() {
  const stats = await getPlatformStats();

  return (
    <section aria-labelledby="stats-heading" className="relative border-y border-contrast/[0.06] bg-ink-900/60">
      <h2 id="stats-heading" className="sr-only">
        Platform statistics
      </h2>
      <dl className="mx-auto grid max-w-7xl grid-cols-2 lg:grid-cols-4">
        {stats.map((stat, i) => (
          <div
            key={stat.label}
            className={`px-6 py-10 sm:px-10 ${i % 2 === 1 ? "border-l" : ""} ${i >= 2 ? "border-t lg:border-t-0" : ""} ${i === 2 ? "lg:border-l" : ""} border-contrast/[0.06]`}
          >
            <dt className="text-sm text-muted">{stat.label}</dt>
            <dd className="mt-2 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
              <AnimatedNumber value={stat.value} format={stat.format} />
            </dd>
            <dd className="mt-1 text-xs text-subtle">{stat.hint}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
