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
