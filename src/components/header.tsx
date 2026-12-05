import Link from "next/link";
import { LogoTile, Wordmark } from "@/components/brand";
import { GetAppButton } from "@/components/waitlist/get-app-button";
import { nav } from "@/content/site";
import { HeaderShell } from "./header-shell";
import { MobileMenu } from "./mobile-menu";

/** Anchors work from every page: "/#pricing" scrolls on home and navigates from /privacy. */
export const anchorHref = (hash: string) => `/${hash}`;

export function Header() {
  return (
    <>
      <a
        href="#main"
        className="on-dark sr-only z-[60] rounded-xl bg-logo-navy px-4 py-3 font-semibold text-white focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        {nav.skipLink}
      </a>
      <HeaderShell>
        <div className="container-page flex h-full items-center justify-between gap-2 sm:gap-4">
          <Link href="/" className="-ml-1 flex min-h-12 items-center gap-2.5 rounded-xl px-1">
            <LogoTile size={36} className="header-logo" />
            <Wordmark className="text-base min-[400px]:text-[1.1875rem] sm:text-xl" />
          </Link>

          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {nav.links.map((link) => (
                <li key={link.href}>
                  <a
                    href={anchorHref(link.href)}
                    className="inline-flex min-h-12 items-center rounded-xl px-3.5 text-[0.9375rem] font-medium text-on-dark-muted hover:text-white"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="-mr-2 flex items-center gap-1.5 sm:gap-2 lg:mr-0">
            <GetAppButton source="header" className="btn btn-primary min-h-11 px-3 text-[0.9375rem] min-[400px]:px-4 sm:px-5">
              {nav.cta}
            </GetAppButton>
            <MobileMenu />
          </div>
        </div>
      </HeaderShell>
    </>
  );
}
