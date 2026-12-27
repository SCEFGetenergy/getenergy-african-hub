import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { AutoShell, green, h1, h2, h3, ListButton, Pic, Pills, PriceText, SixYears, VehicleCard, wrap } from "@/components/auto/AutoShell";
import { QuoteForm } from "@/components/auto/QuoteForm";
import { TruckCost } from "@/components/auto/TruckCost";
import { Button } from "@/components/ui/button";
import { licenceUrl, photoUrl } from "@/data/auto/car-photos";
import { BAIC_RANGE, BODY_LABEL, chat, OTHER, priceOf, TRUCKS, truckPriceLive, useMyList, vehicleById, type Vehicle } from "@/lib/auto";
import { jumpTo } from "@/lib/use-hash-scroll";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auto/$id")({
  loader: ({ params }) => { const v = vehicleById(params.id); if (!v) throw notFound(); return v; },
  head: ({ loaderData: v }) => ({ meta: [{ title: `${v?.name ?? "Vehicle"} price and details in Nigeria | GET AUTO` }, { name: "description", content: `${v?.line ?? `${v?.name}.`} Get a written price, delivery date and warranty terms from GET AUTO.` }], links: [{ rel: "canonical", href: `https://getenergy.ng/auto/${v?.id ?? ""}` }] }),
  notFoundComponent: () => <AutoShell><div className={cn(wrap, "py-20 text-center")}><h1 className={h2}>We could not find that vehicle</h1><Button asChild className="mt-6 min-h-11"><Link to="/auto">See all cars</Link></Button></div></AutoShell>,
  component: () => { const v = Route.useLoaderData(); return <VehiclePage key={v.id} v={v} />; },
});
const plug = (v: Vehicle) => v.power.some((p) => p === "EV" || p === "Plug-in hybrid");

function VehiclePage({ v }: { v: Vehicle }) {
  const { add, has } = useMyList();
  const [fuel, setFuel] = useState(v.power[0] ?? ""), [view, setView] = useState(0);
  const name = v.power.length > 1 ? `${v.name} (${fuel})` : v.name, truck = v.brand === "SHACMAN", price = priceOf(v);
  const otherVersion = !!v.offer && v.power.length > 1 && fuel !== v.offer.short;
  const group = v.brand === "BAIC" ? BAIC_RANGE : truck ? TRUCKS : OTHER;
  const more = [...group.filter((x) => x.id !== v.id && (x.brand === v.brand) && (truck || x.fuel === v.fuel)), ...group.filter((x) => x.id !== v.id && !(x.brand === v.brand && (truck || x.fuel === v.fuel)))].slice(0, 3);
  const facts: [string, string][] = [["Type", v.kind ?? BODY_LABEL[v.body]], ...(v.brand === "BAIC" ? [] : [["Brand home", v.country] as [string, string]]), [v.credit && v.power.length > 1 ? "Fuel options from this brand" : "Fuel", v.power.map((p) => (p === "EV" ? "Electric" : p)).join(", ")], ...(v.facts ?? [])];
  const confirm = ["Model year and trim", plug(v) ? "Battery size and range" : "Engine and fuel use", plug(v) ? "Charging plug and time" : "Gearbox", "Total price and currency", "Delivery terms and date", "Warranty and local service", "Import papers", "Payment terms"];
  return (
    <AutoShell>
      <nav aria-label="Breadcrumb" className={cn(wrap, "pt-4 text-sm text-muted-foreground")}><Link to={v.brand === "BAIC" ? "/auto" : truck ? "/auto/trucks" : "/auto/brands"} className="inline-flex min-h-11 items-center underline">{v.brand === "BAIC" ? "BAIC range" : truck ? "SHACMAN trucks" : "Other brands"}</Link> <span aria-hidden="true">/</span> {v.name}</nav>
      <section className={cn(wrap, "grid gap-8 pb-12 lg:grid-cols-2 lg:gap-12")}>
        <div><Pic v={v} i={view} eager className="rounded-xl" />
          {v.photos.length > 1 ? <div className="mt-3 flex gap-3">{v.photos.map((p, i) => <button key={p} type="button" aria-label={`Photo ${i + 1} of ${v.photos.length}`} aria-pressed={view === i} onClick={() => setView(i)} className={cn("w-24 cursor-pointer overflow-hidden rounded-md border-2", view === i ? "border-primary" : "border-transparent")}><Pic v={v} i={i} /></button>)}</div> : null}
          <p className="mt-3! text-sm text-muted-foreground">{v.photoNote ? `${v.photoNote} ` : ""}{v.yard ? "" : "Colour and trim can differ. Ask for photos of the exact vehicle."}</p>
          {v.credit ? <p className="mt-1! text-xs text-muted-foreground">Photo: <a className="underline" href={photoUrl(v.credit.file)} target="_blank" rel="noopener noreferrer">{v.credit.author}</a>, <a className="underline" href={licenceUrl(v.credit.licence)} target="_blank" rel="noopener noreferrer">{v.credit.licence}</a>, cropped</p> : null}</div>
        <div><h1 className={h1}>{v.name}</h1>{v.line ? <p className="mt-3! text-lg text-muted-foreground">{v.line}</p> : null}
          <p className="mt-4!">{otherVersion ? <strong className="text-xl text-primary">Price by written quote</strong> : <PriceText v={v} big />}</p>
          {v.offer ? <p className="mt-1! text-sm text-muted-foreground">{otherVersion ? `The listed price of ${price!.amount} plus VAT is for the ${v.offer.short.toLowerCase()} version.` : `${v.offer.trim}: ${v.offer.engine}. Collected in Lagos. Delivery outside Lagos, registration and insurance are extra.`}</p> : null}
          {truck && truckPriceLive() ? <p className="mt-1! text-sm text-muted-foreground">Price valid to 8 January 2027.</p> : null}
          {v.power.length > 1 ? <div className="mt-5"><p className="mb-2! font-semibold">Choose the fuel</p><Pills label="Fuel" options={v.power} value={fuel} onChange={setFuel} names={{ EV: "Electric" }} /></div> : null}
          <div className="mt-6 flex flex-wrap gap-3"><Button size="lg" className={green} onClick={() => { add(name); jumpTo("quote"); }}>{price && !otherVersion ? `Order this ${truck ? "truck" : "car"}` : "Get a price"}</Button><ListButton name={name} />{v.brand === "BAIC" ? <Button asChild variant="outline" className="min-h-11"><Link to="/auto/test-drive" search={{ car: v.id }}>Book a test drive</Link></Button> : null}<Button asChild variant="outline" className="min-h-11"><a href={chat(`I want the price of: ${name}.`)} target="_blank" rel="noopener noreferrer">Ask on WhatsApp</a></Button></div>
          {v.six ? <p className="mt-5! rounded-lg bg-brand-green-soft/60 p-4 text-sm"><strong>6 years vehicle warranty and 6 years engine servicing.</strong> Terms and conditions apply.</p> : null}
          <dl className="mt-6 divide-y divide-border border-y border-border">{facts.map(([a, b]) => <div key={a} className="flex justify-between gap-6 py-2.5"><dt className="text-muted-foreground">{a}</dt><dd className="text-right font-semibold">{b}</dd></div>)}</dl></div>
      </section>
      {v.highlights?.length ? <section className={cn(wrap, "pb-12")}><h2 className={h2}>What you will like</h2><ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{v.highlights.map((x) => <li key={x} className="border-t-2 border-primary pt-3 font-semibold">{x}</li>)}</ul></section> : null}
      {v.facts?.length ? <p className={cn(wrap, "mb-10! text-sm text-muted-foreground")}>Figures are the maker’s and differ by version. Real range changes with speed, load, heat, road and air conditioning.</p> : null}
      {v.six ? <SixYears /> : null}
      {truck ? <section className="bg-surface py-12"><div className={wrap}><TruckCost only={v.power[0] === "LNG" ? "LNG" : "CNG"} /></div></section> : null}
      <section className={cn(wrap, "grid gap-10 py-12 lg:grid-cols-[2fr_3fr]")}><div><h2 className={h2}>Your quote should confirm</h2><ul className="mt-4 divide-y divide-border border-y border-border">{confirm.map((x) => <li key={x} className="py-2.5 font-medium">{x}</li>)}</ul></div>
        <div id="quote" className="scroll-mt-36"><QuoteForm about={name} title={`${price && !otherVersion ? "Order" : "Get a price for"} the ${v.name}`} useList={has(name)} {...(price && !otherVersion ? { lines: [`List price seen: ${price.amount} ${price.note}`] } : {})} /></div></section>
      <section className="bg-surface py-12"><div className={wrap}><h2 className={h3}>You could also compare</h2><ul className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{more.map((x) => <VehicleCard key={x.id} v={x} />)}</ul></div></section>
    </AutoShell>
  );
}
