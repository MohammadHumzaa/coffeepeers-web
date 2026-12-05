import { Check } from "lucide-react";
import { DotGrid } from "@/components/decor";
import { Photo } from "@/components/photo";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { hosts, photos } from "@/content/site";
import { revealStyle } from "@/lib/reveal";
import { SectionHeading } from "./section-heading";

export function Hosts() {
  return (
    <section aria-labelledby="hosts-title" className="section bg-surface">
      <div className="container-page grid items-center gap-12 lg:grid-cols-2 lg:gap-16 xl:gap-24">
        <div className="relative" data-reveal>
          <DotGrid className="absolute -bottom-8 -left-6 w-28 text-orange/45 sm:-left-8" />
          <Photo
            name={photos.hosts.name}
            alt={photos.hosts.alt}
            position={photos.hosts.position}
            sizes="(min-width: 1280px) 560px, (min-width: 1024px) 46vw, calc(100vw - 40px)"
            className="aspect-[5/4] w-full"
          />
          <span aria-hidden className="absolute -right-3 -top-3 size-10 rounded-full bg-orange sm:-right-5 sm:-top-5 sm:size-14" />
        </div>

        <div>
          <SectionHeading id="hosts-title" title={hosts.title} lead={hosts.lead} />
          <ul className="mt-8 space-y-3">
            {hosts.bullets.map((bullet, i) => (
              <li key={bullet} data-reveal style={revealStyle(i)} className="flex items-center gap-3 text-[1.0625rem] font-medium">
                <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-full bg-orange-tint text-orange-ink">
                  <Check className="size-[18px]" strokeWidth={2.5} />
                </span>
                {bullet}
              </li>
            ))}
          </ul>
          <div className="mt-10" data-reveal>
            <GetAppButton source="hosts" className="btn btn-primary btn-lg w-full sm:w-auto">
              {hosts.cta}
            </GetAppButton>
          </div>
        </div>
      </div>
    </section>
  );
}
