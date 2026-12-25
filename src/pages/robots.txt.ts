import type { APIRoute } from "astro";
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *
Disallow: /edit
Sitemap: ${new URL("/sitemap.xml", site).href}
`);
