import { createFileRoute, redirect } from "@tanstack/react-router";

// The former Academy student portal (dashboard, applications, exams, sign-in) was retired for the Phase One site.
export const Route = createFileRoute("/academy/$")({
  beforeLoad: ({ params }) => {
    const to = params._splat === "login" || params._splat === "register" ? "/login" : "/academy";
    throw redirect({ href: to, statusCode: 301 });
  },
});
