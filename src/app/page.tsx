import { RevealObserver } from "@/components/reveal-observer";
import { ComingSoon } from "@/components/sections/coming-soon";
import { Faq } from "@/components/sections/faq";
import { Features } from "@/components/sections/features";
import { FinalCta } from "@/components/sections/final-cta";
import { Hero } from "@/components/sections/hero";
import { Hosts } from "@/components/sections/hosts";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Pricing } from "@/components/sections/pricing";

export default function Home() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <Features />
      <ComingSoon />
      <Hosts />
      <Pricing />
      <Faq />
      <FinalCta />
      <RevealObserver />
    </>
  );
}
