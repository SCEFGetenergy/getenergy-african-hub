import { createFileRoute, Link } from "@tanstack/react-router";
import { Section, SectionHeading } from "@/components/site/ui-bits";
import { AcademyForm, type Field } from "@/components/academy/AcademyForm";
import { audienceHead } from "@/components/academy/AudiencePage";
import { INTAKE, INTAKE_MARK, INTAKE_SERVICE_NAME, groupLabel, paymentReady } from "@/lib/academy-intake";
import { feeLabel } from "@/lib/academy-courses";

const TITLE = "Apply: Basic Workplace Productivity Essentials, January 2027 | GET Academy";
const DESC = "Application form for the January 2027 Workplace Productivity intake in Lagos. Choose your group and payment route and receive an Application ID.";

export const Route = createFileRoute("/training-certification/workplace/apply")({
  head: () => audienceHead("/training-certification/workplace/apply", TITLE, DESC),
  component: Page,
});

const GROUPS = INTAKE.groups.map(groupLabel);
const FIELDS: Field[] = [
  { name: "name", label: "Full name (as on your ID)", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone (WhatsApp)", type: "tel", required: true },
  { name: "dob", label: "Date of birth", type: "date", required: true },
  { name: "city", label: "Home area in Lagos", required: true },
  { name: "idType", label: "Means of ID", type: "select", required: true, options: ["NIN", "Voter's card", "NYSC ID", "International passport", "Driver's licence"] },
  { name: "emergency", label: "Emergency contact (name, relationship, phone)", required: true },
  { name: "gender", label: "Gender (optional)", type: "select", options: ["Prefer not to say", "Female", "Male"] },
  { name: "status", label: "Current status", type: "select", required: true, options: ["NYSC corps member", "Fresh graduate", "Job seeker", "Business owner", "Employed", "Other"] },
  { name: "qualification", label: "Highest qualification and course", required: true },
  { name: "institution", label: "Institution and year" },
  { name: "nysc", label: "NYSC state code (corps members)" },
  { name: "laptop", label: "Laptop for class?", type: "select", required: true, options: ["Yes", "No", "Sometimes"] },
  { name: "needs", label: "Any access or learning needs?" },
  { name: "group1", label: "First-choice group", type: "select", required: true, options: GROUPS },
  { name: "group2", label: "Second-choice group", type: "select", options: ["No second choice", ...GROUPS] },
  { name: "route", label: "Payment route", type: "select", required: true, options: [`Direct payment of the ${feeLabel(INTAKE.fees.tuition)} school fee`, "Partial scholarship", "Full scholarship"] },
  { name: "source", label: "How did you hear about us?" },
  { name: "goal", label: "What do you want to be able to do after this course? (up to 100 words)", type: "textarea", required: true },
  { name: "support", label: "Scholarship applicants: why do you need support, and what part can you pay yourself? (up to 100 words)", type: "textarea" },
  { name: "declTrue", label: "The information I have given is true and complete.", type: "consent", required: true },
  { name: "declFee", label: `I understand the ${feeLabel(INTAKE.fees.application)} application fee is non-refundable.`, type: "consent", required: true },
  { name: "consent", label: "I consent to GET Energy Trading Services processing my data to handle this application, as set out in the privacy policy.", type: "consent", required: true },
  { name: "publicity", label: "Optional: GET Academy may use photos or video of me from class in its publicity.", type: "consent" },
];

function Page() {
  const pay = INTAKE.payment;
  const doneBody = paymentReady()
    ? `Keep your Application ID. Pay the ${feeLabel(INTAKE.fees.application)} application fee to ${pay.accountName}, ${pay.bank}, ${pay.accountNumber}, and quote your Application ID. Nothing has been paid yet, and the Academy team confirms your payment by email.`
    : `Keep your Application ID. Nothing has been paid yet: the Academy team will email you how to pay the ${feeLabel(INTAKE.fees.application)} application fee. Pay only into a GET Energy Trading Services account, never a personal account.`;
  return (
    <Section tone="surface">
      <div className="mx-auto max-w-3xl">
        <SectionHeading page eyebrow={`January 2027 intake · application form · ${feeLabel(INTAKE.fees.application)}`} title={`Apply: ${INTAKE.title}`} body="Fill in the form below. You receive your Application ID on screen straight away, and the Academy team follows up by email with payment instructions and each later step." />
        <p className="mt-4 text-sm"><Link to="/training-certification/workplace" className="font-medium text-primary underline">Course details, groups and fees</Link> · <Link to="/policies/privacy" className="font-medium text-primary underline">Privacy policy</Link></p>
        <div className="mt-8">
          <AcademyForm kind="corporate" requestType="academy-application" fields={FIELDS} submitLabel="Submit application" serviceName={INTAKE_SERVICE_NAME} detailsExtra={INTAKE_MARK} refLabel="Application ID: " doneTitle="Application received" doneBody={doneBody} />
        </div>
        <p className="mt-6 text-xs leading-relaxed text-muted-foreground">Questions: <a className="underline" href={`mailto:${INTAKE.enquiries}`}>{INTAKE.enquiries}</a></p>
      </div>
    </Section>
  );
}
