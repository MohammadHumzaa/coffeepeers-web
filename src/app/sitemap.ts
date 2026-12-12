import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

/** Fixed date: `new Date()` would break prerendering under cacheComponents. Bump when pages change. */
const lastModified = "2026-10-12";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${siteUrl}/`, lastModified, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/privacy`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/terms`, lastModified, changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/child-safety`, lastModified: "2026-12-07", changeFrequency: "yearly", priority: 0.3 },
    { url: `${siteUrl}/delete-account`, lastModified: "2026-12-12", changeFrequency: "yearly", priority: 0.3 },
  ];
}
