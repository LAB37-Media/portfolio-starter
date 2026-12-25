import { expect, test } from "@playwright/test";

test("private links work on direct browser navigation without exposing review data", async ({ request }) => {
  for (const path of ["/edit", "/edit/film", "/edit/en/work"]) {
    const response = await request.get(path, { headers: { "Sec-Fetch-Mode": "navigate" } });
    expect(response.status()).toBe(200);
    expect(response.headers()["cache-control"]).toContain("no-store");
    expect(response.headers()["x-robots-tag"]).toContain("noindex");
    const html = await response.text();
    expect(html).toContain('id="review-login"');
    expect(html).toContain('<html lang="en">');
    expect(html).toContain("Private link or code");
    expect(html).toContain("Open page");
    expect(html).not.toContain('id="review-bar"');
    expect(html).not.toContain("data-cf-beacon");
  }
  expect((await request.get("/edit/video/hero.mp4")).status()).toBe(404);
  expect((await request.get("/edit/api")).status()).toBe(401);
  expect(await (await request.get("/")).text()).not.toContain("/review.js");
});

test("feedback requires a valid session and same-origin JSON", async ({ request, baseURL }) => {
  const headers = { origin: new URL(baseURL ?? "http://localhost:4322").origin };
  const data = { action: "comment", path: "/", target: -1, quote: "Hela sidan", note: "Privat" };
  const post = (values: object, origin = headers.origin) =>
    request.post("/edit/api", { headers: { origin }, data: values });
  expect((await post(data, "https://example.invalid")).status()).toBe(403);
  expect((await post({ action: "login", code: "0".repeat(64) })).status()).toBe(401);
  expect((await post({ ...data, path: "//example.invalid" })).status()).toBe(400);
  expect((await post({ ...data, note: " " })).status()).toBe(400);
  expect((await post(data)).status()).toBe(401);
  expect(
    (await request.get("/edit/api", { headers: { cookie: "phase-review=9999999999999.invalid" } })).status(),
  ).toBe(401);
});

test("a reviewer can save, resolve and reopen a note without sending an enquiry", async ({ page }, info) => {
  await page.goto("/edit/en");
  await page.locator("#review-code").fill(info.config.metadata.invite);
  await page.locator("#review-login button").click();
  await expect(page.locator("#review-pick")).toBeVisible();
  await page.goto("/edit/priser");
  await page.locator("#review-pick").click();
  await page.locator("h1").first().click();
  await page.locator("#review-note").fill("Check this heading");
  await page.locator("#review-form button[type=submit]").click();
  await expect(page.getByText("Comment saved.", { exact: true })).toBeVisible();
  await page.locator("#review-list").click();
  await expect(page.locator("#review-items")).toContainText("Check this heading");
  const resolve = page.getByRole("button", { name: "Resolve", exact: true });
  await resolve.click();
  await page.locator("#review-done summary").click();
  await page.getByRole("button", { name: "Reopen" }).click();
  await expect(resolve).toBeVisible();
  await page.keyboard.press("Escape");
  await page.locator("#photo-4h a").click();
  await expect(page.locator("[data-review-contact]")).toBeVisible();
  await expect(page.locator("[data-contact-form]")).toHaveCount(0);
  await page.locator("[data-submit]").click();
  await expect(page.getByText("The contact form is disabled in review mode.")).toBeVisible();
  await page.locator("#review-list").click();
  await page.locator("#review-logout").click();
  await expect(page.locator("#review-login")).toBeVisible();
  expect((await page.request.get("/edit/api")).status()).toBe(401);
});

test("review requests without a declared size are limited while streaming", async ({ baseURL }) => {
  if (!baseURL) throw new Error("Missing test server URL");
  const send = (data: string) =>
    fetch(new URL("/edit/api", baseURL), {
      method: "POST",
      headers: { "content-type": "application/json", origin: new URL(baseURL).origin },
      body: new ReadableStream({
        start(controller) {
          controller.enqueue(new TextEncoder().encode(data));
          controller.close();
        },
      }),
      duplex: "half",
    } as RequestInit);
  expect((await send(JSON.stringify({ action: "logout" }))).status).toBe(200);
  expect((await send(" ".repeat(16385))).status).toBe(413);
});
