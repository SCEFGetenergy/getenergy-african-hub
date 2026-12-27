import { createFileRoute, redirect } from "@tanstack/react-router";

/** The assistant's old address. */
export const Route = createFileRoute("/sophia/")({ beforeLoad: () => { throw redirect({ to: "/damilola", replace: true }); } });
