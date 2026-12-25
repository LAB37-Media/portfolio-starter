import { ActionError, defineAction } from "astro:actions";
import { PUBLIC_TURNSTILE_SITE_KEY } from "astro:env/client";
import { env } from "cloudflare:workers";
import { z } from "astro/zod";
import { packageIds, packageOptions } from "~/data/pricing";
import { CONTACT, SITE } from "~/data/site";
import { SERVICE_VALUES, serviceOptions, t } from "~/i18n";
import { deliver, type MailSettings } from "~/mail";

const settings = env as Env & MailSettings;
const input = z.object({
  namn: z.string().trim().min(2).max(120),
  foretag: z.string().trim().max(160).optional(),
  epost: z.email().max(254),
  telefon: z.string().trim().max(40).optional(),
  tjanst: z.enum([...SERVICE_VALUES, ...packageIds]),
  meddelande: z.string().trim().min(10).max(5000),
  sprak: z.enum(["sv", "en"]),
  _hp: z.string().optional(),
  "cf-turnstile-response": z.string().min(1).max(2048),
});

async function validToken(token: string, hostname: string) {
  const secret = settings.TURNSTILE_SECRET_KEY;
  if (!secret) return false;
  try {
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
      signal: AbortSignal.timeout(8000),
    });
    const data = await r.json<{ success: boolean; hostname: string }>();
    return r.ok && data.success === true && data.hostname === hostname;
  } catch {
    return false;
  }
}

export const server = {
  contact: defineAction({
    accept: "form",
    input,
    async handler(data, { request }) {
      const site = new URL(SITE);
      if (
        !PUBLIC_TURNSTILE_SITE_KEY ||
        site.hostname.endsWith(".example") ||
        new URL(request.url).origin !== site.origin ||
        request.headers.get("origin") !== site.origin
      )
        throw new ActionError({ code: "FORBIDDEN" });
      if (data._hp) return { ok: true };
      const limit = await env.CONTACT_LIMITER.limit({
        key: request.headers.get("cf-connecting-ip") ?? "unknown",
      });
      if (!limit.success) throw new ActionError({ code: "TOO_MANY_REQUESTS" });
      if (!(await validToken(data["cf-turnstile-response"], site.hostname)))
        throw new ActionError({ code: "FORBIDDEN" });
      const options = [...serviceOptions("en"), ...packageOptions(t("en").pricing)];
      const service = options.find((o) => o.value === data.tjanst)?.label;
      const ok = await deliver(settings, {
        to: CONTACT.email,
        reply_to: data.epost,
        subject: `Portfolio enquiry · ${service}`,
        text: [
          service,
          data.namn,
          data.foretag,
          data.epost,
          data.telefon,
          data.sprak,
          "",
          data.meddelande,
        ].join("\n"),
      });
      if (!ok) throw new ActionError({ code: "SERVICE_UNAVAILABLE" });
      return { ok: true };
    },
  }),
};
