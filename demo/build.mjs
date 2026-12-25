import { execFileSync } from "node:child_process";
import { appendFileSync } from "node:fs";
import sharp from "sharp";

execFileSync("pnpm", ["check"], {
  stdio: "inherit",
  env: { ...process.env, PORTFOLIO_DEMO: "1" },
});
appendFileSync("dist/client/.assetsignore", "\nreview.js\n");
await sharp("docs/phase-social.png").jpeg({ quality: 92 }).toFile("dist/client/cover.jpg");
