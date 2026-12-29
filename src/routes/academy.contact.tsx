import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { ContactPage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/contact")({
  head: () => academyHead("/contact", "Contact", "Contact GET Academy Africa about programmes, partnerships or training for your organisation, by email, WhatsApp or the contact form."),
  component: () => <AcademyShell><ContactPage /></AcademyShell>,
});
