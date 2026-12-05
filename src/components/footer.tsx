import Link from "next/link";
import { LogoTile, Wordmark } from "@/components/brand";
import { footer, hero, nav, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="on-dark bg-logo-navy text-white">
      <div className="container-page py-14 sm:py-16">
        <div className="flex flex-col gap-10 md:flex-row md:items-start md:justify-between">
          <div className="max-w-xs">
            <Link href="/" className="-ml-1 inline-flex min-h-12 items-center gap-2.5 rounded-xl px-1">
              <LogoTile size={40} />
              <Wordmark className="text-xl" />
            </Link>
            <p className="mt-3 text-on-dark-muted">{footer.tagline}</p>
            <p className="mt-1 text-sm text-on-dark-muted">{hero.availability}</p>
          </div>

          <nav aria-label={footer.navLabel} className="grid grid-cols-2 gap-x-12 gap-y-1 sm:gap-x-16">
            <ul className="space-y-0.5">
              {nav.links.map((link) => (
                <li key={link.href}>
                  <a href={`/${link.href}`} className="inline-flex min-h-11 min-w-11 items-center text-on-dark-muted hover:text-white">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
            <ul className="space-y-0.5">
              {footer.legal.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="inline-flex min-h-11 min-w-11 items-center text-on-dark-muted hover:text-white">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-white/10 pt-6 text-sm text-on-dark-muted sm:flex-row sm:items-center sm:justify-between">
          <p>{site.copyright}</p>
        </div>
      </div>
    </footer>
  );
}
