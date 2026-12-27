import { createFileRoute, redirect } from "@tanstack/react-router";

/** Old conversation links keep working under the assistant's new address. */
export const Route = createFileRoute("/sophia/$threadId")({ beforeLoad: ({ params }) => { throw redirect({ to: "/damilola/$threadId", params: { threadId: params.threadId }, replace: true }); } });
