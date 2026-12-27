import { createFileRoute } from "@tanstack/react-router";
import { PortalApp } from "@/components/academy/app/PortalApp";
import { TABS, type PortalTab } from "@/components/academy/app/ui";

const TITLE = "GET Academy Portal: Apply, Track, Practise | GET Energy";
const DESC = "Apply to the January 2027 Workplace Productivity intake in 3 steps, follow your application, try a practice test and get instant answers on fees, dates and refunds.";

export const Route = createFileRoute("/academy/")({
  validateSearch: (search: Record<string, unknown>): { tab?: PortalTab } => {
    const tab = TABS.find((t) => t === search["tab"]);
    return tab && tab !== "home" ? { tab } : {};
  },
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESC },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESC },
      { property: "og:url", content: "https://getenergy.ng/academy" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/academy" }],
  }),
  component: Portal,
});

function Portal() {
  const { tab } = Route.useSearch();
  return <PortalApp tab={tab ?? "home"} />;
}
