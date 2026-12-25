# Set up your portfolio

| Change | Edit |
| --- | --- |
| Public HTTPS origin, studio name, contact details and scrolling credits | [site.ts](../src/data/site.ts) |
| Copy, metadata, alt text and package descriptions | [English](../src/i18n/en.json) and [Swedish](../src/i18n/sv.json) |
| Localised routes and project slugs | [i18n/index.ts](../src/i18n/index.ts) |
| Film durations, project order and client names | [cases.ts](../src/data/cases.ts) |
| One-off and recurring rates in SEK | [pricing.ts](../src/data/pricing.ts) and the example amounts in [pricing.spec.ts](../tests/pricing.spec.ts) |
| Colours, spacing and type | [global.css](../src/styles/global.css), [base.css](../src/styles/base.css) and [astro.config.ts](../astro.config.ts) |
| Identity and social preview | [mark.svg](../src/assets/mark.svg), [icon.svg](../public/icon.svg) and [cover.jpg](../public/cover.jpg) |

## Replace a project

For a first project, replace `src/assets/work/coil0.jpg` with a landscape cover and `coil1.jpg` through `coil4.jpg` with its detail shots. The four remaining images, `coil5.jpg` through `coil8.jpg`, appear in the archive. The homepage also uses `coil5.jpg` for its portrait crop. Update `cases.coil` and the matching `photos` entries in both dictionaries.

Use H.264 MP4s in [public/video](../public/video). Each motion project has a full clip and a smaller muted preview, for example `coil.mp4` and `coil-loop.mp4`. The homepage plays `reel.mp4` on larger screens when the visitor allows motion and data saving is off. Keep the first frame close to the cover image.

## Static demo

Run `pnpm demo:check` to build and test the [Phase Studio demo](https://portfolio.lab37.io/en). This builds the pages with the demo URLs, hides the sample email address, disables email delivery and asks search engines to skip the site.

The demo build excludes the private API client and uses the Phase social card. The [feedback walkthrough](https://portfolio.lab37.io/en/work/tide?review=1) stores notes in session storage. Clear the notes from the Comments dialog. The [demo configuration](../demo/wrangler.jsonc) serves static files without a server entry point or database. Run `pnpm check` again before previewing your own site. The regular deployment below includes the private review service.

## Publish on Cloudflare Workers

1. Set `SITE` to your HTTPS origin and change the demo inbox in [site.ts](../src/data/site.ts). Pick a unique Worker name in [wrangler.jsonc](../wrangler.jsonc).
2. Run `pnpm exec wrangler login` and `pnpm exec wrangler d1 create phase-feedback`. Use the database name and ID returned by Wrangler in the existing `FEEDBACK` binding. Replace the all-zero placeholder. Each independent site should use its own database.
3. Run `pnpm exec wrangler d1 migrations apply FEEDBACK --remote` and `pnpm run deploy`. The deploy script runs lint, type checks, tests and a build before uploading. Configure your custom domain on the Worker if you use one.

The included GitHub workflow runs checks only. Keep credentials in Worker secrets or a secret manager. Never commit invitation codes, deployment credentials or copies of a live feedback database.

## Private review

Leave `REVIEW_KEY` unset to keep sign-in disabled. To invite a reviewer, generate 32 random bytes as 64 lowercase hexadecimal characters in your password manager. Run `pnpm exec wrangler secret put REVIEW_KEY` and enter the code at the prompt.

Give the reviewer the `/edit` address and share the code privately. They can choose **Comment**, pick an element and save a note. **Comments** lets everyone with the code see, resolve and reopen notes across both languages. Comments stay in D1 and do not change the public pages. The enquiry form is disabled in this view.

This is one shared review space. Use separate deployments for unrelated clients. The sign-in cookie lasts 14 days. The code remains valid until you replace or remove it, which also invalidates existing sessions. Resolving a comment keeps it in the database.

For a local test, `pnpm db:local` applies the migrations. Use `pnpm preview` with a disposable local `REVIEW_KEY` binding, or run the browser tests below to exercise the full flow automatically with isolated data.

## Email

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
