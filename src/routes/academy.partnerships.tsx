import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { PartnershipsPage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/partnerships")({
  head: () => academyHead("/partnerships", "Partnerships", "Teach, sponsor or co-deliver practical training with GET Academy Africa: instructors, OEMs, universities, training institutions and sponsors."),
  component: () => <AcademyShell><PartnershipsPage /></AcademyShell>,
});
