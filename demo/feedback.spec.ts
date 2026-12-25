import { expect, test } from "@playwright/test";
import { REPOSITORY } from "../src/data/site";

test("the public build contains only the local review walkthrough", async ({ request }) => {
  for (const path of ["/edit", "/edit/api", "/review.js", "/_actions/contact"]) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
  for (const path of ["/en/contact", "/kontakt"]) {
    const html = await (await request.get(path)).text();
    expect(html).toContain("data-demo");
    expect(html).not.toContain("mailto:");
    expect(html).toContain('name="robots" content="noindex"');
  }
});

test("notes follow a visitor across pages, stay in one tab and can be cleared", async ({ page, context }) => {
  const unexpected: string[] = [];
  context.on("request", (r) => {
    if (r.method() !== "GET" || r.url().includes("/edit/")) unexpected.push(r.url());
  });
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/en/work/tide");
  const tools = page.locator("#phase-tools");
  await expect(tools.getByText("Star on GitHub")).toHaveAttribute("href", REPOSITORY);
  await page.locator("[data-film]").scrollIntoViewIfNeeded();
  await tools.getByText("Try feedback").click();
  await page.locator("#review-pick").click();
  await page.locator("[data-film]").click({ position: { x: 80, y: 60 } });
  await expect(page.locator("#review-preview")).toBeVisible();
  await page.locator("#review-note").fill("Hold this frame");
  await page.locator("#review-form button[type=submit]").click();
  await expect(page.locator("#review-count")).toHaveText("1");
  const fresh = await context.newPage();
  await fresh.goto("/en?review=1");
  await expect(fresh.locator("#review-count")).toHaveText("0");
  await fresh.close();
  await page.locator('header a[href="/en?review=1"]').click();
  await page.locator("#review-list").click();
  await page.locator("#review-all").click();
  await page.getByText("Show on page").click();
  await expect(page.locator("#review-tip")).toHaveText("Hold this frame");
  await expect(page).toHaveURL(/tide\?review=1$/);
  await page.locator("#review-list").click();
  await page.getByRole("button", { name: "Resolve", exact: true }).click();
  await expect(page.locator("#review-count")).toHaveText("0");
  await page.locator("#review-done summary").click();
  await page.getByText("Reopen").click();
  await expect(page.locator("#review-count")).toHaveText("1");
  await page.locator("#review-logout").click();
  await expect(tools).toBeVisible();
  await tools.getByText("Try feedback").click();
  await expect(page.locator("#review-count")).toHaveText("0");
  expect(unexpected).toEqual([]);
});
