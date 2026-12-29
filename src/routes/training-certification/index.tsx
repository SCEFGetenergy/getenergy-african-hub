import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/training-certification/")({
  beforeLoad: () => { throw redirect({ href: "/academy", statusCode: 301 }); },
});
