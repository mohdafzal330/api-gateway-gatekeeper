import { cacheLife } from "next/cache";
import { ButtonLink } from "@/components/ui/button";
import { Logo } from "@/components/ui/logo";
import { ArrowRight } from "./site-header";

const STEPS = [
  {
    title: "Get your organisation onboarded",
    body: "Our platform team provisions your tenant and creates your admin account.",
  },
  {
    title: "Define routes and rules",
    body: "Point public paths at your upstream services, choose allowed methods and set header rules.",
  },
  {
    title: "Ship with confidence",
    body: "Publish a new configuration version. Traffic switches over instantly, and you can roll back anytime.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" aria-labelledby="how-heading" className="scroll-mt-20 border-t border-contrast/[0.06] py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div data-reveal="">
          <p className="text-sm font-medium text-accent">How it works</p>
          <h2 id="how-heading" className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
            From sign-in to live traffic in three steps
          </h2>
        </div>

        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <li key={step.title} data-reveal="" style={{ animationDelay: `${i * 120}ms` }} className="relative rounded-2xl border border-contrast/[0.06] bg-ink-900/60 p-7">
              <span className="font-mono text-sm text-accent">0{i + 1}</span>
              <h3 className="mt-4 text-lg font-semibold text-fg">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{step.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function FinalCta() {
  return (
    <section className="px-6 pb-24">
      <div data-reveal="" className="relative mx-auto max-w-7xl overflow-hidden rounded-3xl border border-contrast/[0.08] bg-gradient-to-br from-brand-600/30 via-ink-900 to-ink-900 px-8 py-16 text-center sm:px-16">
        <div aria-hidden className="bg-grid absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
        <div className="relative">
          <h2 className="text-3xl font-semibold tracking-tight text-fg sm:text-4xl">Ready to manage your APIs?</h2>
          <p className="mx-auto mt-4 max-w-xl text-fg-soft">
            Sign in to the GateKeeper console to configure routes, services and access rules for your organisation.
          </p>
          <ButtonLink href="/login" size="lg" className="mt-8">
            Sign in to console
            <ArrowRight />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="border-t border-contrast/[0.06]">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 text-sm text-subtle sm:flex-row">
        <Logo />
        <p>
          © <CopyrightYear /> GateKeeper. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

/** Cached so the static shell can include the year without reading the clock per request. */
async function CopyrightYear() {
  "use cache";
  cacheLife("days");
  return <>{new Date().getFullYear()}</>;
}
