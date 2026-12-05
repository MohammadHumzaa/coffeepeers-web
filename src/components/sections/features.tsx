import { Arc } from "@/components/decor";
import { Icon } from "@/components/icons";
import { Photo } from "@/components/photo";
import { SeatRow } from "@/components/seat-row";
import { membership } from "@/config/membership";
import { features, photos } from "@/content/site";
import { revealStyle } from "@/lib/reveal";
import { SectionHeading } from "./section-heading";

export function Features() {
  return (
    <section id={features.id} aria-labelledby="features-title" className="section bg-surface">
      <div className="container-page grid items-center gap-14 lg:grid-cols-[1.15fr_1fr] lg:gap-16 xl:gap-24">
        <div>
          <SectionHeading id="features-title" title={features.title} lead={features.lead} />
          <ul className="mt-12 grid gap-4 sm:grid-cols-2">
            {features.items.map((item, i) => (
              <li
                key={item.title}
                data-reveal
                style={revealStyle(i)}
                className="rounded-[20px] border border-outline bg-cream p-6"
              >
                <span className="icon-chip">
                  <Icon name={item.icon} />
                </span>
                <h3 className="mt-5 text-h3 font-semibold">{item.title}</h3>
                <p className="mt-1.5 text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none" data-reveal>
          <Arc className="absolute -right-6 -top-10 w-36 sm:-right-10 sm:w-44" width={12} />
          <Photo
            name={photos.features.name}
            alt={photos.features.alt}
            position={photos.features.position}
            sizes="(min-width: 1280px) 500px, (min-width: 1024px) 42vw, (min-width: 560px) 520px, calc(100vw - 40px)"
            className="aspect-[4/5] w-full"
          />
          <TableCard />
        </div>
      </div>
    </section>
  );
}

/** A small illustration of one table, with the app's seat row: taken faces + "3 seats left · table of 6". */
function TableCard() {
  const card = features.tableCard;
  const open = membership.maxGuests - card.takenInitials.length;
  return (
    <div className="absolute -bottom-6 left-4 z-10 rounded-2xl border border-outline bg-surface p-4 shadow-[0_20px_40px_-20px_rgb(19_31_47/0.35)] sm:-left-8 sm:bottom-10 sm:p-5">
      <p className="text-sm font-semibold text-navy">{card.title}</p>
      <div className="mt-3">
        <SeatRow taken={card.takenInitials} open={open} text={card.seats(open)} fullLabel={card.full} label={card.label(open)} />
      </div>
    </div>
  );
}
