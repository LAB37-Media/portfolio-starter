// SPDX-License-Identifier: GPL-3.0-only
// Capture the built portfolio with pnpm preview running on the default port.
import { readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const baseURL = process.argv[2] ?? "http://localhost:8787";
const browser = await chromium.launch();
const screens = new Map();

async function capture(page, name, path) {
  const response = await page.goto(path);
  if (!response?.ok()) throw Error(`Could not open ${path}`);
  if (name === "gallery") {
    await page.locator("#arkiv [data-enlarge]").nth(2).click();
    await page.locator("[data-gallery][open] img").waitFor();
  }
  await page.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(
      [...document.images]
        .filter((el) => {
          const box = el.getBoundingClientRect();
          return box.top < innerHeight && box.bottom > 0;
        })
        .map((img) => img.decode()),
    );
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
  const image = await page.screenshot({ animations: "disabled" });
  screens.set(name, image.toString("base64"));
}

const screen = (name) => `<img alt="" src="data:image/png;base64,${screens.get(name)}">`;
const css = readFileSync(new URL("./stage.css", import.meta.url), "utf8").replace(
  "grain.png",
  `data:image/png;base64,${readFileSync("public/grain.png").toString("base64")}`,
);

const phone = (name, x, y, k = 1, angle = 0) => `
  <div class="device" style="left:${x}px; top:${y}px; transform:rotate(${angle}deg) scale(${k})">
  <div class="glass">
  <div class="viewport">
  <div class="status">9:41
  <svg width="70" height="14" viewBox="0 0 70 14" fill="white">
    <path d="M1 12v-4h3v4zm4.5 0V6h3v6zm4.5 0V4h3v8zm4.5 0V2h3v10zM22 4q8-7 16 0l-2 2q-6-5-12 0zm3.3 3.2q4.7-4.1 9.4 0l-2 2q-2.7-2.4-5.4 0zm3 3.1q1.7-1.6 3.4 0L30 12.6z"/>
    <rect x="43" y="1.5" width="23" height="11" rx="3" stroke="#999" fill="none"/>
    <rect x="44.6" y="3" width="19.8" height="8" rx="1.8"/>
    <path d="M68 5q3 2 0 4z"/></svg>
  </div>${screen(name)}
  </div>
  </div>
  </div>`;

async function compose(file, width, height, theme, contents) {
  const page = await browser.newPage({ viewport: { width, height } });
  await page.setContent(`<style>${css}</style><div class="stage ${theme}">${contents}</div>`);
  await page.screenshot({ path: `docs/${file}.png` });
  await page.close();
}

try {
  const phonePage = await browser.newPage({
    baseURL,
    reducedMotion: "reduce",
    isMobile: true,
    hasTouch: true,
    viewport: { width: 390, height: 794 },
    deviceScaleFactor: 2,
  });
  await capture(phonePage, "home", "/en");
  await capture(phonePage, "price", "/en/pricing");
  await capture(phonePage, "gallery", "/en/work#arkiv");
  const desktop = await browser.newPage({
    baseURL,
    reducedMotion: "reduce",
    viewport: { width: 1400, height: 875 },
    deviceScaleFactor: 1.55,
  });
  await capture(desktop, "desktop", "/en");
  const display = `<div class="display"><div class="bar"><i></i>Phase Studio</div>${screen("desktop")}</div>`;
  await compose("portfolio", 1550, 888, "", display + phone("gallery", 1170, 115, 0.788, 3.8));
  const phones =
    phone("gallery", 81, 130, 0.955, -5) + phone("home", 573, 67) + phone("price", 1100, 96, 0.955, 5);
  await compose("phones", 1570, 1030, "", phones);
  await compose("phones-dark", 1570, 1030, "dark", phones);
} finally {
  await browser.close();
}
