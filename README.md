# Phase

An Astro portfolio for photographers and filmmakers, built by [LAB37](https://lab37.io/) in Stockholm.

[**Live demo**](https://portfolio.lab37.io/en) · [På svenska](https://portfolio.lab37.io/) · [Try feedback](https://portfolio.lab37.io/en/work/tide?review=1) · [Use this template](https://github.com/LAB37-Media/phase/generate) · [Setup](docs/setup.md)

<a href="https://portfolio.lab37.io/en">
  <picture>
    <source media="(prefers-reduced-motion: reduce)" srcset="docs/portfolio.png">
    <img width="100%" src="docs/phase.webp" alt="Phase in 15 seconds. The reel, phone gallery, price of a shoot, feedback on a film and the Blender geometry behind the opening shot.">
  </picture>
</a>

## What would a shoot like that cost?

Open [*Tide*](https://portfolio.lab37.io/en/work/tide) and scroll past the film. The price there is an example of a similar shoot. Follow it to see what the four hours cover. Pick that package and switch to Swedish. The enquiry keeps your choice.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/phones-dark.png">
  <img src="docs/phones.png" alt="Three phone views showing the gallery, the portrait homepage and the four-hour photography package">
</picture>

## Which shot did you mean?

[Try leaving a note on a film](https://portfolio.lab37.io/en/work/tide?review=1). Choose **Comment**, tap the shot and write a note. Open **Comments** to jump back to it, resolve it or reopen it. The demo keeps notes in your tab and sends no email.

On your own site, [private review](docs/setup.md#private-review) lives at `/edit`. People with the invitation code share one inbox across both languages. Comments never change the published pages.

## Inside the orange loop

Coil is made of 144 rings. The [Blender script](art/studio.py) builds all four sets, places the lights and moves the camera. The two films and 36 stills are in the repo, so you only need Blender if you want to [render your own version](art/README.md).

[![Phase Studio on desktop and a still from Tide on a phone](docs/portfolio.png)](https://portfolio.lab37.io/en)

## Run locally

Use Node.js 24 and the pnpm version pinned in [package.json](package.json). From your copy of the template, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address Astro prints. Swedish is at `/` and English at `/en`. You can try the form locally without accounts or keys.

Phase Studio, its clients and its rates are fictional. The code and original artwork are free to use under GPLv3.

[Replace a project](docs/setup.md#replace-a-project) · [Deploy to Cloudflare](docs/setup.md#publish-on-cloudflare-workers) · [Enable email](docs/setup.md#email) · [Run the tests](docs/setup.md#verify)

## License

Copyright © 2026 [LAB37 Media AB](https://github.com/LAB37-Media). The starter and original demo artwork are licensed under the [GNU General Public License, version 3 only](LICENSE) (`GPL-3.0-only`). The bundled fonts keep their SIL Open Font Licenses. See [Instrument Sans](public/instrument-sans-license.txt) and [Tomorrow](public/tomorrow-license.txt).
