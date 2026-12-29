import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { HomePage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/")({
  head: () => academyHead("", "Practical skills for Africa's evolving economy", "GET Academy Africa, a subsidiary of GET Energy Trading Services Ltd, builds practical workplace, digital, entrepreneurial and technical skills. Join the waiting list for Basic Workplace Productivity Essentials."),
  component: () => <AcademyShell><HomePage /></AcademyShell>,
});
