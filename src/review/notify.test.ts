import { afterEach, expect, it, vi } from "vitest";
import { SITE } from "../data/site";
import { notifyReviewComment } from "./notify";

const notice = { id: "test", path: "/en", note: "Use a different shot", quote: "Frame" };
const settings = {
  RESEND_FROM_EMAIL: "no-reply@example.invalid",
  REVIEW_NOTIFY_EMAIL: "owner@example.invalid",
  RESEND_API_KEY: "fixture",
};
afterEach(() => {
  vi.unstubAllGlobals();
});
it("previews and unconfigured sites never send review mail", async () => {
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  await notifyReviewComment(settings, new URL("http://localhost:4392"), notice);
  await notifyReviewComment({}, new URL(SITE), notice);
  expect(fetch).not.toHaveBeenCalled();
});
it("review notifications use the configured address and a private page link", async () => {
  const fetch = vi.fn().mockResolvedValue(new Response());
  vi.stubGlobal("fetch", fetch);
  await notifyReviewComment(settings, new URL(SITE), notice);
  expect(fetch).toHaveBeenCalledOnce();
  const mail = JSON.parse(fetch.mock.calls[0]?.[1].body);
  expect(mail.to).toBe(settings.REVIEW_NOTIFY_EMAIL);
  expect(mail.text).toContain("/edit/en#note-test");
});
