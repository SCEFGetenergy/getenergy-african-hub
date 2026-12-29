import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { PrivacyPage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/privacy")({
  head: () => academyHead("/privacy", "Privacy notice", "How GET Academy Africa uses the details you give us, how long we keep them and your rights under the Nigeria Data Protection Act 2023."),
  component: () => <AcademyShell><PrivacyPage /></AcademyShell>,
});
