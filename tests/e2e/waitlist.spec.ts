import { expect, test, type Page } from "@playwright/test";

const dialog = (page: Page) => page.getByRole("dialog", { name: "Get early access" });

async function openFrom(page: Page, source: string) {
  const trigger = page.locator(`[data-cta="${source}"]`);
  await trigger.scrollIntoViewIfNeeded();
  await trigger.click();
  await expect(dialog(page)).toBeVisible();
  return trigger;
}

test.beforeEach(async ({ page }) => {
  await page.goto("/");
});

test.describe("Get the app dialog", () => {
  test("opens from every CTA, focuses Name, and returns focus on Escape", async ({ page, isMobile }) => {
    const sources = ["header", "hero", "coming-soon", "hosts", "pricing", "final-cta"];
    expect(await page.locator("[data-cta]:visible").count()).toBeGreaterThanOrEqual(sources.length);

    for (const source of sources) {
      const trigger = await openFrom(page, source);
      await expect(page.getByLabel("Name")).toBeFocused();
      await page.keyboard.press("Escape");
      await expect(dialog(page)).toBeHidden();
      if (!isMobile) await expect(trigger).toBeFocused();
    }
  });

  test("closes on overlay click", async ({ page }) => {
    await openFrom(page, "hero");
    await page.mouse.click(5, 5);
    await expect(dialog(page)).toBeHidden();
  });

  test("traps focus inside the dialog", async ({ page }) => {
    await openFrom(page, "hero");
    for (let i = 0; i < 8; i++) {
      await page.keyboard.press("Tab");
      const inside = await page.evaluate(() => !!document.activeElement?.closest('[role="dialog"]'));
      expect(inside).toBe(true);
    }
  });

  test("shows inline validation errors", async ({ page }) => {
    await openFrom(page, "hero");
    await page.getByRole("button", { name: "Join the list" }).click();

    const name = page.getByLabel("Name");
    const email = page.getByLabel("Email");
    await expect(page.getByText("Please enter at least 2 characters.")).toBeVisible();
    await expect(page.getByText("Please enter a valid email address.")).toBeVisible();
    await expect(name).toHaveAttribute("aria-invalid", "true");
    await expect(name).toBeFocused();

    await name.fill("Sana");
    await email.fill("sana@");
    await expect(page.getByText("Please enter at least 2 characters.")).toBeHidden();
    await expect(email).toHaveAttribute("aria-invalid", "true");

    await email.fill("sana@example.com");
    await expect(email).not.toHaveAttribute("aria-invalid", "true");
  });

  test("submits without country and city (sent as empty strings)", async ({ page }) => {
    await openFrom(page, "hero");
    await page.getByLabel("Name").fill("Sana Khan");
    await page.getByLabel("Email").fill("sana@example.com");
    const [req] = await Promise.all([
      page.waitForRequest("**/api/waitlist"),
      page.getByRole("button", { name: "Join the list" }).click(),
    ]);
    expect(req.postDataJSON()).toMatchObject({ country: "", city: "" });
    await expect(page.getByRole("dialog", { name: /You're on the list/ })).toBeVisible();
  });

  test("submits with country and city; city suggestions follow the country", async ({ page }) => {
    await openFrom(page, "hero");
    await page.getByLabel("Name").fill("Sana Khan");
    await page.getByLabel("Email").fill("sana@example.com");

    const country = page.getByLabel("Country");
    const city = page.getByLabel("City");
    // No "(optional)" text or asterisks anywhere in the form.
    await expect(page.getByRole("dialog")).not.toContainText("optional");
    await expect(page.getByRole("dialog")).not.toContainText("*");

    // Pakistan first, "Other" last.
    const options = await country.locator("option").allTextContents();
    expect(options).toEqual(["Select country", "Pakistan", "UAE", "Saudi Arabia", "United Kingdom", "Türkiye", "United States", "Canada", "Germany", "Other"]);

    await country.selectOption("Pakistan");
    const suggestions = async () =>
      city.evaluate((el: HTMLInputElement) => [...(el.list?.options ?? [])].map((o) => o.value));
    expect(await suggestions()).toContain("Karachi");
    await city.fill("Karachi");

    // Changing the country clears the city and swaps the suggestions.
    await country.selectOption("UAE");
    await expect(city).toHaveValue("");
    expect(await suggestions()).toContain("Dubai");
    await city.fill("Dubai Marina"); // free text is fine

    const [req] = await Promise.all([
      page.waitForRequest("**/api/waitlist"),
      page.getByRole("button", { name: "Join the list" }).click(),
    ]);
    expect(req.postDataJSON()).toMatchObject({ name: "Sana Khan", country: "UAE", city: "Dubai Marina" });
    await expect(page.getByRole("dialog", { name: /You're on the list/ })).toBeVisible();
  });

  test("tabs Name, Email, Country, City, then the button", async ({ page, isMobile }) => {
    test.skip(isMobile, "Keyboard focus order is checked on desktop");
    await openFrom(page, "hero");
    await expect(page.getByLabel("Name")).toBeFocused();
    for (const label of ["Email", "Country", "City"]) {
      await page.keyboard.press("Tab");
      await expect(page.getByLabel(label)).toBeFocused();
    }
    await page.keyboard.press("Tab");
    await expect(page.getByRole("button", { name: "Join the list" })).toBeFocused();
  });

  test("submits successfully with the source and closes", async ({ page }) => {
    const trigger = await openFrom(page, "pricing");
    await page.getByLabel("Name").fill("Sana Khan");
    await page.getByLabel("Email").fill("sana@example.com");

    const [req] = await Promise.all([
      page.waitForRequest("**/api/waitlist"),
      page.getByRole("button", { name: "Join the list" }).click(),
    ]);
    expect(req.postDataJSON()).toMatchObject({
      name: "Sana Khan",
      email: "sana@example.com",
      source: "pricing",
      page: "/",
      website: "",
    });

    await expect(page.getByRole("dialog", { name: /You're on the list/ })).toBeVisible();
    const close = page.getByRole("button", { name: "Close", exact: true });
    await expect(close).toBeFocused();
    await close.click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(trigger).toBeFocused();

    // Reopening starts with an empty form.
    await trigger.click();
    await expect(page.getByLabel("Name")).toHaveValue("");
  });

  test("shows an error with Retry, then succeeds", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/waitlist", (route) => {
      calls += 1;
      return calls === 1
        ? route.fulfill({ status: 500, json: { ok: false, error: "server" } })
        : route.fulfill({ status: 200, json: { ok: true } });
    });
    await openFrom(page, "hero");
    await page.getByLabel("Name").fill("Sana Khan");
    await page.getByLabel("Email").fill("sana@example.com");
    await page.getByRole("button", { name: "Join the list" }).click();

    await expect(page.getByRole("alert")).toContainText("Something went wrong");
    const retry = page.getByRole("button", { name: "Try again" });
    await expect(retry).toBeFocused();
    await retry.click();
    await expect(page.getByRole("dialog", { name: /You're on the list/ })).toBeVisible();
    expect(calls).toBe(2);
  });

  test("prevents double submits while loading", async ({ page }) => {
    let calls = 0;
    await page.route("**/api/waitlist", async (route) => {
      calls += 1;
      await new Promise((r) => setTimeout(r, 600));
      await route.fulfill({ status: 200, json: { ok: true } });
    });
    await openFrom(page, "hero");
    await page.getByLabel("Name").fill("Sana Khan");
    await page.getByLabel("Email").fill("sana@example.com");
    // The accessible name switches to "Joining" while loading, so find it by type.
    const submit = page.getByRole("dialog").locator('button[type="submit"]');
    await submit.click();
    await expect(submit).toHaveAttribute("aria-disabled", "true");
    await submit.click({ force: true });
    await page.getByLabel("Email").press("Enter");
    await expect(page.getByRole("dialog", { name: /You're on the list/ })).toBeVisible();
    expect(calls).toBe(1);
  });
});

test.describe("Get the app dialog on a phone", () => {
  test.skip(({ isMobile }) => !isMobile, "Phone sizes only");

  /** Open the sheet and wait until its slide-up animation has finished, so boxes are final. */
  async function openSettled(page: Page) {
    await page.locator('[data-cta="hero"]').click();
    await expect(dialog(page)).toBeVisible();
    await page.waitForFunction(() => document.getAnimations().every((a) => a.playState !== "running"));
  }

  // Roughly what's left of a 390 x 844 and a 360 x 780 phone when the keyboard is up.
  for (const [width, height] of [[390, 520], [360, 480]] as const) {
    test(`all four fields and the button fit with the keyboard open (${width} x ${height})`, async ({ page }) => {
      await page.setViewportSize({ width, height });
      await page.goto("/");
      await openSettled(page);
      for (const target of [page.getByLabel("Name"), page.getByLabel("Email"), page.getByLabel("Country"), page.getByLabel("City"), page.getByRole("button", { name: "Join the list" })]) {
        const box = await target.boundingBox();
        expect(box, "visible without scrolling").not.toBeNull();
        expect(box!.y).toBeGreaterThanOrEqual(0);
        expect(box!.y + box!.height).toBeLessThanOrEqual(height);
      }
    });
  }

  // Side by side from 390px; at 360px two columns can't fit "United Kingdom", so they stack.
  for (const [width, sideBySide] of [[360, false], [390, true]] as const) {
    test(`Country and City at ${width}px: ${sideBySide ? "side by side" : "stacked"}, longest country not clipped`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/");
      await openSettled(page);
      const country = page.getByLabel("Country");
      const city = page.getByLabel("City");
      const [a, b] = [(await country.boundingBox())!, (await city.boundingBox())!];
      if (sideBySide) {
        expect(Math.round(a.y)).toBe(Math.round(b.y));
        expect(a.x + a.width).toBeLessThan(b.x);
      } else {
        expect(b.y).toBeGreaterThanOrEqual(a.y + a.height);
      }

      const fits = await country.evaluate((el: HTMLSelectElement) => {
        const style = getComputedStyle(el);
        const ctx = document.createElement("canvas").getContext("2d")!;
        ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        const widest = Math.max(...[...el.options].map((o) => ctx.measureText(o.text).width));
        const room = el.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight);
        return { widest, room };
      });
      expect(fits.widest).toBeLessThanOrEqual(fits.room);
    });
  }
});
