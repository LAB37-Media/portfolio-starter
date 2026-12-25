import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import logo from "~/assets/mark.svg?raw";
import { BRAND } from "~/data/site";
import { pages, privateHeaders, signedIn } from "~/review/access";
import panel from "~/review/panel.html?raw";

export const prerender = false;
const head = `<meta name="robots" content="noindex,nofollow">
<link rel="stylesheet" href="/review.css"><script type="module" src="/review.js"></script>`;
const login = `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Review the website | ${BRAND}</title>${head}</head>
<body class="review-login"><main class="review-ui">
<div aria-label="${BRAND}" role="img">${logo}</div>
<h1>Review the website</h1>
<p>Paste your private link or code below. Comments are shared with other reviewers. They won’t change the public site.</p>
<form id="review-login" method="post">
<label for="review-code">Private link or code</label>
<input id="review-code" type="password" required autocomplete="off" spellcheck="false">
<button class="review-primary">Open page</button>
<p role="alert"></p></form><noscript>Turn on JavaScript to leave comments.</noscript>
</main></body></html>`;

export const GET: APIRoute = async ({ cookies, params, url }) => {
  const path = `/${params.page ?? ""}`;
  if (!pages.has(path)) return new Response(null, { status: 404, headers: privateHeaders });
  const headers = { ...privateHeaders, "Content-Type": "text/html; charset=utf-8" };
  if (!(await signedIn(cookies))) {
    return new Response(login, {
      headers: {
        ...headers,
        "Content-Security-Policy":
          "default-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'; object-src 'none'",
      },
    });
  }
  // Serve the same built page as visitors see, including its responsive images and CSP hashes.
  const source = await env.ASSETS.fetch(new URL(path, url));
  if (!source.ok) return new Response(null, { status: 502, headers });
  const page = new HTMLRewriter()
    .on("script[data-cf-beacon]", {
      element(el) {
        el.remove();
      },
    })
    .on("form[data-contact-form]", {
      element(el) {
        el.removeAttribute("data-contact-form");
        el.setAttribute("data-review-contact", "");
      },
    })
    .on("a[href]", {
      element(el) {
        const href = el.getAttribute("href");
        if (!href?.startsWith("/")) return;
        const to = new URL(href, url);
        if (to.origin !== url.origin || !pages.has(to.pathname)) return;
        el.setAttribute("href", `/edit${to.pathname === "/" ? "" : to.pathname}${to.search}${to.hash}`);
      },
    })
    .on("head", {
      element: (el) => {
        el.append(head, { html: true });
      },
    })
    .on("body", {
      element: (el) => {
        el.append(panel, { html: true });
      },
    })
    .transform(source);
  return new Response(page.body, { headers });
};
