import { createFileRoute } from "@tanstack/react-router";
import { AudiencePage, audienceHead } from "@/components/academy/AudiencePage";
import type { Field } from "@/components/academy/AcademyForm";
import photo from "@/assets/academy/photos/online.jpg.asset.json";

const TITLE = "GET Academy for Schools: Digital Skills and Green Careers";
const DESC = "Digital literacy, responsible AI, coding, robotics and STEM projects, career talks and teacher training for schools. Send an enquiry and receive a request reference.";

export const Route = createFileRoute("/training-certification/schools")({
  head: () => audienceHead("/training-certification/schools", TITLE, DESC),
  component: Page,
});

const FIELDS: Field[] = [
  { name: "organisation", label: "School", required: true },
  { name: "contact", label: "Contact name", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "phone", label: "Phone / WhatsApp", type: "tel", required: true },
  { name: "country", label: "Country" },
  { name: "interest", label: "Programme of interest", type: "select", required: true, options: ["Digital Learning & STEM", "Digital literacy", "Career talks", "Teacher training"] },
  { name: "participants", label: "Number of learners", type: "number" },
  { name: "comments", label: "Anything else we should know?", type: "textarea" },
];

function Page() {
  return (
    <AudiencePage
      eyebrow="For schools"
      title="GET Academy for schools"
      body="Build digital confidence and early green-career awareness with age-appropriate projects in digital literacy, responsible AI, coding, robotics and STEM."
      image={{ src: photo.url, alt: "Secondary-school students working at computers" }}
      cards={[
        { title: "Digital Learning & STEM", body: "Coding basics, computational thinking, electronics, data and sensors, robotics." },
        { title: "Career talks", body: "Solar, EV and green-business professionals explain their work to students." },
        { title: "Teacher training", body: "Train-the-Trainer so your teachers can deliver approved modules." },
      ]}
      note="Programmes for learners under 18 follow safeguarding and parental-consent rules agreed with each school. Content, dates and fees are agreed with each school before anything starts."
      form={{ heading: "Enquire for your school", fields: FIELDS, submitLabel: "Send school enquiry", serviceName: "GET Academy for Schools", doneTitle: "School enquiry received", doneBody: "Our training team will contact you to agree the programme, learners, dates and safeguarding arrangements." }}
    />
  );
}
