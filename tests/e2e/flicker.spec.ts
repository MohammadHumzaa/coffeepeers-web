import { expect, test, type Page } from "@playwright/test";

/**
 * Guards against the flicker sources fixed in the header, scroll reveal and images.
 * Records a video of a load + slow scroll per width into .playwright-shots/videos/.
 */
test.skip(({ isMobile }) => isMobile, "Viewports are set per test; run once");

const VIEWPORTS = [
  { name: "1440", width: 1440, height: 900 },
  { name: "390", width: 390, height: 844 },
];

/** Installed before any page script: records header state flips and layout shifts. */
function instrument() {
  const w = window as unknown as { __flips: string[]; __cls: number };
  w.__flips = [];
  w.__cls = 0;
  new PerformanceObserver((list) => {
    for (const e of list.getEntries() as unknown as { value: number; hadRecentInput: boolean }[]) {
      if (!e.hadRecentInput) w.__cls += e.value;
    }
  }).observe({ type: "layout-shift", buffered: true });
  const watch = () => {
    const header = document.querySelector(".site-header");
    if (!header) return requestAnimationFrame(watch);
    new MutationObserver(() => w.__flips.push(header.hasAttribute("data-compact") ? "compact" : "expanded")).observe(header, {
      attributes: true,
      attributeFilter: ["data-compact"],
    });
  };
  document.addEventListener("DOMContentLoaded", watch);
}

async function slowScroll(page: Page, to: number, step: number, pause: number) {
  const from = await page.evaluate(() => window.scrollY);
  const dir = Math.sign(to - from);
  for (let y = from; dir > 0 ? y < to : y > to; y += dir * step) {
    await page.mouse.wheel(0, dir * step);
    await page.waitForTimeout(pause);
  }
}

for (const vp of VIEWPORTS) {
  test(`no flicker on load and slow scroll at ${vp.name}px`, async ({ browser }, testInfo) => {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      recordVideo: { dir: testInfo.outputPath("video"), size: { width: vp.width / 2, height: vp.height / 2 } },
    });
    const page = await context.newPage();
    const problems: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error" || msg.type() === "warning") problems.push(`${msg.type()}: ${msg.text()}`);
    });
    page.on("pageerror", (err) => problems.push(`pageerror: ${err.message}`));
    await page.addInitScript(instrument);

    await page.goto("/", { waitUntil: "networkidle" });
    await page.waitForTimeout(500);

    // Anything on screen at load must be visible and never marked for reveal.
    const hiddenOnScreen = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-reveal]")]
        .filter((el) => el.getBoundingClientRect().top <= window.innerHeight)
        .filter((el) => el.classList.contains("reveal-pending") || getComputedStyle(el).opacity !== "1")
        .map((el) => el.outerHTML.slice(0, 80)),
    );
    expect(hiddenOnScreen).toEqual([]);

    // Remember the hero <img> node to prove it is never replaced.
    await page.evaluate(() => {
      (window as unknown as { __hero: Element | null }).__hero = document.querySelector("#hero-title")
        ?.closest("section")
        ?.querySelector("img") ?? null;
    });
    const headerHeight = () => page.evaluate(() => document.querySelector(".site-header")!.getBoundingClientRect().height);
    expect(await headerHeight()).toBe(72);

    // 1) Creep 1px at a time past both thresholds, down then back up.
    await slowScroll(page, 60, 1, 8);
    expect(await headerHeight()).toBe(72);
    await slowScroll(page, 0, 1, 8);
    await page.waitForTimeout(100);
    const flips = await page.evaluate(() => (window as unknown as { __flips: string[] }).__flips);
    expect(flips).toEqual(["compact", "expanded"]);

    // 2) Slow scroll through the whole page and back to the top.
    const total = await page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);
    await slowScroll(page, total, 120, 60);
    await page.waitForTimeout(800);
    expect(await headerHeight()).toBe(72);

    const state = await page.evaluate(() => {
      const w = window as unknown as { __hero: Element | null; __cls: number };
      const heroNow = document.querySelector("#hero-title")?.closest("section")?.querySelector("img") ?? null;
      return {
        sameHero: !!w.__hero && w.__hero === heroNow && heroNow.isConnected,
        cls: w.__cls,
        stillHidden: document.querySelectorAll(".reveal-pending").length,
      };
    });
    expect(state.sameHero).toBe(true);
    expect(state.cls).toBeLessThan(0.01);
    expect(state.stillHidden).toBe(0);

    await slowScroll(page, 0, 240, 40);
    expect(problems).toEqual([]);

    const video = page.video();
    await context.close();
    await video?.saveAs(`.playwright-shots/videos/scroll-${vp.name}.webm`);
  });
}
