import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { AboutPage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/about")({
  head: () => academyHead("/about", "About us", "GET Academy Africa is an emerging skills development and industry training platform, a subsidiary of GET Energy Trading Services Ltd, with a staged roadmap."),
  component: () => <AcademyShell><AboutPage /></AcademyShell>,
});
