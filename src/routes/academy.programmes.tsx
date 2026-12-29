import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { ProgrammesPage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/programmes")({
  head: () => academyHead("/programmes", "Programmes", "Five skills categories launched in stages: workplace productivity, AI and digital, business, green energy and mobility, and HSE and ESG. Join the waiting list free."),
  component: () => <AcademyShell><ProgrammesPage /></AcademyShell>,
});
