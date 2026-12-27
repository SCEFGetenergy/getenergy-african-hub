import { createFileRoute } from "@tanstack/react-router";

// Page content is rendered by the site shell in __root (src/legacy); this route supplies its URL and metadata.
export const Route = createFileRoute("/technology")({
  head: () => ({
    meta: [
      { title: "Technology | GET Energy" },
      { name: "description", content: "The systems connecting customers, energy assets, suppliers and payments across GET Energy and Energy E-Commerce Africa (EEA54)." },
      { property: "og:title", content: "Technology | GET Energy" },
      { property: "og:url", content: "https://getenergy.ng/technology" },
      { property: "og:description", content: "The systems connecting customers, energy assets, suppliers and payments across GET Energy and Energy E-Commerce Africa (EEA54)." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/technology" }],
  }),
  component: () => null,
});
