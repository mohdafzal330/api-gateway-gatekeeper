import { ScrollReveal } from "@/components/marketing/scroll-reveal";
import { SiteHeader } from "@/components/marketing/site-header";
import { Hero } from "@/components/marketing/hero";
import { StatsBand } from "@/components/marketing/stats-band";
import { Customers } from "@/components/marketing/customers";
import { Features } from "@/components/marketing/features";
import { FinalCta, HowItWorks, SiteFooter } from "@/components/marketing/how-it-works";

/** Public landing page. Fully static: no cookies or request data are read here. */
export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main className="flex-1" data-smooth-scroll>
        <Hero />
        <StatsBand />
        <Customers />
        <Features />
        <HowItWorks />
        <FinalCta />
      </main>
      <SiteFooter />
      <ScrollReveal />
    </>
  );
}
