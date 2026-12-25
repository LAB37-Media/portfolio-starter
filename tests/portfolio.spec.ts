import { expect, test } from "@playwright/test";
import { shipped } from "../src/data/routes";
import { SITE } from "../src/data/site";

test("every page is in the sitemap, with language links and its own canonical URL", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const { path, lang } of shipped) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    const canonical = new URL(path, SITE).href;
    expect(html).toContain(`<html lang="${lang}"`);
    expect(html).toContain(`rel="canonical" href="${canonical}"`);
    for (const locale of ["en", "sv"]) expect(html).toContain(`hreflang="${locale}"`);
    expect(xml).toContain(`<loc>${canonical}</loc>`);
  }
});
test("local demo validates the form without a network submission", async ({ page }) => {
  const submissions: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST") submissions.push(r.url());
  });
  await page.goto("/en/contact?service=photo-8h");
  test.skip(!(await page.locator("[data-demo]").count()), "Mail delivery is configured");
  await page.locator("[data-submit]").click();
  await expect(page.locator("#err-namn")).toBeVisible();
  await page.locator("input[name=namn]").fill("Demo Visitor");
  await page.locator("input[name=epost]").fill("visitor@example.invalid");
  await page.locator("textarea").fill("A question about the eight hour shoot.");
  await page.locator("[data-submit]").click();
  await expect(page.locator("[data-sent]")).toContainText("No email was sent");
  expect(submissions).toEqual([]);
});
test("gallery navigation works on a phone without autoplay", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en");
  await expect(page.locator("[data-hero-video] source, [data-hero-video][src]")).toHaveCount(0);
  await page.goto("/en/work#arkiv");
  await page.locator("[data-open-gallery]").click();
  const gallery = page.locator("dialog[open]");
  await expect(gallery).toBeVisible();
  await gallery.locator("[data-next]").click();
  await page.keyboard.press("Escape");
  await expect(gallery).toHaveCount(0);
});
test("all film links resolve to playable media files", async ({ page, request }) => {
  const seen = new Set<string>();
  for (const path of ["/en", "/en/pricing"]) {
    await page.goto(path);
    const links = await page
      .locator("video[data-src],a[data-film-play]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-src") ?? el.getAttribute("href")));
    for (const link of links) {
      if (!link || seen.has(link)) continue;
      seen.add(link);
      const res = await request.get(link);
      expect(res.ok(), link).toBe(true);
      expect(res.headers()["content-type"]).toContain("video/mp4");
      expect((await res.body()).subarray(4, 8).toString()).toBe("ftyp");
    }
  }
  expect(seen.size).toBeGreaterThanOrEqual(5);
});

test("the archive stays paused after scrolling away and respects reduced motion", async ({ page }) => {
  await page.goto("/en");
  const control = page.locator("[data-drift-toggle]");
  const position = () =>
    page
      .locator("[data-drift-track]")
      .first()
      .evaluate((el) => el.style.transform);
  // Motion starts when the photos enter the viewport, even if the button is already visible.
  const archive = page.locator("[data-drift]");
  const showArchive = async () => {
    await archive.scrollIntoViewIfNeeded();
    await expect(archive).toBeInViewport();
  };
  await showArchive();
  await expect.poll(position).toMatch(/translateY\(-/);
  await control.click();
  await expect(control).toHaveAccessibleName("Play archive");
  const before = await position();
  await page.locator("h1").scrollIntoViewIfNeeded();
  await expect(archive).not.toBeInViewport();
  await showArchive();
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))),
  );
  expect(await position()).toBe(before);
  await control.click();
  await expect.poll(position).not.toBe(before);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(control).toBeHidden();
});
