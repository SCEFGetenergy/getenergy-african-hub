import { useEffect, useRef } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createSophiaThread, listSophiaThreads } from "@/lib/sophia.functions";
import { getVisitorToken } from "@/lib/sophia/visitor";
import { SophiaAvatar } from "@/components/sophia/SophiaAvatar";

export const Route = createFileRoute("/damilola/")({
  head: () => ({
    meta: [
      { title: "Ask Damilola | GET Energy Intelligent Energy Assistant" },
      { name: "description", content: "Damilola helps you find the right GET Energy solution, request a quotation, register for training or get customer support." },
      { property: "og:title", content: "Ask Damilola | GET Energy" },
      { property: "og:url", content: "https://getenergy.ng/damilola" },
      { property: "og:description", content: "GET Energy's intelligent energy assistant for solutions, training and customer support." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/damilola" }],
  }),
  component: SophiaIndex,
});

function SophiaIndex() {
  const navigate = useNavigate();
  const list = useServerFn(listSophiaThreads);
  const create = useServerFn(createSophiaThread);
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const token = getVisitorToken();
    (async () => {
      const threads = await list({ data: { token } });
      const id = threads[0]?.id ?? (await create({ data: { token } }));
      navigate({ to: "/damilola/$threadId", params: { threadId: id }, replace: true });
    })().catch(() => {});
  }, [list, create, navigate]);

  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3 text-muted-foreground">
      <SophiaAvatar className="size-12 animate-pulse" />
      <p>Opening Damilola…</p>
    </div>
  );
}
