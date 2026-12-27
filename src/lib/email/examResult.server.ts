import { renderExamResultEmail, type ExamResultEmailInput } from "./examResult";
import { REPLY_INBOX, visitorReplyAllowed } from "./visitorReplies";

export type ExamResultDelivery = "sent" | "no_email" | "not_configured" | "failed";

/** Sends through the site's existing visitor-reply provider; never delays or changes result approval. */
export async function sendExamResultEmail(
  to: string,
  input: ExamResultEmailInput,
  config: { key: string; sender: string; idempotencyKey: string },
): Promise<ExamResultDelivery> {
  const email = to.trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email)) return "no_email";
  if (!config.key || !visitorReplyAllowed(email, config.sender)) return "not_configured";
  const message = renderExamResultEmail(input);
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(8000),
      headers: {
        Authorization: `Bearer ${config.key}`,
        "Content-Type": "application/json",
        "Idempotency-Key": config.idempotencyKey,
      },
      body: JSON.stringify({
        from: config.sender || "GET Energy <onboarding@resend.dev>",
        to: [email],
        reply_to: REPLY_INBOX,
        subject: message.subject,
        text: message.text,
        html: message.html,
      }),
    });
    if (!response.ok) {
      const body = (await response.text().catch(() => "")).slice(0, 500);
      console.error(`exam result email failed [${response.status}]: ${body}`);
      return "failed";
    }
    console.info(`exam result email accepted [${response.status}] ${config.idempotencyKey}`);
    return "sent";
  } catch (error) {
    console.error("exam result email network failure", error instanceof Error ? error.name : "Unknown error");
    return "failed";
  }
}
