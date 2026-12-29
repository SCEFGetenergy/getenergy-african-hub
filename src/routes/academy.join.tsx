import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { JoinPage } from "@/components/academy-africa/pages";
import { academyHead, interestLabel } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/join")({
  validateSearch: (search: Record<string, unknown>): { interest?: string; kind?: "webinar" } => {
    const interest = typeof search["interest"] === "string" && interestLabel(search["interest"]) ? search["interest"] : undefined;
    return { ...(interest ? { interest } : {}), ...(search["kind"] === "webinar" ? { kind: "webinar" as const } : {}) };
  },
  head: () => academyHead("/join", "Join the waiting list", "Join the free GET Academy Africa waiting list and be first to hear when registration, dates, venue and fees are confirmed."),
  component: Join,
});

function Join() {
  const { interest, kind } = Route.useSearch();
  return <AcademyShell><JoinPage interest={interest ?? ""} webinar={kind === "webinar"} /></AcademyShell>;
}
