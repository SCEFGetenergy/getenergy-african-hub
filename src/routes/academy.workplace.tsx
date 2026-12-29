import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { WorkplacePage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/workplace")({
  head: () => academyHead("/workplace", "Workplace Productivity Academy", "From individual effectiveness to organisational excellence: Waiting lists for Basic Workplace Productivity Essentials and all four proposed professional levels, plus industry specialisations."),
  component: () => <AcademyShell><WorkplacePage /></AcademyShell>,
});
