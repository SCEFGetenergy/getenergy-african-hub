import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { ScholarshipPage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/scholarship")({
  head: () => academyHead("/scholarship", "Scholarship interest", "No GET Academy Africa scholarships are open yet. Register your interest and we will tell you when a funded place opens and how to apply."),
  component: () => <AcademyShell><ScholarshipPage /></AcademyShell>,
});
