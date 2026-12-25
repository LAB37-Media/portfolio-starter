# Portfolio starter

An Astro portfolio for photographers and filmmakers. Swedish and English, with a price guide and private client notes.

[**Use this template**](https://github.com/LAB37-Media/portfolio-starter/generate) · [Setup guide](docs/setup.md) · [Demo artwork](art/README.md) · [GPLv3](LICENSE)

[![Phase Studio’s orange Coil on a desktop and a still from Tide in the phone gallery](docs/portfolio.png)](docs/portfolio.png)

## From a film to an enquiry

Open *Tide* in the demo. Watch the five-second film, scroll down to the example rate and follow the link to the shoot it covers. Choose the half-day shoot and switch languages. The form remembers which package you picked.

On a phone, the homepage opens on a portrait still. On larger screens it plays the reel when motion and data preferences allow. Tap a photo to open the full frame and swipe through the archive.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/phones-dark.png">
  <img src="docs/phones.png" alt="Three phone views showing the gallery, the portrait homepage and the four-hour photography package">
</picture>

## Client notes

The two films sit side by side on a laptop. On a phone, they stack. In [private review](docs/setup.md#private-review), a client can tap the film they mean and leave a note right there.

Open `/edit` with the invitation code, choose **Comment**, then tap a photo, headline or section. Everyone with the code can see, resolve and reopen notes. Notes never appear on the public site.

## Run locally

Use Node.js 24 and the pnpm version pinned in [package.json](package.json). From your copy of the template, run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the address Astro prints. Swedish is at `/` and English at `/en`. The public demo runs without accounts or keys. Try the form freely. It validates the fields without sending mail.

Phase Studio, its clients and its rates are fictional. The [four Blender scenes](art/studio.py) produced the 36 stills and two films included here.

[Replace a project](docs/setup.md#replace-a-project) · [Deploy to Cloudflare](docs/setup.md#publish-on-cloudflare-workers) · [Enable email](docs/setup.md#email) · [Run the tests](docs/setup.md#verify)

## License

Copyright © 2026 [LAB37 Media AB](https://github.com/LAB37-Media). The starter and original demo artwork are licensed under the [GNU General Public License, version 3 only](LICENSE) (`GPL-3.0-only`). The bundled fonts keep their SIL Open Font Licenses. See [Instrument Sans](public/instrument-sans-license.txt) and [Tomorrow](public/tomorrow-license.txt).
