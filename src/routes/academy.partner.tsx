import { createFileRoute } from "@tanstack/react-router";
import { AcademyShell } from "@/components/academy-africa/AcademyShell";
import { PartnerPage } from "@/components/academy-africa/pages";
import { academyHead, PARTNER_KINDS } from "@/lib/academy-africa";

export const Route = createFileRoute("/academy/partner")({
  validateSearch: (search: Record<string, unknown>): { as?: string } => {
    const as = PARTNER_KINDS.find((p) => p[0] === search["as"])?.[0];
    return as ? { as } : {};
  },
  head: () => academyHead("/partner", "Partner with us", "Apply to teach, become a guest instructor, OEM, academic, delivery or certification partner, or sponsor skills and scholarships with GET Academy Africa."),
  component: Partner,
});

function Partner() {
  const { as } = Route.useSearch();
  return <AcademyShell><PartnerPage as={as ?? "teach"} /></AcademyShell>;
}
