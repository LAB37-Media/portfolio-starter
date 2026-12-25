import { env, waitUntil } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { z } from "astro/zod";
import type { MailSettings } from "~/mail";
import { pages, privateHeaders, signedIn, signIn, signOut } from "~/review/access";
import { notifyReviewComment } from "~/review/notify";

export const prerender = false;
const feedback = z.discriminatedUnion("action", [
  z.object({ action: z.literal("login"), code: z.string().max(64) }),
  z.object({ action: z.literal("logout") }),
  z.object({
    action: z.literal("comment"),
    path: z.string().refine((path) => pages.has(path)),
    target: z.number().int().min(-1).max(10000),
    quote: z.string().trim().min(1).max(180),
    note: z.string().trim().min(1).max(2000),
  }),
  z.object({ action: z.literal("resolve"), id: z.uuid(), resolved: z.boolean() }),
]);

function reply(status: number, body: unknown = {}) {
  return Response.json(body, { status, headers: privateHeaders });
}

export const GET: APIRoute = async ({ cookies }) => {
  if (!(await signedIn(cookies))) return reply(401);
  const { results } = await env.FEEDBACK.prepare(
    "SELECT id, path, target, quote, note, resolved, created FROM feedback ORDER BY resolved, created DESC",
  ).all();
  return reply(200, results);
};

export const POST: APIRoute = async ({ cookies, request, url }) => {
  const headers = request.headers;
  if (
    headers.get("origin") !== url.origin ||
    headers.get("content-type")?.split(";")[0] !== "application/json"
  )
    return reply(403);
  const maxBytes = 16384;
  if (Number(headers.get("content-length")) > maxBytes) return reply(413);
  const limiter = await env.REVIEW_LIMITER.limit({ key: headers.get("cf-connecting-ip") || "local" });
  if (!limiter.success) return reply(429);

  // A streaming request may have no Content-Length. Bound the bytes before parsing.
  const reader = request.body?.getReader();
  if (!reader) return reply(400);
  const bytes = new Uint8Array(maxBytes);
  let length = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      if (length + value.byteLength > maxBytes) {
        void reader.cancel().catch(() => {});
        return reply(413);
      }
      bytes.set(value, length);
      length += value.byteLength;
    }
  } catch {
    return reply(400);
  }
  const body = await new Response(bytes.subarray(0, length)).json().catch(() => null);
  const result = feedback.safeParse(body);
  if (!result.success) return reply(400);
  const data = result.data;
  if (data.action === "login") return reply((await signIn(cookies, data.code)) ? 200 : 401);
  if (data.action === "logout") {
    signOut(cookies);
    return reply(200);
  }
  if (!(await signedIn(cookies))) return reply(401);
  if (data.action === "resolve") {
    const { meta } = await env.FEEDBACK.prepare("UPDATE feedback SET resolved = ? WHERE id = ?")
      .bind(Number(data.resolved), data.id)
      .run();
    return reply(meta.changes ? 200 : 404);
  }
  const id = crypto.randomUUID();
  await env.FEEDBACK.prepare(
    "INSERT INTO feedback (id, path, target, quote, note, created) VALUES (?, ?, ?, ?, ?, ?)",
  )
    .bind(id, data.path, data.target, data.quote, data.note, Date.now())
    .run();
  // The saved comment is authoritative. Email must not delay the response or make a
  // successful save look like a failure that the reviewer should submit again.
  waitUntil(notifyReviewComment(env as Env & MailSettings, url, { ...data, id }));
  return reply(201, { id });
};
