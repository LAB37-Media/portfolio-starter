// Run from the project root after pnpm build. Set CHROME_PATH when auto-detection fails.
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { shipped } from "../src/data/routes.ts";

const dir = ".lighthouseci";
mkdirSync(dir, { recursive: true });
const quick = process.argv.includes("--quick");
const pages = quick ? ["/", "/en/work", "/en/pricing", "/en/contact"] : shipped.map(({ path }) => path);
const config = {
  ci: {
    collect: {
      url: pages.map((path) => `http://localhost:4394${path}`),
      numberOfRuns: quick ? 1 : 3,
      startServerCommand:
        "exec ./node_modules/.bin/wrangler dev --config dist/server/wrangler.json --port 4394",
      startServerReadyPattern: "Ready",
    },
    assert: {
      aggregationMethod: "median-run",
      assertions: {
        "categories:performance": ["error", { minScore: 0.95 }],
        "categories:accessibility": ["error", { minScore: 0.95 }],
        "categories:best-practices": ["error", { minScore: 0.95 }],
        "cumulative-layout-shift": ["error", { maxNumericValue: 0.1 }],
        "largest-contentful-paint": ["error", { maxNumericValue: 2500 }],
        "image-alt": "error",
        "document-title": "error",
        "http-status-code": "error",
      },
    },
    upload: { target: "filesystem", outputDir: dir },
  },
};
writeFileSync(`${dir}/config.json`, JSON.stringify(config));
const run = spawnSync("lhci", ["autorun", `--config=${dir}/config.json`], { stdio: "inherit" });
process.exitCode = run.status ?? 1;
