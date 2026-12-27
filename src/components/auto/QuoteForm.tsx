import { useState, type FormEvent } from "react";
import { Minus, Plus, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { SendPanel } from "@/components/site/SendPanel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { makeReference } from "@/lib/enquiry";
import { PRIVACY_LINE } from "@/lib/requests";
import { today, useMyList, useSent } from "@/lib/auto";
import { green, h2, h3, input } from "./AutoShell";

export function QtyList() {
  const { items, qty, remove } = useMyList();
  return (
    <ul className="divide-y divide-border border-y border-border">{items.map((i) => (
      <li key={i.name} className="flex flex-wrap items-center gap-2 py-3"><span className="min-w-32 flex-1 font-semibold">{i.name}</span>
        <Button type="button" variant="outline" className="size-11" aria-label={`One fewer ${i.name}`} disabled={i.qty < 2} onClick={() => qty(i.name, i.qty - 1)}><Minus className="size-4" /></Button>
        <span className="w-10 text-center tabular-nums" aria-label={`${i.qty} of ${i.name}`}>{i.qty}</span>
        <Button type="button" variant="outline" className="size-11" aria-label={`One more ${i.name}`} onClick={() => qty(i.name, i.qty + 1)}><Plus className="size-4" /></Button>
        <Button type="button" variant="ghost" className="size-11" aria-label={`Remove ${i.name}`} onClick={() => remove(i.name)}><X className="size-4" /></Button></li>
    ))}</ul>
  );
}

type Field = { name: string; label: string; type?: string; options?: string[]; required?: boolean; wide?: boolean; min?: string; auto?: string };
const CONTACT: Field[] = [
  { name: "name", label: "Full name", required: true, auto: "name" }, { name: "phone", label: "Phone or WhatsApp", type: "tel", required: true, auto: "tel" },
  { name: "email", label: "Email (optional)", type: "email", auto: "email" }, { name: "company", label: "Company (optional)", auto: "organization" },
];

/** One form for car, fleet, charger and test drive requests. Each is saved for the team and kept in the visitor's portal. */
export function AutoForm({ kind, title, intro, about, lines = [], fields, submit, useList }: { kind: string; title: string; intro?: string; /** What the request is about; also its name in the portal. */ about: string; lines?: string[]; fields: Field[]; submit: string; useList?: boolean }) {
  const { items } = useMyList();
  const [, keep] = useSent("getauto:sent");
  const [sent, setSent] = useState<{ ref: string; lines: string[]; subject: string } | null>(null);
  const [error, setError] = useState("");
  const all = [...fields, ...CONTACT];
  const [v, setV] = useState<Record<string, string>>({});
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const val = (k: string) => (v[k] ?? "").trim();
    const miss = all.find((f) => f.required && !val(f.name));
    const bad = miss ? `${miss.label} is needed.` : val("phone").replace(/\D/g, "").length < 10 ? "Enter a phone number we can call." : val("email") && !/^\S+@\S+\.\S+$/.test(val("email")) ? "Check the email address." : all.find((f) => f.min && val(f.name) && val(f.name) < f.min) ? "Choose today or a later day." : "";
    setError(bad);
    if (bad) { document.getElementById(`af-${miss?.name ?? (bad.includes("email") ? "email" : bad.includes("day") ? "day" : "phone")}`)?.focus(); return; }
    const cars = useList ? items.map((i) => `Vehicle: ${i.qty} × ${i.name}`) : [];
    const ref = makeReference(), subject = useList && items.length ? `GET AUTO quote: ${items.length === 1 ? items[0]!.name : `${items.reduce((n, i) => n + i.qty, 0)} vehicles`}` : about;
    const out = [...(useList && items.length ? cars : [`About: ${about}`]), ...lines, ...all.filter((f) => val(f.name)).map((f) => `${f.label.replace(" (optional)", "")}: ${val(f.name)}`)];
    keep((p) => [{ ref, date: today(), title: subject, lines: out.filter((l) => !/^(Full name|Phone|Email|Company)/.test(l)) }, ...p].slice(0, 50));
    setSent({ ref, lines: out, subject });
  }
  if (sent) return <div><SendPanel kind={kind} subject={sent.subject.slice(0, 200)} reference={sent.ref} lines={sent.lines} onEdit={() => setSent(null)} onSaved={(real) => keep((p) => p.map((x) => (x.ref === sent.ref ? { ...x, ref: real } : x)))} /><p className="mt-3! text-sm">Find it later in <Link to="/auto/portal" search={{ tab: "requests" }} className="font-semibold text-primary underline">your portal</Link>.</p></div>;
  const field = (f: Field) => (
    <div key={f.name} className={f.wide ? "sm:col-span-2" : undefined}><Label htmlFor={`af-${f.name}`}>{f.label}</Label><div className="mt-1.5">
      {f.options ? <select id={`af-${f.name}`} className={input} value={v[f.name] ?? ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })}><option value="">Select</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
        : f.type === "textarea" ? <Textarea id={`af-${f.name}`} rows={3} maxLength={2000} value={v[f.name] ?? ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} />
          : <Input id={`af-${f.name}`} type={f.type ?? "text"} min={f.min} maxLength={255} autoComplete={f.auto} className="h-11" value={v[f.name] ?? ""} onChange={(e) => setV({ ...v, [f.name]: e.target.value })} />}
    </div></div>
  );
  return (
    <form onSubmit={onSubmit} noValidate className="rounded-2xl border border-border bg-card p-5 card-elevated sm:p-7">
      <h2 className={h2}>{title}</h2>{intro ? <p className="mt-2! text-muted-foreground">{intro}</p> : null}
      {useList && items.length ? <div className="mt-5"><h3 className={h3}>Vehicles in this request</h3><div className="mt-2"><QtyList /></div></div> : null}
      {lines.length ? <ul className="mt-5 space-y-1 rounded-lg bg-surface p-4 text-sm">{lines.map((l) => <li key={l}>{l}</li>)}</ul> : null}
      <div className="mt-5 grid gap-4 sm:grid-cols-2">{all.map(field)}</div>
      {error ? <p role="alert" className="mt-4! text-sm font-medium text-destructive">{error}</p> : null}
      <Button type="submit" size="lg" className={`mt-5 w-full ${green}`}>{submit}</Button>
      <p className="mt-3! text-xs text-muted-foreground">{PRIVACY_LINE} <Link to="/policies/privacy" className="underline">Privacy notice</Link></p>
    </form>
  );
}
export const QUOTE_FIELDS: Field[] = [
  { name: "buyer", label: "Buying for", options: ["Myself or family", "A company or fleet", "Government or institution"], required: true },
  { name: "place", label: "Deliver to (city and state)", required: true },
  { name: "terms", label: "Price you want", options: ["Collected in Lagos", "Delivered to me", "Duty paid at Lagos Port", "Advise me"] },
  { name: "when", label: "When do you need it?", options: ["As soon as possible", "Within 3 months", "Later this year", "Just checking prices"] },
  { name: "more", label: "Anything else? (optional)", type: "textarea", wide: true },
];
export function QuoteForm({ about = "A vehicle or fleet", title = "Request a quote", lines, useList = true }: { about?: string; title?: string; lines?: string[]; useList?: boolean }) {
  return <AutoForm kind="auto-quote" title={title} intro="We reply with a written price, the delivery date and the warranty terms." about={about} {...(lines ? { lines } : {})} fields={QUOTE_FIELDS} submit="Send my request" useList={useList} />;
}
