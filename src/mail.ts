export interface MailSettings {
  RESEND_API_KEY?: string;
  RESEND_FROM_EMAIL?: string;
  REVIEW_NOTIFY_EMAIL?: string;
  TURNSTILE_SECRET_KEY?: string;
}

export async function deliver(
  settings: MailSettings,
  mail: { to: string; subject: string; text: string; reply_to?: string },
) {
  if (!settings.RESEND_API_KEY || !settings.RESEND_FROM_EMAIL) return false;
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${settings.RESEND_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ ...mail, from: settings.RESEND_FROM_EMAIL }),
      signal: AbortSignal.timeout(8000),
    });
    return response.ok;
  } catch {
    return false;
  }
}
