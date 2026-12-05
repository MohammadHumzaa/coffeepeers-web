import { Check } from "lucide-react";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { pricing } from "@/content/site";
import { SectionHeading } from "./section-heading";

export function Pricing() {
  const { free, member } = pricing;
  return (
    <section id={pricing.id} aria-labelledby="pricing-title" className="section">
      <div className="container-page">
        <SectionHeading id="pricing-title" title={pricing.title} lead={pricing.lead} align="center" />

        <div
          data-reveal
          className="card mx-auto mt-12 grid max-w-4xl overflow-hidden shadow-[0_30px_60px_-40px_rgb(19_31_47/0.35)] md:grid-cols-2 lg:mt-16"
        >
          <div className="p-7 sm:p-10">
            <h3 className="text-h3 font-semibold">{free.name}</h3>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="text-5xl font-bold tracking-tight">{free.price}</span>
            </p>
            <ul className="mt-8 space-y-3.5">
              {free.items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-muted" strokeWidth={2.25} />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative border-t border-outline bg-orange-tint/45 p-7 sm:p-10 md:border-l md:border-t-0">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-h3 font-semibold">{member.name}</h3>
              <span className="rounded-full bg-orange-tint px-3 py-1 text-xs font-semibold text-orange-ink ring-1 ring-orange/30">
                {member.badge}
              </span>
            </div>
            <p className="mt-3 flex items-baseline gap-1">
              <span className="text-5xl font-bold tracking-tight">{member.price}</span>
              <span className="text-lg font-medium text-navy/80">{member.period}</span>
            </p>
            <ul className="mt-8 space-y-3.5">
              {member.items.map((item) => (
                <li key={item} className="flex items-start gap-3">
                  <Check aria-hidden className="mt-0.5 size-5 shrink-0 text-orange-ink" strokeWidth={2.5} />
                  {item}
                </li>
              ))}
            </ul>
            <GetAppButton source="pricing" className="btn btn-primary btn-lg mt-9 w-full">
              {pricing.cta}
            </GetAppButton>
          </div>
        </div>

        <p className="mt-6 text-center font-medium text-muted" data-reveal>
          {pricing.note}
        </p>
      </div>
    </section>
  );
}
