// GET Academy exams: what a candidate sees at each step, scholarship points, and the calls the portal makes.
// Questions, answer keys and marking stay in the database; candidates reach them only through the academy_exam_* functions.
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import { INTAKE, type IntakeStage } from "./academy-intake";
import type { SavedApp } from "./academy-portal";

export type ExamPaper = { id: string; kind: "scholarship" | "certification"; title: string; minutes: number; pass_mark: number; objective_count: number; written_count: number; max_attempts: number; is_open: boolean };
export type ExamSitting = { id: string; attempt: number; status: "open" | "in_review" | "approved"; submitted_at: string | null; approved_at: string | null; score: number | null; review: { status: "open" | "upheld" | "changed"; reply: string | null } | null };
export type ExamEntry = { status: "requested" | "eligible" | "not_eligible"; note: string | null; basis: "course" | "prior" };
export type ExamItem = { paper: ExamPaper; entry: ExamEntry | null; sittings: ExamSitting[] };
export type ExamQuestion = { id: string; kind: "objective" | "written"; marks: number; prompt: string; options?: string[] };
export type StartedPaper = { sitting: string; title: string; seconds_left: number; questions: ExamQuestion[]; answers: Record<string, string> };

/** The three foundation awards whose knowledge tests are in the owner's package. */
export const CREDENTIALS: Record<string, { award: string; eligibility: string; also: string }> = {
  "dl-knowledge": { award: "GET Academy Digital Literacy Certificate", eligibility: "An accepted place on Digital Literacy Essentials, or approved prior learning.", also: "The certificate also needs an assessed computer task, which is not open on this site yet." },
  "gef-knowledge": { award: "Green Economy Foundations Certificate", eligibility: "An accepted place on Green Economy & Green Skills Foundations, or approved prior learning.", also: "One written answer is marked by the Academy team." },
  "ses-knowledge": { award: "Solar & Storage Foundation Certificate", eligibility: "An accepted place on Solar Energy Fundamentals, or approved prior learning.", also: "The certificate also needs a supervised practical, which cannot be booked yet." },
};

export const SCHOLARSHIP_STEPS = [
  "Apply with a scholarship route and explain your need. The application fee must be confirmed.",
  "The Academy team shortlists scholarship applicants.",
  `If you are shortlisted you are invited to the exam and pay the ₦${INTAKE.fees.exam.toLocaleString("en-NG")} exam fee.`,
  "When your fee is confirmed and the exam is open, sit it here: 45 minutes, 30 multiple-choice questions and 2 short written answers. One attempt.",
  "Your written answers are marked by one team member and the result is approved by a second.",
  "Applicants are ranked: exam 60 points, need statement 25, commitment to attend 15. Awards go in rank order.",
  "You may ask for a review within 5 working days of your result.",
] as const;
export const CERTIFICATION_STEPS = [
  "Sign in to your GET Academy account.",
  "Ask to sit a test and say how you qualify: a course place, or prior learning.",
  "The Academy team checks your eligibility and tells you the outcome here.",
  "Sit the timed test online. The pass mark is 70% and you have up to 2 attempts.",
  "Your result is released after a second team member approves it.",
  "You may ask for a review within 5 working days of your result.",
] as const;

export type ExamState = { text: string; action: "start" | "request" | null; label?: string; tone: "info" | "good" | "bad" };
const passed = (paper: ExamPaper, s: ExamSitting) => paper.pass_mark > 0 && (s.score ?? 0) >= paper.pass_mark;

/** What a candidate is told about one paper, and the one thing they can do next. */
export function examState(item: ExamItem, stage: IntakeStage | null = null): ExamState {
  const { paper, entry, sittings } = item;
  const last = sittings[sittings.length - 1];
  if (last?.status === "open") return { text: "You have a paper in progress. The clock is still running.", action: "start", label: "Continue my paper", tone: "info" };
  if (last?.status === "in_review") return { text: "Your paper is handed in. Your result appears here after it has been marked and approved by a second team member.", action: null, tone: "info" };
  if (last && paper.kind === "scholarship") return { text: `Your approved exam score is ${last.score}%. It counts for 60 of the 100 scholarship points. The Academy team emails the award decision.`, action: null, tone: "good" };
  if (last && passed(paper, last)) return { text: `Passed with ${last.score}%. The pass mark is ${paper.pass_mark}%.`, action: null, tone: "good" };
  if (last) {
    const base = `Not passed: ${last.score}%. The pass mark is ${paper.pass_mark}%.`;
    if (sittings.length >= paper.max_attempts) return { text: `${base} You have used all ${paper.max_attempts} attempts.`, action: null, tone: "bad" };
    if (entry?.status !== "eligible") return { text: base, action: null, tone: "bad" };
    return paper.is_open ? { text: `${base} You have one more attempt.`, action: "start", label: "Start my second attempt", tone: "bad" } : { text: `${base} You have one more attempt when the test is open again.`, action: null, tone: "bad" };
  }
  if (paper.kind === "scholarship") {
    if (stage === "exam_paid") return paper.is_open ? { text: "Your exam fee is confirmed and the exam is open. You have one attempt.", action: "start", label: "Start the scholarship exam", tone: "good" } : { text: "Your exam fee is confirmed. The exam is not open yet: the Academy team emails you the date.", action: null, tone: "info" };
    if (stage === "exam_invited") return { text: "You are invited. The exam opens for you once your exam fee is confirmed.", action: null, tone: "info" };
    if (stage === "applied" || stage === "complete") return { text: "Only shortlisted scholarship applicants are invited. If you chose a scholarship route, watch your email.", action: null, tone: "info" };
    return { text: "The scholarship exam is not part of your application at this step.", action: null, tone: "info" };
  }
  if (!entry) return { text: "Ask to sit this test. The Academy team checks your eligibility first.", action: "request", tone: "info" };
  if (entry.status === "requested") return { text: "The Academy team is checking your eligibility. The outcome appears here.", action: null, tone: "info" };
  if (entry.status === "not_eligible") return { text: `Not eligible yet${entry.note ? `: ${entry.note}` : "."} You can ask again with more information.`, action: "request", tone: "bad" };
  return paper.is_open ? { text: "You are eligible and the test is open.", action: "start", label: "Start the test", tone: "good" } : { text: "You are eligible. This test is not open yet; the Academy team will tell you when it is.", action: null, tone: "info" };
}

/** A review can be asked for once, within 7 days of the approved result. */
export function canAskReview(s: ExamSitting, now = Date.now()) {
  return s.status === "approved" && !s.review && !!s.approved_at && now - new Date(s.approved_at).getTime() <= 7 * 86400000;
}

/** What stops a request to sit a certification test; empty when it can be sent. */
export function requestProblem(name: string, basis: string, statement: string) {
  if (name.trim().length < 2) return "Enter your full name as on your ID.";
  if (basis !== "course" && basis !== "prior") return "Choose how you qualify.";
  if (basis === "prior" && statement.trim().length < 40) return "Describe your prior learning or experience in a sentence or two.";
  return "";
}

export type ScholarshipScore = { exam: number | null; need: number | null; commitment: number | null; total: number | null };
/** Scholarship points: exam 60, need statement 25 (average, once two team members have marked it), commitment 15. */
export function scholarshipPoints(examPercent: number | null, needMarks: readonly number[], commitment: number | null): ScholarshipScore {
  const exam = examPercent === null ? null : Math.round(examPercent * 6) / 10;
  const need = needMarks.length >= 2 ? Math.round((10 * needMarks.reduce((a, b) => a + b, 0)) / needMarks.length) / 10 : null;
  const total = exam === null || need === null || commitment === null ? null : Math.round(10 * (exam + need + commitment)) / 10;
  return { exam, need, commitment, total };
}
/** Rank order: total points, then the higher exam score, then the earlier application. Incomplete scores come last. */
export function rankScholarship<T extends { score: ScholarshipScore; appliedAt: string }>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => {
    if ((a.score.total === null) !== (b.score.total === null)) return a.score.total === null ? 1 : -1;
    return (b.score.total ?? 0) - (a.score.total ?? 0) || (b.score.exam ?? 0) - (a.score.exam ?? 0) || a.appliedAt.localeCompare(b.appliedAt);
  });
}

// ---- Calls ----
type Reply = { status?: string } & Record<string, unknown>;
const OFFLINE = "We could not reach the server. Check your connection and try again.";
const WHY: Record<string, string> = {
  rate_limited: "Too many tries in a short time. Please wait a few minutes and try again.",
  not_found: "We could not find that application or test.", sign_in: "Sign in to your GET Academy account first.",
  not_eligible: "You are not eligible to sit this paper yet.", closed: "This paper is not open yet.", awaiting_result: "Your last paper is still being marked.",
  passed: "You have already passed this test.", no_attempts: "You have used all your attempts.", unavailable: "This paper is not ready. Please tell the Academy team.",
  invalid: "Check what you entered and try again.", already_eligible: "You are already eligible for this test.", not_ready: "Your result has not been released yet.",
  too_late: "The time to ask for a review has passed.", already: "You have already asked for a review of this result.",
};
const who = (o: SavedApp | null) => (o ? { p_reference: o.ref, p_email: o.email } : {});
function ok(data: unknown, error: unknown): Reply {
  if (error) throw new Error(OFFLINE);
  const r = (data ?? {}) as Reply;
  if (r.status !== "ok") throw new Error(WHY[r.status ?? ""] ?? "Something went wrong. Please try again.");
  return r;
}
/** `null` owner means the signed-in account; returns "sign_in" when nobody is signed in. */
export async function examOverview(o: SavedApp | null): Promise<{ stage: IntakeStage | null; items: ExamItem[] } | "sign_in"> {
  const { data, error } = await supabase.rpc("academy_exam_overview", who(o));
  if (!error && (data as Reply | null)?.status === "sign_in") return "sign_in";
  const r = ok(data, error);
  return { stage: (r["stage"] as IntakeStage | null) ?? null, items: (r["items"] as ExamItem[] | undefined) ?? [] };
}
export async function examStart(paper: string, o: SavedApp | null): Promise<StartedPaper> {
  const { data, error } = await supabase.rpc("academy_exam_start", { p_paper: paper, ...who(o) });
  return ok(data, error) as unknown as StartedPaper;
}
export async function examSave(sitting: string, answers: Record<string, string>, final: boolean, o: SavedApp | null): Promise<{ closed: boolean; late: boolean }> {
  const { data, error } = await supabase.rpc("academy_exam_save", { p_sitting: sitting, p_answers: answers as Json, p_final: final, ...who(o) });
  const r = ok(data, error);
  return { closed: r["closed"] === true, late: r["late"] === true };
}
export async function examRequest(paper: string, name: string, basis: string, statement: string): Promise<void> {
  const { data, error } = await supabase.rpc("academy_exam_request", { p_paper: paper, p_full_name: name, p_basis: basis, p_statement: statement });
  ok(data, error);
}
export async function examAskReview(sitting: string, reason: string, o: SavedApp | null): Promise<void> {
  const { data, error } = await supabase.rpc("academy_exam_ask_review", { p_sitting: sitting, p_reason: reason, ...who(o) });
  ok(data, error);
}
