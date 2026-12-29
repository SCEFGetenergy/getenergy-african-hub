import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { WorkplacePage } from "@/components/academy-africa/pages";
import { academyHead } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/workplace")({
  head: () => academyHead("/workplace", "Basic Workplace Productivity Essentials", "16 practical workplace skills in 4 weeks for graduates, job seekers, NYSC corps members, employees and entrepreneurs. Join the free waiting list."),
  component: () => <AcademyShell><WorkplacePage /></AcademyShell>,
});
