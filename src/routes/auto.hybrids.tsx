import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Fuel, PlugZap } from "lucide-react";
import { AutoShell, green, h1, h2, h3, wrap } from "@/components/auto/AutoShell";
import { QuoteForm } from "@/components/auto/QuoteForm";
import { Button } from "@/components/ui/button";
import { BAIC_RANGE, BODY_LABEL, OTHER, priceOf, type Vehicle } from "@/lib/auto";
import { jumpTo, useHashScroll } from "@/lib/use-hash-scroll";
import { cn } from "@/lib/utils";

const TITLE = "Compare hybrid and plug-in hybrid cars | GET AUTO";
const DESCRIPTION = "Compare GET AUTO hybrid and plug-in hybrid models, published prices, charging needs and written-quote options.";

export const Route = createFileRoute("/auto/hybrids")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
    links: [{ rel: "canonical", href: "https://getenergy.ng/auto/hybrids" }],
  }),
  component: Hybrids,
});

const isHybrid = (v: Vehicle) => v.power.includes("Hybrid") || v.power.includes("Plug-in hybrid");
const MAIN = BAIC_RANGE.filter(isHybrid);
const TO_ORDER = OTHER.filter(isHybrid);

function charging(v: Vehicle) {
  const hybrid = v.power.includes("Hybrid"), plugIn = v.power.includes("Plug-in hybrid"), electric = v.power.includes("EV");
  if (v.id === "baic-b60e") return "External charging, with a petrol range extender. Confirm the plug and charging time in your quote.";
  if (v.id === "wuling-darion") return "Plug-in: external charging, a 20.5 kWh battery and 125 km electric range. Electric version: charging only.";
  if (v.id === "wuling-eksion") return "Plug-in: external charging, a 20.5 kWh battery and petrol backup. Electric version: charging only.";
  if (v.id === "stelato-s9" || v.id === "stelato-s9t") return "Range-extender version: external charging, a 37 or 53.4 kWh battery and petrol backup. Electric version: charging only.";
  if (hybrid && plugIn) return electric ? "Hybrid: no plug. Plug-in and electric versions: external charging." : "Hybrid: no plug. Plug-in hybrid: external charging with petrol backup.";
  if (plugIn) return electric ? "Plug-in hybrid: external charging with petrol backup. Electric version: charging only." : "Charge at home, work or a compatible public charger; petrol backup for longer journeys.";
  return "No plug needed. This self-charging hybrid uses petrol.";
}

function ModelRows({ models, onQuote }: { models: Vehicle[]; onQuote: (name: string) => void }) {
  return <ul className="mt-5 space-y-4">{models.map((v) => {
    const price = priceOf(v);
    return <li key={v.id} className="rounded-xl border border-border bg-card">
      <div className="grid gap-5 p-5 md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.9fr)_minmax(0,1.4fr)_auto] md:items-center">
        <div className="min-w-0"><h3 className={h3}><Link to="/auto/$id" params={{ id: v.id }} className="hover:underline">{v.name}</Link></h3><p className="mt-1! text-sm text-muted-foreground">{v.kind ?? BODY_LABEL[v.body]}</p><p className="mt-2! text-sm font-medium">{v.power.map((p) => p === "EV" ? "Electric" : p).join(" · ")}</p></div>
        <div><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Published price</span>{price ? <p className="mt-1!"><strong className="text-xl text-primary tabular-nums">{price.amount}</strong><span className="block text-sm text-muted-foreground">{price.note}</span></p> : <p className="mt-1! font-semibold text-primary">Written quote</p>}</div>
        <div><span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Charging need</span><p className="mt-1! text-sm">{charging(v)}</p></div>
        <Button asChild variant={price ? "outline" : "default"} className={cn("min-h-11 md:w-36", !price && green)}><Link to="/auto/hybrids" hash="quote" onClick={() => onQuote(v.name)}>Request a quote<span className="sr-only"> for {v.name}</span></Link></Button>
      </div>
    </li>;
  })}</ul>;
}

function Hybrids() {
  useHashScroll();
  const [pick, setPick] = useState("");
  const onQuote = (name: string) => { setPick(name); jumpTo("quote"); };
  return <AutoShell>
    <section className="hero-surface"><div className={cn(wrap, "py-14 sm:py-20")}><p className="text-sm font-semibold uppercase tracking-wide text-brand-green-soft">GET AUTO comparison</p><h1 className={cn(h1, "mt-3! max-w-3xl text-primary-foreground!")}>Hybrid or plug-in hybrid?</h1><p className="mt-4! max-w-2xl text-lg text-primary-foreground/90">Compare the models available through GET AUTO, their published prices and what charging each one needs.</p><div className="mt-6 flex flex-wrap gap-3"><Button asChild size="lg" className={green}><Link to="/auto/hybrids" hash="compare">Compare models</Link></Button><Button asChild size="lg" variant="secondary" className="min-h-11"><Link to="/auto/chargers">Charger options</Link></Button></div></div></section>

    <section className={cn(wrap, "py-12")}><div className="grid gap-5 md:grid-cols-2"><article className="rounded-xl border border-border bg-card p-6"><Fuel className="size-8 text-brand-green" aria-hidden="true" /><h2 className={cn(h2, "mt-3!")}>Hybrid: no plug needed</h2><p className="mt-2! text-muted-foreground">The battery charges itself while you drive. The car still uses petrol, so there is no home or public charger to arrange.</p></article><article className="rounded-xl border border-border bg-card p-6"><PlugZap className="size-8 text-brand-green" aria-hidden="true" /><h2 className={cn(h2, "mt-3!")}>Plug-in hybrid: charge and refuel</h2><p className="mt-2! text-muted-foreground">Charge externally for electric driving, with petrol backup for longer journeys. Regular charging is what makes the larger battery useful.</p></article></div></section>

    <section id="compare" className={cn(wrap, "scroll-mt-36 pb-12")}><h2 className={h2}>BAIC and STELATO range</h2><p className="mt-2! max-w-3xl text-muted-foreground">The BAIC B30e is the only hybrid here with a published price: ₦67,500,000 plus VAT. Your written quote confirms the version, stock and delivery date.</p><ModelRows models={MAIN} onQuote={onQuote} /></section>

    <section className="bg-surface py-12"><div className={wrap}><h2 className={h2}>Other brands, sourced to order</h2><p className="mt-2! max-w-3xl text-muted-foreground">GET AUTO sources these models to order and is not their authorised dealer. Every price is supplied in a written quote.</p><ModelRows models={TO_ORDER} onQuote={onQuote} /></div></section>

    <section className={cn(wrap, "py-10")}><div className="rounded-xl border border-border bg-surface p-5 text-sm"><h2 className={h3}>What the published price includes</h2><p className="mt-2! text-muted-foreground">The B30e price is before VAT and for collection in Lagos. Delivery outside Lagos, registration and insurance are extra. Prices can change, so request yours in writing.</p></div></section>

    <section id="quote" className="mx-auto max-w-3xl scroll-mt-36 px-4 pb-12 sm:px-6"><QuoteForm key={pick || "general"} about={pick || "Hybrid or plug-in hybrid comparison"} title={pick ? `Request a quote: ${pick}` : "Request a hybrid or plug-in hybrid quote"} useList={false} /></section>
  </AutoShell>;
}
