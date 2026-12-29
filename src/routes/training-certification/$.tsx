import { createFileRoute, redirect } from "@tanstack/react-router";
import { trainingRedirect } from "@/lib/academy-redirects";

// Retired Academy pages send visitors once to their GET Academy Africa equivalent.
export const Route = createFileRoute("/training-certification/$")({
  beforeLoad: ({ params }) => { throw redirect({ href: trainingRedirect(params._splat ?? ""), statusCode: 301 }); },
});
