import { Icon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { howItWorks, photos, tables } from "@/content/site";
import { revealStyle } from "@/lib/reveal";
import { SectionHeading } from "./section-heading";

export function HowItWorks() {
  const [big, ...small] = photos.tables;
  return (
    <section id={howItWorks.id} aria-labelledby="how-title" className="section">
      <div className="container-page">
        <SectionHeading id="how-title" title={howItWorks.title} lead={howItWorks.lead} />

        <ol className="mt-12 grid gap-4 md:grid-cols-3 md:gap-5 lg:mt-16">
          {howItWorks.steps.map((step, i) => (
            <li
              key={step.title}
              data-reveal
              style={revealStyle(i)}
              className="card relative flex flex-col p-6 sm:p-7"
            >
              <div className="flex items-center justify-between">
                <span className="icon-chip">
                  <Icon name={step.icon} />
                </span>
                <span aria-hidden className="text-[2.5rem] font-bold leading-none tracking-tight text-outline">
                  {String(i + 1).padStart(2, "0")}
                </span>
              </div>
              <h3 className="mt-6 text-h3 font-semibold">
                <span className="sr-only">{howItWorks.stepLabel(i + 1)}</span>
                {step.title}
              </h3>
              <p className="mt-2 text-muted">{step.text}</p>
            </li>
          ))}
        </ol>

        {/* Real tables: a small photo mosaic */}
        <div className="mt-16 grid gap-4 sm:grid-cols-2 lg:mt-24 lg:grid-cols-[1.6fr_1fr] lg:gap-5">
          <figure className="relative sm:col-span-2 lg:col-span-1 lg:row-span-2" data-reveal>
            <Photo
              name={big.name}
              alt={big.alt}
              position={big.position}
              sizes="(min-width: 1280px) 700px, (min-width: 1024px) 58vw, calc(100vw - 40px)"
              className="aspect-[4/3] w-full lg:aspect-auto lg:h-full lg:min-h-[480px]"
            />
            <figcaption className="absolute inset-x-0 bottom-0 z-10 rounded-b-[24px] bg-gradient-to-t from-logo-navy/90 via-logo-navy/55 to-transparent p-6 pt-20 text-white sm:p-8 sm:pt-24">
              <p className="text-xl font-semibold tracking-tight sm:text-2xl">{tables.title}</p>
              <p className="mt-1.5 max-w-md text-[0.9375rem] text-white/90 sm:text-base">{tables.lead}</p>
            </figcaption>
          </figure>
          {small.map((photo, i) => (
            <div key={photo.name} data-reveal style={revealStyle(i + 1)}>
              <Photo
                name={photo.name}
                alt={photo.alt}
                position={photo.position}
                sizes="(min-width: 1280px) 440px, (min-width: 1024px) 36vw, (min-width: 640px) 50vw, calc(100vw - 40px)"
                className="aspect-[4/3] w-full lg:aspect-[16/11]"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
