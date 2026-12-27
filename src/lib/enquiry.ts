/** Links that take an enquiry to the GET Energy team on WhatsApp or email; requests are also saved, see requests.ts. */
export const WHATSAPP = "2348180742835";
export const WHATSAPP_LABEL = "+234 818 074 2835";
export const TEAM_EMAIL = "ccgetenergy@gmail.com";

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** e.g. GETS-20261226-7KQ2 — for the visitor to quote; it is written into the message itself. */
export function makeReference(now = new Date()): string {
  const day = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, "0")}${String(now.getDate()).padStart(2, "0")}`;
  const tail = Array.from(crypto.getRandomValues(new Uint8Array(4)), (n) => LETTERS[n % LETTERS.length]).join("");
  return `GETS-${day}-${tail}`;
}

export function enquiryText(subject: string, reference: string, lines: string[]): string {
  return [`GET Energy — ${subject}`, `Reference: ${reference}`, "", ...lines].join("\n");
}
export const whatsappLink = (text: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
export const emailLink = (subject: string, text: string) =>
  `mailto:${TEAM_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;
