import { expect, test } from "@playwright/test";
import { LOCALES, path } from "../src/i18n/index";

for (const lang of LOCALES) {
  test(`${lang} pricing shows the guide’s one-off and monthly rates in SEK`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 740 });
    await page.goto(path(lang, "pricing"));
    const cards = page.locator("main article");
    await expect(cards).toHaveCount(4);
    const amounts = await cards.locator("dd").allTextContents();
    expect(amounts.map((text) => Number(text.replace(/\D/g, "")))).toEqual([
      4800, 4000, 8800, 8000, 11500, 9800, 19500, 17000,
    ]);
    await expect(page.locator(`main a[href="${path(lang, "contact")}"]`)).toBeVisible();
    await expect(page.locator("main [data-film-play]")).toHaveCount(2);
    await expect(page.locator("main video")).toHaveCount(0);
    await page.evaluate(() => document.fonts.ready);
    const clipped = await cards
      .locator("dt,dd")
      .evaluateAll((nodes) =>
        nodes.filter((node) => node.scrollWidth > node.clientWidth + 1).map((node) => node.textContent),
      );
    expect(clipped).toEqual([]);
  });
}

for (const lang of LOCALES) {
  test(`${lang} each offer preselects the exact enquiry, including after a language switch`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: 360, height: 800 });
    const other = lang === "en" ? "sv" : "en";
    for (const id of ["photo-4h", "photo-8h", "film-photo-4h", "film-photo-8h", "social-media"]) {
      await page.goto(path(lang, "pricing"));
      await page.locator(`main a[href="${path(lang, "contact")}?service=${id}#enquiry"]`).click();
      const selected = page.locator('input[name="tjanst"]:checked');
      await expect(selected).toHaveValue(id);
      await expect(selected.locator("..")).toBeInViewport();
      expect(
        await page
          .locator("form[data-contact-form]")
          .evaluate((f) => new FormData(f as HTMLFormElement).get("tjanst")),
      ).toBe(id);
      await page.locator('button[popovertarget="site-menu"]:visible').click();
      await page.locator(`#site-menu a[hreflang="${other}"]`).click();
      await expect(selected).toHaveValue(id);
      await expect(selected.locator("..")).toBeInViewport();
      await page.locator('label:has([value="unsure"])').click();
      await expect(selected).toHaveValue("unsure");
      await expect(page.locator(`a[hreflang="${lang}"]`).first()).not.toHaveAttribute("href", /service=/);
    }
  });

  test(`${lang} example rates link to the matching package, separate from the client's deliverables`, async ({
    page,
  }) => {
    for (const [slug, id, amount] of [
      ["coil", "film-photo-4h", 11500],
      ["kiln", "photo-4h", 4800],
    ] as const) {
      await page.goto(`${path(lang, "work")}/${slug}`);
      const link = page.locator(`main a[href="${path(lang, "pricing")}#${id}"]`);
      await link.scrollIntoViewIfNeeded();
      expect((await link.locator("..").locator("strong").innerText()).replace(/\D/g, "")).toBe(
        String(amount),
      );
      await link.click();
      await expect(page.locator(`article#${id}:target`)).toBeInViewport();
    }
  });
}
