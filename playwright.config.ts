import { randomBytes } from "node:crypto";
import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4392";
// Isolate the browser tests from the developer's local comments and invite.
const run = randomBytes(10).toString("hex");
const state = `--persist-to .wrangler/e2e/${run}`;
const invite = randomBytes(32).toString("hex");
export default defineConfig({
  testDir: "tests",
  use: { baseURL },
  metadata: { invite },
  workers: 3,
  webServer: {
    command: `pnpm db:local ${state} && pnpm exec wrangler dev --config dist/server/wrangler.json --port 4392 ${state} --log-level warn --var REVIEW_KEY:${invite}`,
    url: baseURL,
    timeout: 120000,
  },
});
