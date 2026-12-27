// GET Academy portal: what the browser keeps for an applicant, and the calls that check an application.
import { supabase } from "@/integrations/supabase/client";
import type { IntakeStage } from "./academy-intake";

const APP_KEY = "getenergy:academy-app";
const DRAFT_KEY = "getenergy:academy-draft";
export type SavedApp = { ref: string; email: string };
export type IntakeStatus = {
  reference: string; stage: IntakeStage; group: string | null; group_confirmed: boolean;
  deadline: string | null; tuition_due: number | null; reported: string[];
};
export const RATE_LIMITED = "Too many tries in a short time. Please wait a few minutes and try again.";
export const NOT_FOUND = "We could not find an application with that Application ID and email.";

function read<T>(key: string): T | null {
  try { return JSON.parse(localStorage.getItem(key) ?? "null") as T | null; } catch { return null; }
}
function write(key: string, value: unknown) {
  try { if (value === null) localStorage.removeItem(key); else localStorage.setItem(key, JSON.stringify(value)); } catch { /* private mode: nothing is kept */ }
}
export const loadSavedApp = () => { const a = read<SavedApp>(APP_KEY); return a && a.ref && a.email ? a : null; };
export const storeSavedApp = (a: SavedApp | null) => write(APP_KEY, a ? { ref: a.ref.trim().toUpperCase(), email: a.email.trim().toLowerCase() } : null);
export const loadDraft = () => read<Record<string, string>>(DRAFT_KEY) ?? {};
export const storeDraft = (d: Record<string, string> | null) => write(DRAFT_KEY, d);

type Reply = { status?: string } & Record<string, unknown>;
const problem = (status: string | undefined) => (status === "rate_limited" ? RATE_LIMITED : status === "not_found" ? NOT_FOUND : "Something went wrong. Please try again.");

export async function fetchStatus(a: SavedApp): Promise<IntakeStatus> {
  const { data, error } = await supabase.rpc("academy_intake_status", { p_reference: a.ref, p_email: a.email });
  const r = (data ?? {}) as Reply;
  if (error || r.status !== "ok") throw new Error(error ? "We could not reach the server. Check your connection and try again." : problem(r.status));
  return r as unknown as IntakeStatus;
}
export async function reportPayment(a: SavedApp, transferReference: string): Promise<void> {
  const { data, error } = await supabase.rpc("academy_intake_report_payment", { p_reference: a.ref, p_email: a.email, p_transfer_reference: transferReference });
  const r = (data ?? {}) as Reply;
  if (error) throw new Error("We could not reach the server. Check your connection and try again.");
  if (r.status === "ok") return;
  throw new Error(r.status === "invalid" ? "Enter the transfer reference from your bank (3 to 80 characters)." : r.status === "not_due" ? "No payment is due at this step." : r.status === "too_many" ? `You have already sent several references for this fee. The Academy team is checking them.` : problem(r.status));
}
export async function acceptOffer(a: SavedApp): Promise<void> {
  const { data, error } = await supabase.rpc("academy_intake_accept", { p_reference: a.ref, p_email: a.email });
  const r = (data ?? {}) as Reply;
  if (error) throw new Error("We could not reach the server. Check your connection and try again.");
  if (r.status === "ok") return;
  throw new Error(r.status === "not_offered" ? "This offer can no longer be accepted here. Email the Academy team." : problem(r.status));
}
