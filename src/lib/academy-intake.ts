// January 2027 intake facts, from the owner's Academy package (27 Dec 2026). Owner opened applications on 27 Dec 2026.
export const INTAKE = {
  title: "Basic Workplace Productivity Essentials",
  tagline: "Practical skills for your first job or business.",
  audience: "For NYSC corps members, fresh graduates, job seekers and small business owners.",
  starts: "Monday 4 January 2027",
  orientation: "Monday 4 January 2027, 10 a.m. to noon",
  format: "4 weeks · 8 modules · 30–40 learners per class · two classes a week",
  venue: "B18 Training Centre, Mobolaji Johnson Railway Station, Ebute Metta, Lagos",
  enquiries: "academy.getenergy@gmail.com",
  fees: { application: 10000, tuition: 50000, exam: 8000 },
  /** Proposed share of the school fee refunded, by when a learner withdraws. */
  refunds: { beforeOrientation: 90, beforeThirdClass: 50, later: 0 },
  /** Payment account. The account number is empty until the owner supplies it: nothing is shown while any part is missing. */
  payment: { bank: "Providus Bank", accountName: "GET Energy Trading Services", accountNumber: "" },
  /** Programme Coordinator, as given by the owner. No phone number supplied yet. */
  coordinator: "Juahna",
  practise: [
    { title: "Office productivity", body: "Email and calendar, proposal writing, Microsoft 365 and Google Workspace." },
    { title: "Business operations", body: "Task and project management, business accounting, CRM and customer service." },
    { title: "Marketing and AI", body: "Introduction to marketing, social media management, AI prompt engineering." },
    { title: "Career readiness", body: "CV writing, interview training, workplace etiquette." },
  ],
  groups: [
    { key: "A", days: "Tue & Thu", time: "9–11 a.m.", from: "5 January 2027" },
    { key: "B", days: "Tue & Thu", time: "noon–2 p.m.", from: "5 January 2027" },
    { key: "C", days: "Tue & Thu", time: "3–5 p.m.", from: "5 January 2027" },
    { key: "D", days: "Fri & Sat", time: "9–11 a.m.", from: "8 January 2027" },
    { key: "E", days: "Fri & Sat", time: "noon–2 p.m.", from: "8 January 2027" },
    { key: "F", days: "Fri & Sat", time: "3–5 p.m.", from: "8 January 2027" },
  ],
} as const;

/** Marks a saved request as an application to this intake (not a waiting-list entry). */
export const INTAKE_MARK = { intake_application: "wpe27" } as const;
export const INTAKE_SERVICE_NAME = `January 2027 intake: ${INTAKE.title}`;
export const groupLabel = (g: (typeof INTAKE.groups)[number]) => `${g.key} · ${g.days} · ${g.time}`;
/** Payment details are shown only when the bank, account name and account number are all known. */
export const paymentReady = (p: { bank: string; accountName: string; accountNumber: string } = INTAKE.payment) =>
  Boolean(p.bank.trim() && p.accountName.trim() && /^\d{10}$/.test(p.accountNumber.trim()));

// ---- Portal: application wizard, tracker, help answers and learner documents (owner's package, 27 Dec 2026) ----
const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
const F = INTAKE.fees;

export const ROUTES = [
  { key: "direct", label: "Direct payment", note: `${naira(F.tuition)} school fee after your offer` },
  { key: "partial", label: "Partial scholarship", note: `Covers ${naira(F.tuition / 2)} (proposed); scholarship exam ${naira(F.exam)} if invited` },
  { key: "full", label: "Full scholarship", note: `Covers the school fee; scholarship exam ${naira(F.exam)} if invited` },
] as const;
export type RouteKey = (typeof ROUTES)[number]["key"];

export type IntakeStage = "applied" | "complete" | "exam_invited" | "exam_paid" | "offered" | "accepted" | "enrolled" | "regretted" | "waitlisted" | "withdrawn";
export const STAGE_LABEL: Record<IntakeStage, string> = {
  applied: "Application submitted", complete: "Application fee confirmed", exam_invited: "Invited to scholarship exam", exam_paid: "Exam fee confirmed",
  offered: "Offer sent", accepted: "Offer accepted", enrolled: "Enrolled", regretted: "Scholarship not awarded", waitlisted: "Waiting list", withdrawn: "Withdrawn",
};
/** The six steps an applicant sees, in order. */
export const TRACK = ["Application submitted", "Application fee confirmed", "Scholarship exam", "Offer of a place", "Offer accepted", "Enrolled: see you on 4 January"] as const;
const ORDER: Partial<Record<IntakeStage, number>> = { applied: 0, complete: 1, exam_invited: 2, exam_paid: 2, offered: 3, accepted: 4, enrolled: 5 };
/** Position on the tracker, or -1 for outcomes that have no tracker (not awarded, waiting list, withdrawn). */
export const trackIndex = (stage: IntakeStage) => ORDER[stage] ?? -1;
/** Which fee an applicant may report as paid at this step, if any. */
export const receiptKind = (stage: IntakeStage) => (stage === "applied" ? "application" : stage === "exam_invited" ? "exam" : stage === "accepted" ? "tuition" : null);

const HOW_TO_PAY = "The Academy team emails you the payment details. Pay only into a GET Energy Trading Services account, with your Application ID as the reference.";
export const NEXT_STEP: Record<IntakeStage, string> = {
  applied: `Next: pay the ${naira(F.application)} application fee. ${HOW_TO_PAY} When you have paid, tell us your transfer reference below.`,
  complete: "Your application is complete. Watch your email: direct-payment applicants receive an offer; scholarship applicants may be invited to the exam.",
  exam_invited: `You are invited to the scholarship exam. Next: pay the ${naira(F.exam)} exam fee. ${HOW_TO_PAY}`,
  exam_paid: "Your exam fee is confirmed. Sit the scholarship exam in the Exams tab once the Academy team opens it; they email you the date.",
  offered: "You have an offer of a place. Accept it before the deadline.",
  accepted: `Next: pay your school fee. ${HOW_TO_PAY} When you have paid, tell us your transfer reference below.`,
  enrolled: "You are enrolled. Bring your offer letter, payment emails, ID and a passport photo to orientation on Monday 4 January.",
  regretted: `We could not offer you a scholarship this time. You can still take your place by direct payment: email ${INTAKE.enquiries}.`,
  waitlisted: "All groups are full. You are on the waiting list and we will contact you first if a seat opens.",
  withdrawn: "Your withdrawal is recorded. The Academy team will email you about any refund due under the policy.",
};

export type WizardValues = Record<string, string>;
export const REQUIRED_CONSENTS = ["declTrue", "declFee", "declConduct", "consent"] as const;
/** What stops an applicant moving on from a step of the three-step form; empty when the step is complete. */
export function stepProblem(step: 1 | 2 | 3, v: WizardValues, ticked: ReadonlySet<string> = new Set()): string {
  if (step === 1) {
    if ((v["name"] ?? "").trim().length < 2) return "Enter your full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((v["email"] ?? "").trim())) return "Enter a valid email address.";
    if ((v["phone"] ?? "").replace(/\D/g, "").length < 7) return "Enter a phone number we can reach you on.";
  }
  if (step === 2) {
    if (!INTAKE.groups.some((g) => g.key === v["group1"])) return "Choose your first-choice group.";
    if (v["group2"] && v["group2"] === v["group1"]) return "Choose a different group as your second choice.";
    if ((v["route"] ?? "direct") !== "direct" && (v["support"] ?? "").trim().length < 20) return "Scholarship applicants: explain your need in a sentence or two.";
  }
  if (step === 3 && !REQUIRED_CONSENTS.every((k) => ticked.has(k))) return "Tick the four declarations to apply.";
  return "";
}

export type HelpMore = "policies" | "documents" | "exams" | "apply" | "login";
/** Instant answers for the portal's Help tab: keywords, answer, page to read more. */
export const HELP: { words: string[]; answer: string; more: HelpMore }[] = [
  { words: ["fee", "cost", "price", "how much", "pay", "naira"], answer: `The application form is ${naira(F.application)} (non-refundable). The school fee is ${naira(F.tuition)}, paid after your offer. The ${naira(F.exam)} scholarship exam fee is only for applicants invited to the exam. No payment is taken on this website.`, more: "policies" },
  { words: ["refund", "money back", "withdraw", "cancel"], answer: `School fee refunds (proposed): ${INTAKE.refunds.beforeOrientation}% before orientation on 4 January, ${INTAKE.refunds.beforeThirdClass}% before your third class, none after. You may transfer once to the next intake instead. Application and exam fees are non-refundable.`, more: "policies" },
  { words: ["scholarship", "free", "sponsor", "partial", "full"], answer: `A full scholarship covers the ${naira(F.tuition)} school fee; a partial one covers ${naira(F.tuition / 2)} (proposed). Shortlisted applicants sit a 45-minute exam (${naira(F.exam)}). Scores: exam 60, need statement 25, commitment 15.`, more: "policies" },
  { words: ["exam", "test", "timer", "submit", "result"], answer: "The Exams tab has a practice test you can try now; it is not recorded. The scholarship exam is by invitation and is taken in the Exams tab once your exam fee is confirmed. Certification tests need a GET Academy account and an eligibility check first. Results appear after a second team member approves them.", more: "exams" },
  { words: ["when", "date", "start", "january", "orientation"], answer: "Orientation: Monday 4 January 2027, 10 a.m. Tue & Thu groups start 5 January; Fri & Sat groups start 8 January. Four weeks in all.", more: "documents" },
  { words: ["where", "venue", "location", "address", "b18", "ebute"], answer: `${INTAKE.venue}.`, more: "documents" },
  { words: ["group", "time", "schedule", "timetable", "day"], answer: "A, B, C: Tue & Thu. D, E, F: Fri & Sat. A/D 9–11 a.m., B/E noon–2 p.m., C/F 3–5 p.m. (WAT). You may change group once before 4 January, subject to space.", more: "documents" },
  { words: ["bring", "laptop", "phone", "need"], answer: "Bring your offer letter, payment emails, ID and a passport photo to orientation. A laptop helps; a smartphone is enough for most tasks.", more: "documents" },
  { words: ["certificate", "pass", "complete"], answer: "Attend at least 6 of 8 classes and score 50% or more for a Certificate of Completion (proposed rules). 75% and above is a distinction.", more: "documents" },
  { words: ["apply", "register", "sign up", "application id"], answer: `Open the Apply tab and complete the 3 steps. You receive your Application ID on screen; the Academy team then emails how to pay the ${naira(F.application)} application fee.`, more: "apply" },
  { words: ["password", "account", "login", "sign in"], answer: "Applying for the January intake needs no account. A GET Academy account is for programme applications, documents and certifications.", more: "login" },
  { words: ["data", "privacy"], answer: `We use your data only to run your application and training, under the Nigeria Data Protection Act 2023. Email ${INTAKE.enquiries} with "Privacy" to see, correct or delete it.`, more: "policies" },
];
export const HELP_CHIPS = ["How much does it cost?", "Can I get a refund?", "How do exams work?", "When does it start?", "What should I bring?"];
/** Best matching instant answer, weighted by the length of the keywords found. */
export function helpAnswer(question: string) {
  const t = question.toLowerCase();
  let best: (typeof HELP)[number] | null = null, top = 0;
  for (const h of HELP) {
    const score = h.words.reduce((n, w) => n + (t.includes(w) ? w.length : 0), 0);
    if (score > top) { top = score; best = h; }
  }
  return best;
}

export const OUTLINE = [
  { week: 1, module: "1. Email, calendar and workplace etiquette", able: "Write clear professional emails, manage an inbox, schedule meetings", task: "Reply to three sample emails and send a meeting invite", tueThu: "Tue 5 Jan", friSat: "Fri 8 Jan" },
  { week: 1, module: "2. Microsoft 365 and Google Workspace", able: "Create, share and comment on documents, sheets and slides", task: "Build a shared folder with a document and a sheet", tueThu: "Thu 7 Jan", friSat: "Sat 9 Jan" },
  { week: 2, module: "3. Proposal and business writing", able: "Structure a short proposal: problem, solution, cost, next step", task: "Write a one-page improvement proposal", tueThu: "Tue 12 Jan", friSat: "Fri 15 Jan" },
  { week: 2, module: "4. Task and project management", able: "Break work into tasks with owners and deadlines; track progress", task: "Plan a two-week mini-project on a task board", tueThu: "Thu 14 Jan", friSat: "Sat 16 Jan" },
  { week: 3, module: "5. Business accounting basics", able: "Record income and expenses, make an invoice, read profit and loss", task: "One-month cash book and an invoice", tueThu: "Tue 19 Jan", friSat: "Fri 22 Jan" },
  { week: 3, module: "6. CRM and customer service", able: "Keep a customer list, log enquiries, handle a complaint", task: "Role-play and log a complaint call", tueThu: "Thu 21 Jan", friSat: "Sat 23 Jan" },
  { week: 4, module: "7. Marketing, social media and AI prompts", able: "Plan a week of posts and write clear AI prompts, checking the output", task: "One-week content plan made with an AI tool, edits shown", tueThu: "Tue 26 Jan", friSat: "Fri 29 Jan" },
  { week: 4, module: "8. CV writing and interview practice", able: "Write a one-page CV and answer common interview questions", task: "Final CV, mock interview and final assessment", tueThu: "Thu 28 Jan", friSat: "Sat 30 Jan" },
] as const;
