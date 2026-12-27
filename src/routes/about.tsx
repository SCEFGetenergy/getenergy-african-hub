import { createFileRoute } from "@tanstack/react-router";

// Page content is rendered by the site shell in __root (src/legacy); this route supplies its URL and metadata.
export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About GET Energy | Energy for Today. Cleaner Opportunities for Tomorrow." },
      { name: "description", content: "Built on commercial fuel supply and electricity access since 2023, GET Energy is engineering a practical transition toward cleaner mobility, smarter power and green energy." },
      { property: "og:title", content: "About GET Energy | Energy for Today. Cleaner Opportunities for Tomorrow." },
      { property: "og:url", content: "https://getenergy.ng/about" },
      { property: "og:description", content: "Built on commercial fuel supply and electricity access since 2023, GET Energy is engineering a practical transition toward cleaner mobility, smarter power and green energy." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/about" }],
  }),
  component: () => null,
});
