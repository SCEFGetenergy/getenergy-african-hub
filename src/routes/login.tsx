import { createFileRoute } from "@tanstack/react-router";

// Page content is rendered by the site shell in __root (src/legacy); this route supplies its URL and metadata.
export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Log in | GET Energy" },
      { name: "description", content: "The link may be old or mistyped. Go to the homepage or choose a service." },
      { property: "og:title", content: "Log in | GET Energy" },
      { property: "og:url", content: "https://getenergy.ng/login" },
      { property: "og:description", content: "The link may be old or mistyped. Go to the homepage or choose a service." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/login" }],
  }),
  component: () => null,
});
