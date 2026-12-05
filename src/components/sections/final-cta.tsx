import { LogoTile } from "@/components/brand";
import { Arc, DotGrid } from "@/components/decor";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { finalCta } from "@/content/site";

export function FinalCta() {
  return (
    <section aria-labelledby="final-cta-title" className="pb-16 pt-4 sm:pb-20 lg:pb-24">
      <div className="container-page">
        <div
          data-reveal
          className="on-dark relative overflow-hidden rounded-[28px] bg-logo-navy px-6 py-14 text-center text-white sm:rounded-[36px] sm:px-12 sm:py-20"
        >
          <Arc className="absolute -bottom-16 -left-10 w-48 opacity-90 sm:w-64" width={12} />
          <Arc className="absolute -right-12 -top-24 w-56 rotate-180 opacity-25 sm:w-72" width={10} />
          <DotGrid className="absolute right-8 top-8 hidden w-20 text-on-dark-muted/20 sm:block" />

          <div className="relative">
            {/* On logoNavy the mark's own background blends in. */}
            <LogoTile size={72} className="mx-auto" />
            <h2 id="final-cta-title" className="mx-auto mt-6 max-w-xl text-h2 font-bold">
              {finalCta.title}
            </h2>
            <p className="mx-auto mt-4 max-w-md text-lead text-on-dark-muted">{finalCta.lead}</p>
            <GetAppButton source="final-cta" className="btn btn-primary btn-lg mt-9 w-full sm:w-auto">
              {finalCta.cta}
            </GetAppButton>
          </div>
        </div>
      </div>
    </section>
  );
}
