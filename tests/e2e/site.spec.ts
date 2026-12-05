import { expect, test } from "@playwright/test";

test.describe("mobile menu", () => {
  test.skip(({ isMobile }) => !isMobile, "Mobile only");

  test("opens, navigates to an anchor and closes", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect(menu).toBeVisible();
    await expect(menu.getByRole("button", { name: "Get the app" })).toBeVisible();

    await menu.getByRole("link", { name: "Pricing" }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/#pricing$/);
  });

  test("closes on Escape and returns focus to the toggle", async ({ page }) => {
    await page.goto("/");
    const toggle = page.getByRole("button", { name: "Open menu" });
    await toggle.click();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("Get the app in the menu opens the waitlist", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Get the app" }).click();
    await expect(page.getByRole("dialog", { name: "Get early access" })).toBeVisible();
    await expect(page.getByLabel("Name")).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Open menu" })).toBeFocused();
  });
});

test.describe("page structure", () => {
  test("has one h1, landmarks and alt text on every image", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("header")).toHaveCount(1);
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator("footer")).toHaveCount(1);
    const missingAlt = await page.locator("img:not([alt])").count();
    expect(missingAlt).toBe(0);
  });

  test("table card uses the app's seat row: taken faces + seats left, one labelled row", async ({ page }) => {
    await page.goto("/");
    const row = page.getByRole("img", { name: "3 of 5 guest seats open, table of 6" });
    await row.scrollIntoViewIfNeeded();
    await expect(row).toBeVisible();
    // One line: no taller than a face.
    expect((await row.boundingBox())!.height).toBeLessThanOrEqual(36);
    await expect(row).toContainText("3 seats left · table of 6");
    // Taken seats only: two faces, no host face, no empty circles.
    await expect(row).not.toContainText("Host");
    expect(await row.locator("span.rounded-full.size-8, span.size-8").count()).toBe(2);
  });

  test("uses no em or en dashes in visible copy", async ({ page }) => {
    for (const path of ["/", "/privacy", "/terms"]) {
      await page.goto(path);
      const text = await page.locator("body").innerText();
      expect(text, path).not.toMatch(/[–—]/);
    }
  });

  test("legal pages link the contact email, no draft notice, no credits page", async ({ page }) => {
    await page.goto("/privacy");
    await expect(page.locator("main a[href^='mailto:']")).toHaveCount(4);
    await expect(page.getByText(/^Draft:/)).toHaveCount(0);
    await page.goto("/terms");
    await expect(page.getByText(/^Draft:/)).toHaveCount(0);
    await expect(page.locator("main a[href^='mailto:']")).toHaveCount(3);
    await expect(page.getByRole("link", { name: "Photo credits" })).toHaveCount(0);
    expect((await page.goto("/credits"))?.status()).toBe(404);
  });

  test("custom 404", async ({ page }) => {
    const res = await page.goto("/no-such-page");
    expect(res?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("This table is empty.");
    await page.getByRole("link", { name: "Back to home" }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("serves sitemap, robots and the OG image", async ({ request }) => {
    expect((await request.get("/sitemap.xml")).status()).toBe(200);
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap:");
    const og = await request.get("/opengraph-image");
    expect(og.status()).toBe(200);
    expect(og.headers()["content-type"]).toContain("image/png");
  });

  test("reveals content immediately with reduced motion", async ({ browser }) => {
    const context = await browser.newContext({ reducedMotion: "reduce" });
    const page = await context.newPage();
    await page.goto("/");
    const opacity = await page.locator("#pricing [data-reveal]").first().evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe("1");
    await context.close();
  });
});

test.describe("responsive", () => {
  test.skip(({ isMobile }) => isMobile, "Viewport widths are set per test; run once");
  for (const width of [360, 390, 768, 1024, 1280, 1440, 1920]) {
    test(`no horizontal scroll and 44px tap targets at ${width}px`, async ({ browser }) => {
      const context = await browser.newContext({ viewport: { width, height: 900 } });
      const page = await context.newPage();
      await page.goto("/");

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);

      const small = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("header a, header button, main a, main button, main summary, footer a")]
          .filter((el) => el.offsetParent !== null && !el.classList.contains("sr-only"))
          .map((el) => ({ el, r: el.getBoundingClientRect() }))
          .filter(({ r }) => r.height < 44 || r.width < 44)
          .map(({ el, r }) => `${el.tagName} "${el.textContent?.trim().slice(0, 30)}" ${Math.round(r.width)}x${Math.round(r.height)}`),
      );
      expect(small).toEqual([]);

      const bodySize = await page.evaluate(() => parseFloat(getComputedStyle(document.body).fontSize));
      expect(bodySize).toBeGreaterThanOrEqual(16);
      await context.close();
    });
  }
});
