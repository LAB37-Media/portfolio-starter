# Portfolio starter

[Use this template](https://github.com/LAB37-Media/portfolio-starter/generate) · [Check the build](https://github.com/LAB37-Media/portfolio-starter/actions/workflows/check.yml)

A Swedish and English portfolio for photographers and filmmakers. Visitors can play a film, browse stills, compare shoot prices and bring a selection into an enquiry. Invited reviewers can pin comments to a heading, image or whole page.

![Phase Studio homepage with an orange coil and the headline Form in motion](docs/preview.jpg)

The demo studio, commissions and rates are fictional. All 36 stills, two silent five-second films, their hover previews and a ten-second reel are included. You can try the public site locally without an account or API keys.

## Start locally

Use Node.js 24 and the pnpm version pinned in [package.json](package.json). From your copy of the repository, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address Astro prints. Start at `/` for Swedish or `/en` for English. On `/en/pricing`, choose a shoot and switch languages. The selection follows you. In demo mode the form validates your input locally and sends nothing.

Astro generates 22 public pages and optimises the images at build time. Cloudflare Workers handles the enquiry action and private review routes. To test the built site, run `pnpm check` and then `pnpm preview`.

## Make it yours

| Change | Edit |
| --- | --- |
| Public HTTPS origin, studio name, contact details and scrolling credits | [site.ts](src/data/site.ts) |
| Copy, metadata, alt text and package descriptions | [English](src/i18n/en.json) and [Swedish](src/i18n/sv.json) |
| Localised routes and project slugs | [i18n/index.ts](src/i18n/index.ts) |
| Film durations, project order and client names | [cases.ts](src/data/cases.ts) |
| One-off and recurring rates in SEK | [pricing.ts](src/data/pricing.ts) and the example amounts in [pricing.spec.ts](tests/pricing.spec.ts) |
| Colours, spacing and type | [global.css](src/styles/global.css), [base.css](src/styles/base.css) and [astro.config.ts](astro.config.ts) |
| Identity and social preview | [mark.svg](src/assets/mark.svg), [icon.svg](public/icon.svg) and [cover.jpg](public/cover.jpg) |

For a first project, replace `src/assets/work/coil0.jpg` with a landscape cover and `coil1.jpg` through `coil4.jpg` with its detail shots. The four remaining images, `coil5.jpg` through `coil8.jpg`, appear in the archive. The homepage also uses `coil5.jpg` for its portrait crop. Update `cases.coil` and the matching `photos` entries in both dictionaries.

Use H.264 MP4s in [public/video](public/video). Each motion project has a full clip and a smaller muted preview, for example `coil.mp4` and `coil-loop.mp4`. The homepage plays `reel.mp4` on larger screens when the visitor allows motion and data saving is off. Keep the first frame close to the cover image.

## Publish on Cloudflare Workers

1. Set `SITE` to your HTTPS origin and change the demo inbox in [site.ts](src/data/site.ts). Pick a unique Worker name in [wrangler.jsonc](wrangler.jsonc).
2. Run `pnpm exec wrangler login` and `pnpm exec wrangler d1 create phase-feedback`. Use the database name and ID returned by Wrangler in the existing `FEEDBACK` binding. Replace the all-zero placeholder. Each independent site should use its own database.
3. Run `pnpm exec wrangler d1 migrations apply FEEDBACK --remote` and `pnpm run deploy`. The deploy script runs lint, type checks, tests and a build before uploading. Configure your custom domain on the Worker if you use one.

The included GitHub workflow runs checks only. Keep credentials in Worker secrets or a secret manager. Never commit invitation codes, deployment credentials or copies of a live feedback database.

### Private review

Leave `REVIEW_KEY` unset to keep sign-in disabled. To invite a reviewer, generate 32 random bytes as 64 lowercase hexadecimal characters in your password manager. Run `pnpm exec wrangler secret put REVIEW_KEY` and enter the code at the prompt.

Give the reviewer the `/edit` address and share the code privately. They can choose **Comment**, pick an element and save a note. **Comments** lets everyone with the code see, resolve and reopen notes across both languages. Comments stay in D1 and do not change the public pages. The enquiry form is disabled in this view.

This is one shared review space. Use separate deployments for unrelated clients. The sign-in cookie lasts 14 days. The code remains valid until you replace or remove it, which also invalidates existing sessions. Resolving a comment keeps it in the database.

For a local test, `pnpm db:local` applies the migrations. Use `pnpm preview` with a disposable local `REVIEW_KEY` binding, or run the browser tests below to exercise the full flow automatically with isolated data.

### Email

Enquiries use Cloudflare Turnstile and Resend. Add the production hostname to your Turnstile widget and verify the sender domain in Resend. Set each runtime value using `pnpm exec wrangler secret put NAME`, replacing `NAME` with the appropriate name below.

| Name | Purpose |
| --- | --- |
| `RESEND_API_KEY` | Resend sending key |
| `RESEND_FROM_EMAIL` | Verified sender address |
| `TURNSTILE_SECRET_KEY` | Server-side widget verification for public enquiries |
| `REVIEW_NOTIFY_EMAIL` | Optional inbox for comment notifications, including the text of each note |

Set `PUBLIC_TURNSTILE_SITE_KEY` in your **build environment** and redeploy to enable the enquiry form. Only the public site key belongs in the client build. Without it the form stays in demo mode. Mail is restricted to the configured site origin. Notifications need the two Resend settings and the optional inbox, independently of Turnstile.

## Verify

```sh
pnpm check
pnpm exec playwright install chromium
pnpm e2e
```

Playwright starts a local Worker with a temporary review code and a separate local D1 database. It checks language links, pricing, demo submissions, media files, the mobile gallery and authenticated comments. No external mail credentials are needed.

With Chrome installed, run `pnpm lighthouse --quick` after building to check four representative pages. Run `pnpm lighthouse` for three passes over every public route. Reports stay in `.lighthouseci/`.

## License

The [MIT license](LICENSE) covers the starter and its original demo artwork, stills and films. The bundled fonts retain their SIL Open Font Licenses. Keep the notices for [Instrument Sans](public/instrument-sans-license.txt) and [Tomorrow](public/tomorrow-license.txt) when redistributing them.
