import { ArrowDown, Smartphone } from "lucide-react";
import { Arc, DotGrid } from "@/components/decor";
import { Photo } from "@/components/photo";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { hero, howItWorks, photos } from "@/content/site";

export function Hero() {
  const [line1, ...rest] = hero.title.split(". ");
  const line2 = rest.join(". ");

  return (
    <section aria-labelledby="hero-title" className="on-dark relative overflow-hidden bg-logo-navy text-white">
      <DotGrid className="absolute right-[4%] top-10 hidden w-28 text-on-dark-muted/20 lg:block" />
      <Arc className="absolute -left-24 bottom-[-120px] hidden w-[340px] opacity-[0.12] lg:block" width={10} />

      <div className="container-page relative grid items-center gap-y-14 pb-24 pt-10 sm:pt-14 lg:grid-cols-[1.35fr_1fr] lg:gap-x-10 lg:pb-32 lg:pt-20 xl:gap-x-14">
        <div className="max-w-xl lg:max-w-none">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-white/12 bg-white/[0.04] py-1.5 pl-2.5 pr-4 text-sm font-medium text-on-dark-muted">
            <span aria-hidden className="size-2 rounded-full bg-orange" />
            {hero.eyebrow}
          </p>

          <h1 id="hero-title" className="mt-6 text-display font-bold">
            <span className="block">{line1}.</span>
            <span className="block text-orange">{line2}</span>
          </h1>

          <p className="mt-6 max-w-md text-lead text-on-dark-muted">{hero.lead}</p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center">
            <GetAppButton source="hero" className="btn btn-primary btn-lg">
              {hero.primaryCta}
            </GetAppButton>
            <a href={`#${howItWorks.id}`} className="btn btn-lg btn-ghost-dark">
              {hero.secondaryCta}
              <ArrowDown aria-hidden className="size-[18px]" />
            </a>
          </div>

          <p className="mt-6 flex items-center gap-2 text-sm text-on-dark-muted lg:hidden">
            <Smartphone aria-hidden className="size-4 text-orange" />
            {hero.availability}
          </p>
        </div>

        {/* Visual: branded photo with a "coming soon" card */}
        <div className="relative mx-auto w-full max-w-[560px] lg:mx-0 lg:max-w-none lg:pl-6">
          <Arc className="absolute -right-10 -top-12 w-40 sm:w-52" width={12} />
          <span aria-hidden className="absolute -left-2 top-[18%] z-10 hidden size-5 rounded-full bg-orange sm:block lg:-left-1" />

          <Photo
            name={photos.hero.name}
            alt={photos.hero.alt}
            position={photos.hero.position}
            sizes="(min-width: 1280px) 540px, (min-width: 1024px) 45vw, (min-width: 600px) 560px, calc(100vw - 40px)"
            eager
            variant="hero"
            className="aspect-[4/3] w-full rounded-[28px] sm:rounded-[32px] lg:aspect-[5/6] xl:aspect-[6/7]"
          />

          <div className="absolute -bottom-6 left-4 hidden items-center gap-3.5 rounded-2xl bg-surface py-3.5 pl-3.5 pr-6 text-navy shadow-[0_24px_48px_-24px_rgb(0_0_0/0.6)] lg:-left-4 lg:flex xl:-left-10">
            <span className="grid size-12 place-items-center rounded-xl bg-logo-navy text-orange">
              <Smartphone aria-hidden className="size-6" strokeWidth={1.75} />
            </span>
            <span className="flex flex-col">
              <span className="text-[1.0625rem] font-bold">{hero.badge.title}</span>
              <span className="text-sm font-medium text-muted">{hero.badge.text}</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
