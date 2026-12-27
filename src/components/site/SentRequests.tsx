import { useState } from "react";
import { Button } from "@/components/ui/button";
import { whatsappLink } from "@/lib/enquiry";
import { niceDate, useSent } from "@/lib/auto";

/** Requests sent from this browser. Removing one here does not cancel it with the team. */
export function SentRequests({ store, empty }: { store: "getauto:sent" | "getacademy:sent"; empty: React.ReactNode }) {
  const [list, update] = useSent(store), [drop, setDrop] = useState("");
  if (!list.length) return <>{empty}</>;
  return (
    <ul className="grid gap-4 lg:grid-cols-2">{list.map((r) => (
      <li key={r.ref} className="rounded-xl border border-border bg-card p-5"><p className="flex flex-wrap justify-between gap-2 text-sm text-muted-foreground"><span className="font-mono">{r.ref}</span><span>{niceDate(r.date)}</span></p><h3 className="mt-1! text-lg! font-bold normal-case!">{r.title}</h3>
        <ul className="mt-2 space-y-0.5 text-sm">{r.lines.map((l, i) => <li key={i} className="break-words">{l}</li>)}</ul>
        <div className="mt-4 flex flex-wrap gap-2"><Button asChild variant="outline" className="min-h-11"><a target="_blank" rel="noopener noreferrer" href={whatsappLink(`Hello GET Energy, please update me on my request ${r.ref}: ${r.title}.`)}>Ask for an update</a></Button>
          {drop === r.ref ? <><Button variant="destructive" className="min-h-11" onClick={() => update((v) => v.filter((x) => x.ref !== r.ref))}>Yes, remove it</Button><Button variant="ghost" className="min-h-11" onClick={() => setDrop("")}>Keep</Button></> : <Button variant="ghost" className="min-h-11" onClick={() => setDrop(r.ref)}>Remove from this list</Button>}</div></li>
    ))}</ul>
  );
}
