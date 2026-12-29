import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { CorporatePage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/corporate")({
  head: () => academyHead("/corporate", "Corporate training", "Request practical skills training for your staff, members or programme beneficiaries. GET Academy Africa replies with a proposal."),
  component: () => <AcademyShell><CorporatePage /></AcademyShell>,
});
