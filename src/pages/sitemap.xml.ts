import type { APIRoute } from "astro";
import { shipped } from "~/data/routes";
export const GET: APIRoute = ({ site }) => {
  const links = shipped.map(({ path }) => `<url><loc>${new URL(path, site).href}</loc></url>`).join("");
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${links}</urlset>`,
    { headers: { "Content-Type": "application/xml" } },
  );
};
