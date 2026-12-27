import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { BatteryCharging, PlugZap, Zap } from "lucide-react";
import { AutoShell, Faq, green, h1, h2, h3, Pills, wrap } from "@/components/auto/AutoShell";
import { AutoForm } from "@/components/auto/QuoteForm";
import { Button } from "@/components/ui/button";
import { CHARGERS } from "@/lib/auto";
import { jumpTo, useHashScroll } from "@/lib/use-hash-scroll";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auto/chargers")({
  head: () => ({ meta: [{ title: "EV chargers for homes, offices and fleets | GET AUTO" }, { name: "description", content: "AC and DC chargers and battery storage. Pick a size, tell us the site and get a written price." }], links: [{ rel: "canonical", href: "https://getenergy.ng/auto/chargers" }] }),
  component: Chargers,
});
const TYPES = ["All", "AC", "DC", "Storage"] as const, ICON = { AC: PlugZap, DC: Zap, Storage: BatteryCharging };

function Chargers() {
  useHashScroll();
  const [type, setType] = useState<(typeof TYPES)[number]>("All"), [km, setKm] = useState(60), [pick, setPick] = useState("");
  const hours = Math.max(1, Math.ceil((km * 16) / 100 / 7));
  return (
    <AutoShell>
      <section className="hero-surface"><div className="mx-auto grid max-w-[1500px] lg:min-h-[400px] lg:grid-cols-[1fr_1.15fr]"><img src="/__l5e/assets-v1/60037cbc-39de-45f9-a850-1aa18e34bedb/showcase-electric-cars.jpg" alt="Electric cars at a charging station" width={1100} height={627} fetchPriority="high" className="aspect-[16/10] size-full object-cover lg:order-2 lg:aspect-auto" /><div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:pr-10 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"><h1 className={cn(h1, "text-primary-foreground!")}>Charge at home, at work or on the road</h1><p className="mt-3! text-lg text-primary-foreground/90">Tell us the place and the number of cars. A site check confirms what your power supply can run.</p><div className="mt-6"><Button size="lg" className={green} onClick={() => jumpTo("quote")}>Get a charger price</Button></div></div></div></section>
      <section className={cn(wrap, "py-12")}><h2 className={h2}>Pick a size</h2><div className="mt-5"><Pills label="Charger type" options={TYPES} value={type} onChange={setType} names={{ All: "All", AC: "AC, home and work", DC: "DC, fast charging", Storage: "Battery storage" }} /></div>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{CHARGERS.filter((c) => type === "All" || c.group === type).map((c) => { const Icon = ICON[c.group]; return <li key={c.name} className="flex flex-col rounded-xl border border-border bg-card p-5"><Icon className="size-8 text-brand-green" aria-hidden="true" /><h3 className={cn(h3, "mt-3!")}>{c.name}</h3><p className="mt-1! mb-4! flex-1 text-muted-foreground">{c.use}. {c.note}.</p><Button variant="outline" className="min-h-11 self-start" onClick={() => { setPick(c.name); jumpTo("quote"); }}>Get a price<span className="sr-only"> for the {c.name}</span></Button></li>; })}</ul></section>
      <section className="bg-surface py-12"><div className={cn(wrap, "max-w-3xl!")}><h2 className={h2}>How long does a daily charge take?</h2><label className="mt-5 block font-medium">Km you drive in a day: <strong className="tabular-nums">{km}</strong><input id="ch-km" type="range" min={10} max={300} step={10} value={km} onChange={(e) => setKm(Number(e.target.value))} className="mt-2 h-11 w-full accent-primary" /></label><p aria-live="polite" className="mt-2! text-lg">About <strong className="text-3xl text-primary tabular-nums">{hours} hour{hours === 1 ? "" : "s"}</strong> on a 7 kW home charger.</p><p className="mt-2! text-sm text-muted-foreground">An estimate, using 16 kWh for 100 km. Your car and power supply change the time.</p></div></section>
      <section id="quote" className="mx-auto max-w-3xl scroll-mt-36 px-4 py-12 sm:px-6"><AutoForm key={pick} kind="auto-charger" title="Get a charger price" about={pick || "EV charger"} submit="Send my request" fields={[
        ...(pick ? [] : [{ name: "charger", label: "Charger", options: [...CHARGERS.map((c) => c.name), "Advise me"], required: true, wide: true }]),
        { name: "site", label: "Where is it for?", options: ["Home", "Estate", "Office", "Hotel, mall or hospital", "Fleet yard", "Public station"], required: true }, { name: "place", label: "City and state", required: true }, { name: "cars", label: "Cars a day (optional)", type: "number" }, { name: "more", label: "About the power supply (optional)", type: "textarea", wide: true },
      ]} /><p className="mt-4! text-sm">Own a property that could host a public station? <Link to="/solutions/$slug" params={{ slug: "ev-charging" }} className="font-semibold text-primary underline">Offer your site</Link>.</p></section>
      <Faq items={[["AC or DC?", "AC is slower and suits overnight parking. DC is faster and suits busy sites and fleets."], ["Can my home power run a charger?", "A site check confirms it. Weak supply may need a smaller charger, solar or battery storage."], ["Do you install it?", "Installation is arranged with our technical partners and priced in your quote."]]} />
    </AutoShell>
  );
}
