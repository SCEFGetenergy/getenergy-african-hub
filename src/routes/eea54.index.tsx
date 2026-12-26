import { createFileRoute, redirect } from "@tanstack/react-router";

// The marketplace front page lives at /energy-ecommerce; /eea54/* holds its category, product and store pages.
export const Route = createFileRoute("/eea54/")({
  beforeLoad: () => {
    throw redirect({ to: "/energy-ecommerce", statusCode: 301 });
  },
});
