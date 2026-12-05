import { site } from "@/content/site";

/**
 * Canonical origin for metadataBase, canonical links, Open Graph/Twitter URLs, sitemap.xml and
 * robots.txt. It comes only from `site.url` in src/content/site.ts. No environment variable can
 * override it, so a stale setting on a host can never put the wrong domain in the sitemap.
 */
export const siteUrl = site.url.replace(/\/+$/, "");
