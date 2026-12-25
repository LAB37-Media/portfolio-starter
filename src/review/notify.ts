import { SITE } from "~/data/site";
import { deliver, type MailSettings } from "~/mail";

type Comment = { id: string; path: string; note: string; quote: string };
export async function notifyReviewComment(settings: MailSettings, url: URL, comment: Comment) {
  const to = settings.REVIEW_NOTIFY_EMAIL;
  if (!to || url.origin !== new URL(SITE).origin) return;
  const { path, id, quote, note } = comment;
  const link = new URL(`/edit${path === "/" ? "" : path}#note-${id}`, SITE);
  const ok = await deliver(settings, {
    to,
    subject: "New portfolio comment",
    text: `${link.href}\n\n${quote}\n\n${note}`,
  });
  if (!ok) console.error("Could not send review notification", id);
}
