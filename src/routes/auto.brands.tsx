import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AutoShell, h1, h2, input, ListButton, Pills, VehicleCard, wrap } from "@/components/auto/AutoShell";
import { QuoteForm } from "@/components/auto/QuoteForm";
import { Button } from "@/components/ui/button";
import { OTHER, OTHER_BRANDS, useMyList, WORK } from "@/lib/auto";
import { jumpTo, useHashScroll } from "@/lib/use-hash-scroll";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auto/brands")({
  validateSearch: (s: Record<string, unknown>): { brand?: string } => (OTHER_BRANDS.includes(String(s["brand"])) ? { brand: String(s["brand"]) } : {}),
  head: () => ({ meta: [{ title: "Wuling, BYD, Toyota and other cars to order | GET AUTO" }, { name: "description", content: "Browse electric, hybrid, petrol and diesel vehicles from other brands. GET AUTO sources them to order with a written quote." }], links: [{ rel: "canonical", href: "https://getenergy.ng/auto/brands" }] }),
  component: Brands,
});
const FUELS = ["Any fuel", "EV", "Hybrid", "Plug-in hybrid", "Petrol", "Diesel", "CNG-ready"] as const;

function Brands() {
  useHashScroll();
  const { brand = "" } = Route.useSearch(), go = Route.useNavigate(), { add } = useMyList();
  const [fuel, setFuel] = useState<(typeof FUELS)[number]>("Any fuel"), [q, setQ] = useState(""), [n, setN] = useState(12);
  const found = OTHER.filter((v) => (!brand || v.brand === brand) && (fuel === "Any fuel" || v.power.includes(fuel)) && v.name.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <AutoShell>
      <section className={cn(wrap, "py-12")}><h1 className={h1}>Other brands, sourced to order</h1><p className="mt-3! max-w-2xl text-lg text-muted-foreground">Tell us the model you want. We find it and send one written quote with the price, delivery date and warranty.</p>
        <div className="mt-7 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium">Brand<select className={cn(input, "mt-1.5")} value={brand} onChange={(e) => { setN(12); void go({ search: e.target.value ? { brand: e.target.value } : {}, replace: true, resetScroll: false }); }}><option value="">All brands</option>{OTHER_BRANDS.map((b) => <option key={b}>{b}</option>)}</select></label><label className="text-sm font-medium">Search<input className={cn(input, "mt-1.5")} placeholder="Brand or model" value={q} onChange={(e) => { setQ(e.target.value); setN(12); }} /></label></div>
        <div className="mt-4"><Pills label="Fuel" options={FUELS} value={fuel} onChange={(f) => { setFuel(f); setN(12); }} names={{ EV: "Electric" }} /></div>
        <p aria-live="polite" className="mt-5! text-sm text-muted-foreground">{found.length} model{found.length === 1 ? "" : "s"}</p>
        {found.length ? <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{found.slice(0, n).map((v) => <VehicleCard key={v.id} v={v} />)}</ul>
          : <div className="mt-3 rounded-xl border border-dashed border-border p-8 text-center"><p>That model is not on the list. We can still look for it.</p><Button className="mt-4 min-h-11" onClick={() => { add(q.trim() || "A vehicle not on the list"); jumpTo("quote"); }}>Ask for {q.trim() ? `“${q.trim()}”` : "a vehicle"}</Button></div>}
        {found.length > n ? <Button variant="outline" className="mt-6 min-h-11" onClick={() => setN(n + 12)}>Show more</Button> : null}
      </section>
      <section className="bg-surface py-12"><div className={wrap}><h2 className={h2}>Work vehicles and machines</h2><ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{WORK.map((w) => <li key={w.name} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"><img src={w.photo} alt="" width={480} height={360} loading="lazy" className="aspect-[4/3] w-full object-cover" /><div className="flex flex-1 flex-col p-4"><b>{w.name}</b><p className="mt-1! mb-4! flex-1 text-sm text-muted-foreground">{w.text}</p><ListButton name={w.name} /></div></li>)}</ul></div></section>
      <section id="quote" className="mx-auto max-w-3xl scroll-mt-36 px-4 py-12 sm:px-6"><QuoteForm /></section>
      <p className={cn(wrap, "mb-10! text-sm text-muted-foreground")}>Most photos on this page come from Wikimedia Commons. Each vehicle’s page names the photographer and licence. For BAIC and SHACMAN, see <Link to="/auto" className="underline">the dealer range</Link>.</p>
    </AutoShell>
  );
}
