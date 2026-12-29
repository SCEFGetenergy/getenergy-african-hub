import { createFileRoute, redirect } from "@tanstack/react-router";

// Merged into the GET Academy Africa pages; kept as a one-hop permanent redirect for old links.
export const Route = createFileRoute("/training")({
  beforeLoad: () => {
    throw redirect({ href: "/academy", statusCode: 301 });
  },
});
