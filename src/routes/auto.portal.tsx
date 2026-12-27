import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AutoShell, green, h1, h2, h3, ListButton, Pic, VehicleCard, wrap } from "@/components/auto/AutoShell";
import { QtyList, QuoteForm } from "@/components/auto/QuoteForm";
import { Bars, NumberBox } from "@/components/auto/TruckCost";
import { SentRequests } from "@/components/site/SentRequests";
import { Button } from "@/components/ui/button";
import { BAIC_RANGE, BODY_LABEL, fleetCost, naira, priceOf, TRUCKS, useMyList, useSent, vehicleByName, WORK, type FleetInput, type Vehicle } from "@/lib/auto";
import { cn } from "@/lib/utils";

const TABS = { cars: "My cars", fleet: "Fleet planner", requests: "My requests" } as const;
type Tab = keyof typeof TABS;
export const Route = createFileRoute("/auto/portal")({
  validateSearch: (s: Record<string, unknown>): { tab?: Tab } => (String(s["tab"]) in TABS ? { tab: s["tab"] as Tab } : {}),
  head: () => ({ meta: [{ title: "My car and fleet portal | GET AUTO" }, { name: "description", content: "Save and compare cars, plan a company fleet, estimate fuel and charging costs, and keep your quote requests in one place." }], links: [{ rel: "canonical", href: "https://getenergy.ng/auto/portal" }] }),
  component: Portal,
});
function Portal() {
  const { tab = "cars" } = Route.useSearch(), { count } = useMyList(), [sent] = useSent("getauto:sent");
  const n = { cars: count, fleet: 0, requests: sent.length };
  return (
    <AutoShell>
      <section className="hero-surface pt-10"><div className={wrap}><h1 className={cn(h1, "text-primary-foreground!")}>Car and fleet portal</h1><p className="mt-2! text-lg text-primary-foreground/90">Compare cars, plan a fleet and follow your requests.</p>
        <nav aria-label="Portal" className="mt-6 flex gap-1">{(Object.keys(TABS) as Tab[]).map((t) => <Link key={t} to="/auto/portal" search={{ tab: t }} resetScroll={false} aria-current={tab === t ? "page" : undefined} className={cn("inline-flex min-h-12 flex-1 items-center justify-center rounded-t-lg px-2 text-center text-sm font-semibold sm:flex-none sm:px-6", tab === t ? "bg-background text-primary" : "bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25")}>{TABS[t]}{n[t] ? ` (${n[t]})` : ""}</Link>)}</nav></div></section>
      <div className={cn(wrap, "min-h-80 py-10")}>{tab === "cars" ? <Cars /> : tab === "fleet" ? <Fleet /> : <><h2 className={cn(h2, "mb-5!")}>My requests</h2><SentRequests store="getauto:sent" empty={<div className="rounded-xl border border-dashed border-border p-8 text-center"><p>You have not sent a request from this device yet.</p><Button asChild className={cn(green, "mt-4")}><Link to="/auto" hash="quote">Ask for a price</Link></Button></div>} /></>}
        <p className="mt-8! text-sm text-muted-foreground">Your list and copies of your requests are kept on this phone or computer only. Clearing your browser removes them.</p></div>
    </AutoShell>
  );
}
const refill = (p: string[]) => (p.includes("EV") ? "Charger at home, work or a station" : p.includes("Plug-in hybrid") ? "Charger, or petrol" : p.some((x) => x === "CNG" || x === "LNG") ? "Gas filling station" : "Fuel station");
function Cars() {
  const { items, clear } = useMyList();
  const known = items.map((i) => vehicleByName(i.name)).filter((v): v is Vehicle => !!v);
  if (!items.length) return <><h2 className={h2}>Your list is empty</h2><p className="mt-1! mb-6! text-muted-foreground">Press “My list” on any car, then compare them here or get one price for all.</p><ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{BAIC_RANGE.slice(0, 3).map((v) => <VehicleCard key={v.id} v={v} />)}</ul></>;
  const rows: [string, (v: Vehicle) => string][] = [["Price", (v) => { const p = priceOf(v); return p ? `${p.amount} ${p.note}` : "By written quote"; }], ["Type", (v) => v.kind ?? BODY_LABEL[v.body]], ["Fuel", (v) => v.power.map((p) => (p === "EV" ? "Electric" : p)).join(", ")], ["Refill", (v) => refill(v.power)], ["Key figure", (v) => v.stat ?? "Ask"]];
  return (
    <div className="grid gap-10 lg:grid-cols-2"><div className="min-w-0"><div className="flex items-center justify-between"><h2 className={h2}>Your list</h2><Button variant="ghost" className="min-h-11" onClick={clear}>Clear list</Button></div><div className="mt-3"><QtyList /></div>
      {known.length > 1 ? <><h2 className={cn(h3, "mt-8!")}>Compare</h2><div className="mt-3 overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Compare cars"><table className="w-full text-left text-sm"><thead><tr><td className="p-3" />{known.map((v, i) => <th key={i} scope="col" className="min-w-40 p-3 align-bottom"><Pic v={v} className="rounded-md" /><Link to="/auto/$id" params={{ id: v.id }} className="mt-2 inline-block underline">{v.name}</Link></th>)}</tr></thead><tbody>{rows.map(([l, f]) => <tr key={l} className="border-t border-border"><th scope="row" className="p-3 font-medium text-muted-foreground">{l}</th>{known.map((v, i) => <td key={i} className="p-3">{f(v)}</td>)}</tr>)}</tbody></table></div></> : null}</div>
      <QuoteForm title="Ask for one price for the list" /></div>
  );
}
function Fleet() {
  const [v, setV] = useState<FleetInput>({ cars: 10, km: 100, days: 26, litres: 9, fuel: 1000, kwh: 16, power: 225, hours: 9 }), [use, setUse] = useState(true);
  const r = fleetCost(v), diff = r.now - r.electric;
  const box = (k: keyof FleetInput, label: string) => <NumberBox id={`fl-${k}`} label={label} value={v[k]} onChange={(n) => setV({ ...v, [k]: n })} />;
  const lines = [`Fleet: ${v.cars} vehicles, ${v.km} km a day each, ${v.days} days a month`, `Fuel cost today (estimate): ${naira(r.now)} a month`, `Charging cost (estimate): ${naira(r.electric)} a month`, `7 kW chargers for overnight charging (estimate): ${r.chargers}`];
  return (
    <><h2 className={h2}>1. Choose your vehicles</h2><ul className="mt-5 grid grid-cols-2 gap-4 lg:grid-cols-4">{[...TRUCKS.map((t) => ({ name: t.name, photo: t.photos[0]! })), ...WORK].map((x) => <li key={x.name} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"><img src={x.photo} alt="" width={400} height={300} loading="lazy" className="aspect-[4/3] w-full object-cover" /><div className="flex flex-1 flex-col p-3"><b className="mb-3 flex-1 text-sm">{x.name}</b><ListButton name={x.name} /></div></li>)}</ul>
      <p className="mt-3!"><Link to="/auto" className="font-semibold text-primary underline">Add BAIC cars</Link> or <Link to="/auto/brands" className="font-semibold text-primary underline">other brands</Link> to the same list.</p>
      <div className="mt-10 grid gap-10 lg:grid-cols-2"><div><h2 className={h2}>2. Check the running cost</h2><p className="mt-1! text-muted-foreground">These are example numbers. Change them to match yours.</p>
        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3">{box("cars", "Vehicles")}{box("km", "Km a day, each")}{box("days", "Days a month")}{box("fuel", "Fuel, ₦ a litre")}{box("power", "Electricity, ₦ a kWh")}{box("hours", "Hours parked at night")}{box("litres", "Litres per 100 km")}{box("kwh", "EV kWh per 100 km")}</div>
        <div aria-live="polite" className="mt-6 rounded-2xl bg-brand-green-soft/60 p-6"><p id="fleet-diff" className="text-4xl font-bold text-primary tabular-nums">{naira(Math.abs(diff))}</p><p className="mt-1!">{diff >= 0 ? "less each month on energy with electric vehicles" : "more each month with electric vehicles at these prices"}</p>
          <Bars rows={[["Petrol or diesel", r.now, naira(r.now), "bg-muted-foreground"], ["Electric", r.electric, naira(r.electric), "bg-brand-green"]]} />
          <p className="mt-5! border-t border-border pt-4">{r.chargers} × 7 kW {r.chargers === 1 ? "charger" : "chargers"} could refill the fleet overnight, using about {Math.round(r.night).toLocaleString("en-NG")} kWh.</p></div>
        <p className="mt-3! text-sm text-muted-foreground">Energy cost only. Vehicle price, insurance, servicing and charging losses are not included. A site check confirms the power supply.</p></div>
        <div><label className="mb-4 flex! min-h-11 items-center gap-3 font-medium"><input type="checkbox" className="size-5! min-h-0! shrink-0" checked={use} onChange={(e) => setUse(e.target.checked)} />Add these numbers to my request</label><QuoteForm title="3. Get a fleet quote" about="A vehicle fleet" {...(use ? { lines } : {})} /></div></div></>
  );
}
