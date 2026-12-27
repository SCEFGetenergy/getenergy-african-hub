import { createFileRoute } from "@tanstack/react-router";

// Page content is rendered by the site shell in __root (src/legacy); this route supplies its URL and metadata.
export const Route = createFileRoute("/faq")({
  head: () => ({
    meta: [
      { title: "FAQ | GET Energy" },
      { name: "description", content: "Answers about GET Energy services, requests, payments and what happens after you contact us." },
      { property: "og:title", content: "FAQ | GET Energy" },
      { property: "og:url", content: "https://getenergy.ng/faq" },
      { property: "og:description", content: "Answers about GET Energy services, requests, payments and what happens after you contact us." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/faq" }],
  }),
  component: () => null,
});
