import { createFileRoute } from "@tanstack/react-router";
import { AudiencePage, audienceHead } from "@/components/academy/AudiencePage";
import { Section, SectionHeading } from "@/components/site/ui-bits";
import type { Field } from "@/components/academy/AcademyForm";
import photo from "@/assets/academy/photos/centres.jpg.asset.json";

const TITLE = "Become a GET Academy Training Centre, Instructor or Assessor";
const DESC = "How training centres, practical hosts, examination centres, instructors and assessors apply for approval with GET Academy. Send an enquiry and receive a request reference.";

export const Route = createFileRoute("/training-certification/training-centres")({
  head: () => audienceHead("/training-certification/training-centres", TITLE, DESC),
  component: Page,
});

const ROLES = ["Training centre", "Practical training partner", "Examination centre", "Combined training and examination centre", "Instructor / facilitator", "Assessor / invigilator", "Corporate train-the-trainer"];

const FIELDS: Field[] = [
  { name: "organisation", label: "Organisation or full name", required: true },
  { name: "contact", label: "Contact name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone / WhatsApp", type: "tel", required: true },
  { name: "country", label: "Country" },
  { name: "city", label: "City / site" },
  { name: "role", label: "Applying as", type: "select", required: true, options: ROLES },
  { name: "access", label: "Who would you train?", type: "select", options: ["Public bookings", "Our students", "Our employees", "Referred cohorts", "Not sure yet"] },
  { name: "modules", label: "Courses or modules you want to deliver", type: "textarea", required: true },
];

const STEPS = [
  ["Submit an enquiry", "Identify the organisation, venue, candidate group and proposed modules."],
  ["Provide evidence", "Document facilities, accessibility, equipment, staff qualifications and any external authorisations you wish to claim."],
  ["Demonstrate readiness", "GET Academy reviews the documents and may request a site review, observed class or trial examination."],
  ["Receive a written decision", "The approval names the centre, delivery mode, modules, access rules, authorised activities and validity period."],
  ["Maintain approval", "Report changes or incidents and submit evidence for renewal. Scope can be restricted or suspended."],
] as const;

const DUTIES = [
  ["Training and candidate support", "Register eligible learners, confirm fees and requirements, provide current materials and practice resources, and keep attendance and support records."],
  ["Examinations and records", "Confirm eligibility and identity, provide agreed accommodations, use authorised invigilators and assessors, safeguard materials, and submit results for independent review."],
  ["Programme scope", "Deliver only the approved modules and practical tasks, and state the certificate issuer and assessment requirements."],
  ["Public or internal access", "Show whether the centre accepts public bookings or serves students, employees or referred cohorts only."],
] as const;

function Page() {
  return (
    <AudiencePage
      eyebrow="Training providers"
      title="Centres, instructors and assessors"
      body="GET Academy is developing a network of training centres, practical hosts, examination centres, instructors and assessors. Every role is approved for a named scope, location and period."
      image={{ src: photo.url, alt: "Learners in workwear in a training workshop" }}
      cards={[
        { title: "Training centre", body: "Run approved courses for public, student, staff or referred cohorts at your site." },
        { title: "Practical training partner", body: "Host supervised practical days with real equipment and a qualified practical trainer." },
        { title: "Examination centre", body: "Run authorised assessments with identity checks, invigilation and incident reporting." },
        { title: "Instructor or facilitator", body: "Apply for named modules; teach assigned cohorts after an observed session." },
        { title: "Assessor or invigilator", body: "Assess or invigilate within your authorised scope. Assessors never mark cohorts they taught alone." },
        { title: "Corporate train-the-trainer", body: "Prepare your own staff to deliver GET Academy modules inside your company." },
      ]}
      note="The network is being built: no centre, instructor or assessor is approved or listed yet. An enquiry does not change any approval status. Approval applies within the GET Academy scheme only; no ICDL affiliation or external accreditation is claimed."
      form={{ heading: "Apply or enquire", fields: FIELDS, submitLabel: "Send centre enquiry", serviceName: "GET Academy Training Centre or Instructor Enquiry", doneTitle: "Centre enquiry received", doneBody: "Our training team will contact you about documents, site review and the scope you asked for. This enquiry is not an approval." }}
    >
      <Section tone="surface" id="standards">
        <SectionHeading eyebrow="Centre standards" title="How approval works" body="Training approval, examination approval and award decisions are kept separate." />
        <ol className="mt-8 grid gap-4 md:grid-cols-5">
          {STEPS.map(([t, b], i) => (
            <li key={t} className="rounded-2xl border border-border bg-card p-4">
              <span className="text-xs font-semibold text-brand-green">Step {i + 1}</span>
              <h3 className="mt-1 text-base font-semibold text-brand-deep">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
            </li>
          ))}
        </ol>
      </Section>
      <Section>
        <SectionHeading eyebrow="Centre standards" title="Centre responsibilities" />
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {DUTIES.map(([t, b]) => (
            <article key={t} className="rounded-2xl border border-border bg-surface p-5">
              <h3 className="text-base font-semibold text-brand-deep">{t}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{b}</p>
            </article>
          ))}
        </div>
      </Section>
    </AudiencePage>
  );
}
