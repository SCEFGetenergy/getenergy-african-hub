import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { WorkplacePage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/workplace")({
  head: () => academyHead("/workplace", "Workplace Productivity Academy", "From individual effectiveness to organisational excellence: Basic Workplace Productivity Essentials waiting list, a proposed four-level professional pathway and industry specialisations."),
  component: () => <AcademyShell><WorkplacePage /></AcademyShell>,
});
