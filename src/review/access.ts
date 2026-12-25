import { env } from "cloudflare:workers";
import { timingSafeEqual } from "node:crypto";
import type { AstroCookies } from "astro";
import { shipped } from "~/data/routes";

export const pages = new Set(shipped.map(({ path }) => path));
export const privateHeaders = {
  "Cache-Control": "private, no-store",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow",
  "X-Content-Type-Options": "nosniff",
  "X-Frame-Options": "DENY",
};

const name = "phase-review";
const lifetime = 14 * 86400;
const encoder = new TextEncoder();
const key = (env as Env & { REVIEW_KEY?: string }).REVIEW_KEY;
const tokenPattern = /^[a-f0-9]{64}$/;

// Keep the invitation out of cookies. Rotating REVIEW_KEY also invalidates existing sessions.
async function signature(secret: string, expires: string) {
  const hmac = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const bytes = await crypto.subtle.sign("HMAC", hmac, encoder.encode(`phase-review:${expires}`));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

function matches(value: string, expected: string) {
  return (
    tokenPattern.test(value) &&
    tokenPattern.test(expected) &&
    timingSafeEqual(encoder.encode(value), encoder.encode(expected))
  );
}

export async function signedIn(cookies: AstroCookies) {
  const [expires, mac] = cookies.get(name)?.value.split(".") ?? [];
  if (
    !key ||
    !tokenPattern.test(key) ||
    !expires ||
    !mac ||
    !/^\d{13}$/.test(expires) ||
    Number(expires) <= Date.now()
  )
    return false;
  return matches(mac, await signature(key, expires));
}

export async function signIn(cookies: AstroCookies, code: string) {
  if (!key || !matches(code, key)) return false;
  const expires = String(Date.now() + lifetime * 1000);
  cookies.set(name, `${expires}.${await signature(key, expires)}`, {
    path: "/edit",
    secure: true,
    httpOnly: true,
    sameSite: "lax",
    maxAge: lifetime,
  });
  return true;
}

export function signOut(cookies: AstroCookies) {
  cookies.delete(name, { path: "/edit", secure: true });
}
