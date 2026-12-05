#!/usr/bin/env node
/**
 * Full-page screenshots at every review breakpoint, for checking layout by eye.
 * Usage: node scripts/shots.mjs [baseURL] [path]   (default http://localhost:3000 /)
 * Output: .playwright-shots/<path>-<width>.png (gitignored)
 */
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";

const base = process.argv[2] ?? "http://localhost:3000";
const path = process.argv[3] ?? "/";
const widths = [360, 390, 768, 1024, 1280, 1440, 1920];
const out = new URL("../.playwright-shots/", import.meta.url).pathname;
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const slug = path === "/" ? "home" : path.replace(/\W+/g, "-").replace(/^-|-$/g, "");
for (const width of widths) {
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  await page.goto(base + path, { waitUntil: "networkidle" });
  // Load lazy images before the full-page capture.
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo(0, y);
      await new Promise((r) => setTimeout(r, 40));
    }
    window.scrollTo(0, 0);
  });
  await page.waitForLoadState("networkidle");
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  await page.screenshot({ path: `${out}${slug}-${width}.png`, fullPage: true });
  console.log(`${slug} @${width}: horizontal overflow ${overflow}px`);
  await page.close();
}
await browser.close();
