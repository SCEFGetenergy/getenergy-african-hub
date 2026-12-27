import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { AutoShell, Faq, green, h1, h2, h3, Pic, Pills, PriceText, SixYears, VehicleCard, wrap } from "@/components/auto/AutoShell";
import { QuoteForm } from "@/components/auto/QuoteForm";
import { AutoVideos } from "@/components/auto/Videos";
import { Button } from "@/components/ui/button";
import { PRICE_TERMS } from "@/data/auto/baic";
import { BAIC_RANGE, priceOf, TRUCKS, truckPriceLive } from "@/lib/auto";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auto/")({
  head: () => ({ meta: [{ title: "GET AUTO: BAIC, ARCFOX and SHACMAN in Nigeria | GET Energy" }, { name: "description", content: "Compare BAIC and ARCFOX cars and SHACMAN gas trucks from GET AUTO. See prices, book a test drive and get a written quote." }], links: [{ rel: "canonical", href: "https://getenergy.ng/auto" }] }),
  component: AutoHome,
});
const RANGE = ["All models", "Electric", "Hybrid", "Petrol or diesel"] as const;

function AutoHome() {
  useHashScroll();
  const [fuel, setFuel] = useState<(typeof RANGE)[number]>("All models"), [all, setAll] = useState(false);
  const priced = BAIC_RANGE.filter((v) => v.offer), arc = priced.find((v) => v.name.startsWith("ARCFOX")), baic = priced.find((v) => v.name.startsWith("BAIC"));
  const shown = BAIC_RANGE.filter((v) => fuel === "All models" || v.fuel === fuel);
  return (
    <AutoShell>
      <section className="hero-surface"><div className="mx-auto grid max-w-[1500px] lg:min-h-[520px] lg:grid-cols-[1fr_1.15fr]">
        <img src="/__l5e/assets-v1/ec220004-7f5e-48c5-8684-cdc091ae39e9/baic-hero.jpg" alt="Silver BAIC B60e off-road SUV beside a lake" width={1500} height={1192} fetchPriority="high" className="aspect-[16/10] size-full object-cover object-[60%_55%] lg:order-2 lg:aspect-auto" />
        <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:py-14 lg:pr-10 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"><h1 className={cn(h1, "text-primary-foreground!")}>BAIC by GET AUTO</h1>
          <p className="mt-3! text-lg text-primary-foreground/90">Electric, hybrid, petrol or diesel. Find the one that fits your road.</p>
          <p className="mt-4! text-primary-foreground">{arc ? <>ARCFOX from <strong>{priceOf(arc)!.amount}</strong>. </> : null}{baic ? <>BAIC from <strong>{priceOf(baic)!.amount}</strong>. </> : null}VAT is extra.</p>
          <p className="mt-2! text-sm text-primary-foreground/80">Authorised dealer for BAIC and SHACMAN</p>
          <div className="mt-6 flex flex-wrap gap-3"><Button asChild size="lg" className={green}><a href="#range">See the range</a></Button><Button asChild size="lg" variant="secondary" className="min-h-11"><Link to="/auto/test-drive">Book a test drive</Link></Button></div></div>
      </div></section>

      <section id="range" className={cn(wrap, "scroll-mt-36 py-12")}><div className="mb-6 flex flex-wrap items-end justify-between gap-4"><div><h2 className={h2}>Choose your BAIC</h2><p className="mt-1! text-muted-foreground">{BAIC_RANGE.length} models from BAIC, ARCFOX and STELATO. Your quote confirms the version, stock and delivery date.</p></div><Pills label="Fuel" options={RANGE} value={fuel} onChange={setFuel} /></div>
        <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{(all ? shown : shown.slice(0, 6)).map((v) => <VehicleCard key={v.id} v={v} />)}</ul>{!all && shown.length > 6 ? <Button variant="outline" className="mt-6 min-h-11" onClick={() => setAll(true)}>Show all {shown.length} models</Button> : null}</section>

      <section id="prices" className="scroll-mt-36 bg-surface py-12"><div className={wrap}><h2 className={h2}>Price list</h2><p className="mt-1! text-muted-foreground">Prices can change without notice, so get yours in writing.</p>
        <div className="mt-6 grid gap-10 lg:grid-cols-[3fr_2fr]"><div><h3 className={h3}>BAIC and ARCFOX cars</h3><ul className="mt-3 divide-y divide-border border-y border-border">{priced.map((v) => <li key={v.id}><Link to="/auto/$id" params={{ id: v.id }} className="grid grid-cols-[5.5rem_1fr] items-center gap-x-4 py-3 hover:bg-card sm:grid-cols-[5.5rem_1fr_auto]"><Pic v={v} className="rounded-md" /><span><b>{v.name} {v.offer!.trim}</b><span className="block text-sm text-muted-foreground">{v.offer!.engine}</span></span><span className="col-start-2 sm:col-start-3 sm:text-right"><PriceText v={v} /></span></Link></li>)}</ul>
          <dl className="mt-6 grid gap-4 sm:grid-cols-2">{PRICE_TERMS.map(([a, b]) => <div key={a}><dt className="font-semibold">{a}</dt><dd className="text-sm text-muted-foreground">{b}</dd></div>)}</dl></div>
          <div><h3 className={h3}>SHACMAN trucks</h3><ul className="mt-3 divide-y divide-border border-y border-border">{TRUCKS.map((v) => <li key={v.id}><Link to="/auto/$id" params={{ id: v.id }} className="grid grid-cols-[5.5rem_1fr] items-center gap-4 py-3 hover:bg-card"><Pic v={v} className="rounded-md" /><span><b>{v.name.replace("SHACMAN ", "")}</b><span className="block"><PriceText v={v} /></span></span></Link></li>)}</ul>{truckPriceLive() ? <p className="mt-3! text-sm text-muted-foreground">Truck prices are valid to 8 January 2027.</p> : null}
            <Button asChild variant="outline" className="mt-4 min-h-11"><Link to="/auto/trucks">Compare trucks and fuel savings</Link></Button></div></div></div></section>

      <SixYears />
      <AutoVideos />
      <section className={cn(wrap, "py-12")}><h2 className={h2}>More from GET AUTO</h2><ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{([
        ["/auto/brands", "/__l5e/assets-v1/27585eb3-092c-46eb-b7e3-32d0d0c59d72/car-wuling-cloud.jpg", "Other brands", "Wuling, BYD, Toyota, Hyundai and more, sourced to order."],
        ["/auto/chargers", "/__l5e/assets-v1/60037cbc-39de-45f9-a850-1aa18e34bedb/showcase-electric-cars.jpg", "Chargers", "AC and DC chargers for homes, offices and fleets."],
        ["/auto/portal", "/__l5e/assets-v1/0b25c063-313f-4091-96af-a2ab6ae98614/shacman-side.jpg", "Fleet planner", "Work out running costs and get one price for the fleet."],
        ["/auto/about", "/__l5e/assets-v1/c7e69eee-048a-4961-8f3f-bc63afac3ef3/baic-x7.jpg", "About GET AUTO", "Who we are, who we work with and how BAIC began."],
      ] as const).map(([to, src, t, d]) => <li key={to}><Link to={to} {...(to === "/auto/portal" ? { search: { tab: "fleet" as const } } : {})} className="flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-primary"><img src={src} alt="" width={640} height={400} loading="lazy" className="aspect-[16/10] w-full object-cover" /><span className="p-4"><b className="text-lg">{t}</b><span className="mt-1 block text-sm text-muted-foreground">{d}</span></span></Link></li>)}</ul></section>
      <section className="border-t border-border"><div className={cn(wrap, "py-12")}><h2 className={h2}>How to buy</h2><ol className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{[["Choose", "Pick your cars, or tell us the job."], ["Compare the quote", "Price, delivery and warranty in writing."], ["Inspect", "Visit a partner showroom or join a live video."], ["Order and receive", "Pay the agreed invoice and check the papers on delivery."]].map(([t, d], i) => <li key={t} className="border-t-2 border-primary pt-3"><h3 className={h3}>{i + 1}. {t}</h3><p className="mt-1! text-muted-foreground">{d}</p></li>)}</ol></div></section>
      <section id="quote" className="scroll-mt-36 bg-surface py-12"><div className="mx-auto max-w-3xl px-4 sm:px-6"><QuoteForm /></div></section>
      <Faq items={[
        ["Are the cars in stock?", "Many are ordered for you. Your quote gives the delivery date."],
        ["What does the six-year offer cover?", "Six years of vehicle warranty and six years of engine servicing on BAIC and ARCFOX cars bought from GET Energy. Terms and conditions apply. Ask for them in writing with your quote."],
        ["Are you an official BAIC and SHACMAN dealer?", "Yes. GET AUTO is an authorised dealer for both. BAIC and ARCFOX cars come through Omni Auto Limited, a Kewalram Chanrai Group company and their distributor in Nigeria."],
        ["Does the hybrid need a charger?", "The B30e does not. It charges itself. The B60e has a petrol range extender. Ask us about its charging."],
        ["Can I buy just one car?", "Yes. One car or a full fleet."],
        ["Where are my saved cars and requests?", <>In <Link to="/auto/portal" className="font-semibold text-primary underline">your portal</Link>, on this phone or computer.</>],
      ]} />
    </AutoShell>
  );
}
