import { Plus } from "lucide-react";
import { Photo } from "@/components/photo";
import { faq, photos } from "@/content/site";
import { revealStyle } from "@/lib/reveal";
import { SectionHeading } from "./section-heading";

/** Native <details> accordion: keyboard and screen reader support with zero JS. */
export function Faq() {
  return (
    <section id={faq.id} aria-labelledby="faq-title" className="section bg-surface">
      <div className="container-page grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
        <div>
          <SectionHeading id="faq-title" title={faq.title} />
          <Photo
            name={photos.faq.name}
            alt={photos.faq.alt}
            position={photos.faq.position}
            sizes="(min-width: 1280px) 420px, 34vw"
            className="mt-10 hidden aspect-[5/4] w-full max-w-[420px] lg:block"
          />
        </div>

        <div className="space-y-3">
          {faq.items.map((item, i) => (
            <details
              key={item.q}
              data-reveal
              style={revealStyle(i)}
              className="faq-item group rounded-[20px] border border-outline bg-cream open:bg-surface open:shadow-[0_16px_40px_-28px_rgb(19_31_47/0.4)]"
            >
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 rounded-[20px] px-6 py-4 text-[1.0625rem] font-semibold [&::-webkit-details-marker]:hidden">
                <h3>{item.q}</h3>
                <span
                  aria-hidden
                  className="grid size-9 shrink-0 place-items-center rounded-full bg-orange-tint text-orange-ink transition-transform duration-200 group-open:rotate-45"
                >
                  <Plus className="size-5" strokeWidth={2.25} />
                </span>
              </summary>
              <p className="px-6 pb-6 text-muted">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
