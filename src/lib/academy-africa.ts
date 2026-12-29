// GET Academy Africa, Phase One launch (owner's package, 29 Dec 2026): one source for the Academy pages.
// Phase One is a waiting list only: no dates, fees, intakes, exams or scholarships are open.
import wp from "@/assets/media/academy/ga-cards-wp.jpg.asset.json";
import direct from "@/assets/media/academy/ga-cards-direct.jpg.asset.json";
import exam from "@/assets/media/academy/ga-cards-exam.jpg.asset.json";
import gs from "@/assets/media/academy/ga-cards-gs.jpg.asset.json";
import esg from "@/assets/media/academy/ga-cards-esg.jpg.asset.json";
import funded from "@/assets/media/academy/ga-cards-funded.jpg.asset.json";
import greentech from "@/assets/media/academy/ga-academy-greentech.jpg.asset.json";

export const ACADEMY_IMAGES = { hero: greentech.url, wp: wp.url, direct: direct.url, funded: funded.url };

export const ACADEMY_CONTACT = {
  email: "academy.getenergy@gmail.com",
  whatsapp: "2348180742835",
  whatsappLabel: "+234 818 074 2835",
  location: "Lagos, Nigeria",
};

export const FLAGSHIP_ID = "basic-workplace-productivity-essentials";
/** Waiting list for the proposed professional levels (owner, 29 Dec 2026). */
export const ADVANCED_ID = "workplace-productivity-professional-levels";

export type AcademyGroup = { id: string; name: string; offering: string; stage: string; summary: string; image: string; programmes: { id: string; title: string; label: string }[] };

export const ACADEMY_GROUPS: AcademyGroup[] = [
  { id: "workplace", name: "Workplace Productivity", offering: "Basic Workplace Productivity Essentials", stage: "Priority launch", summary: "Practical office, business and career skills for your first job or business.", image: wp.url,
    programmes: [{ id: FLAGSHIP_ID, title: "Basic Workplace Productivity Essentials", label: "Register interest" }, { id: ADVANCED_ID, title: "Professional development pathway (Levels 1–4)", label: "In development" }] },
  { id: "ai", name: "AI & Digital Skills", offering: "AI tools for everyday work and business", stage: "Register interest", summary: "Use AI and digital tools safely to plan, write, analyse and report.", image: exam.url,
    programmes: [{ id: "ai-and-digital-tools-for-green-business", title: "AI & Digital Tools for Green Business", label: "Register interest" }] },
  { id: "business", name: "Entrepreneurship & Business", offering: "Business and financial fundamentals", stage: "Register interest", summary: "Start, cost, sell and fund a small business with confidence.", image: direct.url,
    programmes: [{ id: "start-your-green-business", title: "Start Your Green Business", label: "Register interest" }] },
  { id: "energy", name: "Green Energy & Mobility", offering: "Solar, batteries, EV and CNG awareness", stage: "Partner recruitment", summary: "Understand solar, batteries, electric vehicles and CNG, then train with industry partners.", image: gs.url, programmes: [] },
  { id: "hse", name: "HSE, ESG & Sustainability", offering: "Workplace safety and sustainability awareness", stage: "In development", summary: "Work safely and understand how organisations manage environmental and social impact.", image: esg.url, programmes: [] },
];

export const FLAGSHIP = {
  title: "Basic Workplace Productivity Essentials",
  facts: ["16 practical skills", "4 weeks", "16 training hours", "8 practical sessions"],
  skills: [
    ["Office productivity", ["Professional email", "Calendar and meeting management", "Proposal and report writing", "Microsoft 365", "Google Workspace"]],
    ["Business operations", ["Task management", "Project management basics", "Business accounting basics", "Customer relationship management (CRM)", "Customer service"]],
    ["Marketing and AI", ["Introduction to marketing", "Social media management", "AI prompt writing"]],
    ["Career readiness", ["CV writing", "Interview skills", "Workplace etiquette"]],
  ] as [string, string[]][],
  certificate: "A GET Academy Certificate of Completion, once the training, instructors and completion requirements are confirmed. No external accreditation or professional recognition is claimed.",
};

/** Workplace Productivity Academy: certification pathway. Professional names stay proposed until approvals are secured. */
export const WP_PATHWAY: { stage: string; programme: string; who: string; status: string }[] = [
  { stage: "Basic", programme: "Workplace Productivity Essentials", who: "Graduates, NYSC members, job seekers", status: "Join waiting list" },
  { stage: "Level 1", programme: "Certified Workplace Productivity Associate (CWPA)", who: "Junior employees", status: "In development" },
  { stage: "Level 2", programme: "Certified Workplace Productivity Professional (CWPP)", who: "Supervisors and team leaders", status: "In development" },
  { stage: "Level 3", programme: "Certified Workplace Productivity Manager (CWPM)", who: "Managers and departmental heads", status: "In development" },
  { stage: "Level 4", programme: "Certified Workplace Productivity Executive (CWPE)", who: "Executives, CEOs and business owners", status: "In development" },
];

/** Proposed industry-specific specialisations. */
export const WP_SPECIALISATIONS = [
  "Office and Digital Workplace Productivity", "Technical and Blue-Collar Workplace Productivity", "Government and Public Sector Productivity",
  "Corporate and Institutional Productivity", "Entrepreneurship and SME Productivity", "Energy and Green Economy Productivity",
  "EV, Mobility and Automotive Productivity", "Manufacturing and Industrial Productivity", "Sales and Customer Service Productivity",
  "AI-Enabled Workplace Productivity",
];

export const WP_OFFERED_NOW = [
  "Basic Workplace Productivity Essentials (waiting list)", "Workplace productivity webinars", "Corporate and government training enquiries",
  "Professional development waiting lists", "Instructor and curriculum development partnerships", "Certification body partnerships",
];

export const WP_WITHHELD = [
  "Professional certification enrolment", "Examination registration", "Certification fees", "Accreditation claims", "Professional designation issuance",
];

/** [kind, who, call to action, what it means] */
export const PARTNER_KINDS: [string, string, string, string][] = [
  ["teach", "Lecturers and facilitators", "Apply to Teach", "Teach practical sessions in your field of expertise."],
  ["guest_instructor", "Industry professionals", "Become a Guest Instructor", "Share real workplace experience in masterclasses and guest sessions."],
  ["oem_partner", "Equipment manufacturers", "Become an OEM Training Partner", "Train installers and technicians on your products."],
  ["academic_partner", "Universities and polytechnics", "Become an Academic Partner", "Co-develop and co-deliver practical programmes."],
  ["delivery_partner", "Training institutions", "Become a Training Delivery Partner", "Deliver GET Academy programmes at your centre."],
  ["sponsor_skills", "Corporate organisations", "Sponsor Skills Development", "Fund training for communities, staff or young people."],
  ["certification_partner", "Professional certification bodies", "Become a Certification Partner", "Explore recognition of our programmes, once they are proven."],
  ["sponsor_scholarship", "Foundations and development agencies", "Sponsor a Scholarship", "Fund places for learners who cannot pay."],
];

export const ROADMAP: [string, string, string][] = [
  ["Phase 1", "Months 1–3", "Waiting list, instructor recruitment, partnerships and pilot workshops"],
  ["Phase 2", "Months 4–6", "Basic Workplace Productivity and selected short courses"],
  ["Phase 3", "Months 7–12", "Industry training, OEM programmes and certification partnerships"],
  ["Phase 4", "Months 13–18", "Approved professional certifications and examination centres"],
  ["Phase 5", "Months 19–24", "African country chapters and an expanded course catalogue"],
];

export type AcademyFormKind = "waitlist" | "webinar_interest" | "scholarship_interest" | "corporate_training" | "contact" | "partner";

export const FORM_SPECS: Record<AcademyFormKind, { title: string; button: string; org?: boolean; interest?: boolean; partner?: boolean; message?: string; msgRequired?: boolean }> = {
  waitlist: { title: "Join the waiting list", button: "Join the Waiting List", interest: true },
  webinar_interest: { title: "Webinars and masterclasses", button: "Tell me about webinars", interest: true },
  scholarship_interest: { title: "Scholarship interest", button: "Register Scholarship Interest", interest: true, message: "Tell us briefly about yourself and why you need a scholarship (optional)" },
  corporate_training: { title: "Training request", button: "Request Corporate Training", org: true, interest: true, message: "Who needs training, how many people, and what should they be able to do?", msgRequired: true },
  contact: { title: "Send us a message", button: "Send message", message: "Your message", msgRequired: true },
  partner: { title: "Partnership application", button: "Submit application", org: true, partner: true, message: "Tell us about your experience or organisation, and how you would like to work with us", msgRequired: true },
};

/** Which request type the validated request function stores each form under. */
export function requestTypeFor(kind: AcademyFormKind, partnerKind: string): string {
  if (kind === "corporate_training" || (kind === "partner" && partnerKind === "corporate_training")) return "academy-corporate";
  if (kind === "contact" || kind === "partner") return "academy-support";
  return "academy-waitlist";
}

export function subjectFor(kind: AcademyFormKind, partnerKind: string): string {
  if (kind === "partner") {
    const p = PARTNER_KINDS.find((x) => x[0] === partnerKind);
    return "GET Academy Africa: " + (p ? p[2] : partnerKind === "corporate_training" ? "Corporate training request" : "Partnership application");
  }
  return "GET Academy Africa: " + FORM_SPECS[kind].title;
}

/** Programme choices: each group, then its programmes. */
export function interestLabel(id: string): string {
  for (const g of ACADEMY_GROUPS) {
    if (g.id === id) return `${g.name} (any)`;
    const p = g.programmes.find((x) => x.id === id);
    if (p) return p.title;
  }
  return "";
}

export const ACADEMY_NAV: { to: string; label: string }[] = [
  { to: "/academy", label: "Home" },
  { to: "/academy/programmes", label: "Programmes" },
  { to: "/academy/workplace", label: "Workplace Productivity" },
  { to: "/academy/partnerships", label: "Partnerships" },
  { to: "/academy/about", label: "About Us" },
  { to: "/academy/contact", label: "Contact" },
];

export const ACADEMY_URL = "https://getenergy.ng/academy";
export function academyHead(path: string, title: string, description: string) {
  const url = ACADEMY_URL + path;
  const full = `${title} | GET Academy Africa`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}
