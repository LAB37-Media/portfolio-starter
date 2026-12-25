import cloudflare from "@astrojs/cloudflare";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField, fontProviders } from "astro/config";
import { DEMO_ORIGIN, SITE } from "./src/data/site.ts";

export default defineConfig({
  // Canonicals, the sitemap, hreflang and share images all use one origin.
  site: process.env.PORTFOLIO_DEMO === "1" ? DEMO_ORIGIN : SITE,
  trailingSlash: "never",
  build: { format: "file", inlineStylesheets: "always" },
  devToolbar: { enabled: false },
  // Images are optimised once at build (AVIF and WebP); the Worker never touches one.
  adapter: cloudflare({ imageService: "compile" }),
  // No sessions: the form is stateless (Actions + rate limit), so no KV namespace to provision.
  session: false,
  i18n: {
    locales: ["sv", "en"],
    defaultLocale: "sv",
    routing: { prefixDefaultLocale: false },
  },
  env: {
    schema: {
      PUBLIC_TURNSTILE_SITE_KEY: envField.string({
        context: "client",
        access: "public",
        default: "",
      }),
    },
  },
  fonts: [
    {
      provider: fontProviders.local(),
      name: "Tomorrow",
      cssVariable: "--font-tomorrow",
      fallbacks: ["Arial", "sans-serif"],
      options: {
        variants: [{ src: ["./src/assets/fonts/tomorrow.woff2"], weight: 800, style: "italic" }],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Instrument Sans",
      cssVariable: "--font-instrument",
      // The metric-matched fallback is ours (global.css): Astro's generated one only tries
      // local("Arial"), which Linux and Android lack, so headings re-wrapped when the font swapped in.
      fallbacks: ["Instrument Sans Fallback", "sans-serif"],
      optimizedFallbacks: false,
      options: {
        variants: [{ src: ["./src/assets/fonts/instrument-sans.woff2"], weight: "400 700", style: "normal" }],
      },
    },
  ],
  vite: { plugins: [tailwindcss()] },
});
