import { defineConfig } from "@playwright/test";

const baseURL = "http://localhost:4393";
export default defineConfig({
  use: { baseURL },
  webServer: {
    command: "pnpm exec wrangler dev --config demo/wrangler.jsonc --port 4393 --log-level warn",
    cwd: process.cwd(),
    url: baseURL,
  },
});
