import { describe, expect, it, vi } from "vitest";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { absoluteUrl, pageMetadata } from "@/lib/metadata";
import { siteUrl } from "@/lib/site-url";

const ORIGIN = "https://coffeepeers.com";

describe("site URL", () => {
  it("is the live domain, without a trailing slash", () => {
    expect(siteUrl).toBe(ORIGIN);
  });

  it("ignores NEXT_PUBLIC_SITE_URL, so a stale host setting can't change it", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://coffeepeers.app");
    vi.resetModules();
    const fresh = await import("@/lib/site-url");
    expect(fresh.siteUrl).toBe(ORIGIN);
    vi.unstubAllEnvs();
  });

  it("puts only coffeepeers.com URLs in the sitemap", () => {
    const urls = sitemap().map((entry) => entry.url);
    expect(urls).toEqual([`${ORIGIN}/`, `${ORIGIN}/privacy`, `${ORIGIN}/terms`, `${ORIGIN}/child-safety`, `${ORIGIN}/delete-account`]);
  });

  it("points robots.txt at the sitemap on coffeepeers.com, with no Host line", () => {
    const r = robots();
    expect(r.sitemap).toBe(`${ORIGIN}/sitemap.xml`);
    expect(r.host).toBeUndefined();
  });

  it("gives each page a canonical and og:url on coffeepeers.com that match", () => {
    expect(absoluteUrl("/")).toBe(`${ORIGIN}/`);
    const m = pageMetadata({ path: "/privacy", title: "Privacy policy", description: "x" });
    expect(m.alternates?.canonical).toBe(`${ORIGIN}/privacy`);
    expect((m.openGraph as { url?: string }).url).toBe(`${ORIGIN}/privacy`);
  });
});
