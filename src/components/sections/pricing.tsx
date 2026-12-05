import { Check } from "lucide-react";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { pricing } from "@/content/site";
import { SectionHeading } from "./section-heading";

export function Pricing() {
  return (
    <section id={pricing.id} aria-labelledby="pricing-title" className="section">
      <div className="container-page">
        <SectionHeading id="pricing-title" title={pricing.title} lead={pricing.lead} align="center" />

        <div
          data-reveal
          className="card mx-auto mt-12 grid max-w-5xl overflow-hidden shadow-[0_30px_60px_-40px_rgb(19_31_47/0.35)] md:grid-cols-3 lg:mt-16"
        >
          {pricing.plans.map((plan, i) => {
            const badge = "badge" in plan ? plan.badge : undefined;
            const highlighted = badge !== undefined;
            const divider =
              i === 0 ? "" : highlighted ? "border-t border-outline md:border-x md:border-t-0" : "border-t border-outline md:border-t-0";
            return (
              <div key={plan.name} className={`p-7 sm:p-10 ${highlighted ? `relative bg-orange-tint/45 ${divider}` : divider}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="text-h3 font-semibold">{plan.name}</h3>
                  {highlighted && (
                    <span className="rounded-full bg-orange-tint px-3 py-1 text-xs font-semibold text-orange-ink ring-1 ring-orange/30">
                      {badge}
                    </span>
                  )}
                </div>
                <p className="mt-3 flex items-baseline gap-1">
                  <span className="text-5xl font-bold tracking-tight">{plan.price}</span>
                  {plan.period !== "" && <span className="text-lg font-medium text-navy/80">{plan.period}</span>}
                </p>
                <ul className="mt-8 space-y-3.5">
                  {plan.items.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check
                        aria-hidden
                        className={`mt-0.5 size-5 shrink-0 ${highlighted ? "text-orange-ink" : "text-muted"}`}
                        strokeWidth={highlighted ? 2.5 : 2.25}
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                {highlighted && (
                  <GetAppButton source="pricing" className="btn btn-primary btn-lg mt-9 w-full">
                    {pricing.cta}
                  </GetAppButton>
                )}
              </div>
            );
          })}
        </div>

        <p className="mt-6 text-center font-medium text-muted" data-reveal>
          {pricing.note}
        </p>
      </div>
    </section>
  );
}
