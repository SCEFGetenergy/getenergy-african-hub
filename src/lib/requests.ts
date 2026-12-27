// Shared client helpers for the lead-capture RPCs.
export const RATE_LIMITED = "RATE_LIMITED";
export const RATE_LIMIT_MESSAGE = "You've sent several requests in a short time. Please wait a few minutes and try again.";

/** Honeypot input name. Real visitors never see or fill it; bots usually do. */
export const HONEYPOT_NAME = "website_url";

/** Turn an RPC reply into either a reference or a friendly error. */
export function readReference(data: unknown): { reference: string } | { error: string } {
  if (data === RATE_LIMITED) return { error: RATE_LIMIT_MESSAGE };
  if (typeof data === "string" && data) return { reference: data };
  return { error: "Please try again in a moment." };
}

/** Contact details are picked out of the "Label: value" lines so the team can call or reply from the list. */
export function contactFrom(lines: string[]) {
  const pairs = lines.map((l) => { const i = l.indexOf(": "); return i < 0 ? (["", l] as const) : ([l.slice(0, i), l.slice(i + 2).trim()] as const); });
  const find = (label: RegExp, value: RegExp) => pairs.find(([l, v]) => label.test(l) && value.test(v))?.[1] ?? null;
  return {
    name: find(/^(your |full |contact |representative )?(name|full name|contact person)\b/i, /\S/) ?? find(/name|contact person/i, /\S/),
    phone: find(/phone|whatsapp|mobile|telephone/i, /(\d\D*){7,}/),
    email: find(/e-?mail/i, /^[^\s@]+@[^\s@]+\.[^\s@]+$/),
    company: find(/^(company|organisation|organization)\b/i, /\S/),
  };
}

export type NewRequest = { kind: string; subject: string; lines: string[] };

/** Saves a request made of "Label: value" lines through the validated request function and returns the team's reference. */
export async function saveRequest(r: NewRequest): Promise<{ reference: string } | { error: string }> {
  const c = contactFrom(r.lines);
  try {
    const { supabase } = await import("@/integrations/supabase/client");
    const { data, error } = await supabase.rpc("submit_service_request", {
      p_request_type: r.kind,
      p_service_name: r.subject.slice(0, 160),
      p_contact_name: c.name ?? c.email ?? c.phone ?? "",
      p_contact_email: c.email ?? "",
      ...(c.phone ? { p_contact_phone: c.phone } : {}),
      ...(c.company ? { p_company_name: c.company } : {}),
      p_details: { lines: r.lines },
    });
    if (error) return { error: "" };
    return readReference(data);
  } catch {
    return { error: "" };
  }
}

export const SAVE_TEXT = {
  saving: { title: "Sending your request…", body: "Please keep this page open for a moment." },
  saved: { title: "We have your request", body: "Our team will contact you. If it is urgent, send us the same message on WhatsApp too." },
  failed: { title: "One step left: send your request", body: "We could not save it here, so nothing has been sent yet. Choose WhatsApp or email and your message opens ready to go to our team." },
} as const;
export type SaveState = keyof typeof SAVE_TEXT;
export const PRIVACY_LINE = "We keep what you send so our team can answer you.";
