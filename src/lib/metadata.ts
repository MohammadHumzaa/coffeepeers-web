import type { Metadata } from "next";
import { site } from "@/content/site";
import { siteUrl } from "@/lib/site-url";

/** Absolute URL on the live domain. The home page keeps its slash: https://coffeepeers.com/ */
export const absoluteUrl = (path: string) => `${siteUrl}${path === "/" ? "/" : path}`;

/** Open Graph fields every page shares; pages add their own title, description and url. */
export const baseOpenGraph = {
  type: "website",
  siteName: site.name,
  locale: site.locale,
} as const;

/**
 * Canonical link and og:url for one page, from the same absolute URL, so they always match
 * each other and the sitemap. (Next merges metadata shallowly, so a page must set openGraph
 * in full; otherwise it inherits the home page's og:url.)
 */
export function pageMetadata({ path, title, description }: { path: string; title: string; description: string }): Metadata {
  const url = absoluteUrl(path);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { ...baseOpenGraph, title: `${title} | ${site.name}`, description, url },
    twitter: { card: "summary_large_image", title: `${title} | ${site.name}`, description },
  };
}
