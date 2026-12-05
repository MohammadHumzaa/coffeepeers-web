import { Smartphone } from "lucide-react";
import { Arc } from "@/components/decor";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { comingSoon } from "@/content/site";
import { revealStyle } from "@/lib/reveal";
import { SectionHeading } from "./section-heading";

export function ComingSoon() {
  return (
    <section id={comingSoon.id} aria-labelledby="coming-soon-title" className="section relative overflow-x-clip">
      <Arc className="absolute -left-16 top-24 hidden w-48 opacity-20 lg:block" width={12} />
      <Arc className="absolute -right-12 bottom-16 hidden w-40 rotate-180 opacity-20 lg:block" width={12} />

      <div className="container-page">
        <SectionHeading id="coming-soon-title" title={comingSoon.title} lead={comingSoon.lead} align="center" />

        <ul className="mx-auto mt-12 grid max-w-2xl gap-4 sm:grid-cols-2 lg:mt-14">
          {comingSoon.platforms.map((platform, i) => (
            <li
              key={platform.name}
              data-reveal
              style={revealStyle(i)}
              className="card flex items-center gap-4 p-5 sm:p-6"
            >
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-logo-navy text-orange">
                <Smartphone aria-hidden className="size-7" strokeWidth={1.75} />
              </span>
              <span className="flex flex-col items-start gap-1.5">
                <span className="text-h3 font-semibold">{platform.name}</span>
                <span className="rounded-full bg-orange-tint px-3 py-0.5 text-sm font-semibold text-orange-ink">
                  {platform.status}
                </span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-10 text-center" data-reveal>
          <GetAppButton source="coming-soon" className="btn btn-primary btn-lg w-full sm:w-auto">
            {comingSoon.cta}
          </GetAppButton>
        </div>
      </div>
    </section>
  );
}
