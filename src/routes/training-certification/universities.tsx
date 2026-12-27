import { createFileRoute } from "@tanstack/react-router";
import { AudiencePage, audienceHead } from "@/components/academy/AudiencePage";
import type { Field } from "@/components/academy/AcademyForm";
import photo from "@/assets/academy/photos/institutions.jpg.asset.json";

const TITLE = "GET Academy for Universities and Colleges";
const DESC = "Embed green and digital modules in study programmes, run graduate skills cohorts, or host practical assessment. Send an enquiry and receive a request reference.";

export const Route = createFileRoute("/training-certification/universities")({
  head: () => audienceHead("/training-certification/universities", TITLE, DESC),
  component: Page,
});

const FIELDS: Field[] = [
  { name: "organisation", label: "Institution", required: true },
  { name: "contact", label: "Contact name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone / WhatsApp", type: "tel", required: true },
  { name: "country", label: "Country" },
  { name: "interest", label: "Interest", type: "select", required: true, options: ["Embedded modules", "Graduate cohort", "Host practicals or exams", "Joint course or award"] },
  { name: "comments", label: "Tell us about your students and programmes", type: "textarea" },
];

function Page() {
  return (
    <AudiencePage
      eyebrow="For universities & colleges"
      title="GET Academy for universities and colleges"
      body="Embed green and digital modules in study programmes, run graduate skills cohorts, host practical assessment, or co-develop a jointly issued course."
      image={{ src: photo.url, alt: "Students in lab coats working together in a laboratory" }}
      cards={[
        { title: "Embedded modules", body: "Add short courses to existing programmes, with each module result recorded for the learner." },
        { title: "Graduate cohorts", body: "Job-ready courses and career programmes for final-year students and graduates." },
        { title: "Host or co-award", body: "Host practicals or exams, or issue a joint award under a formal agreement." },
      ]}
      note="A joint course or award exists only under a signed agreement with the institution. No institution is currently listed as a partner."
      form={{ heading: "Enquire for your institution", fields: FIELDS, submitLabel: "Send institution enquiry", serviceName: "GET Academy for Universities and Colleges", doneTitle: "Institution enquiry received", doneBody: "Our training team will contact you to discuss modules, cohorts and any agreement needed." }}
    />
  );
}
