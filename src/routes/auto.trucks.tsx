import { createFileRoute, Link } from "@tanstack/react-router";
import { AutoShell, Faq, green, h1, h2, h3, ListButton, Pic, PriceText, wrap } from "@/components/auto/AutoShell";
import { QuoteForm } from "@/components/auto/QuoteForm";
import { TruckCost } from "@/components/auto/TruckCost";
import { Button } from "@/components/ui/button";
import { priceOf, TRUCKS, truckPriceLive, useMyList, type Vehicle } from "@/lib/auto";
import { jumpTo, useHashScroll } from "@/lib/use-hash-scroll";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auto/trucks")({
  head: () => ({ meta: [{ title: "SHACMAN CNG and LNG trucks in Nigeria | GET AUTO" }, { name: "description", content: "Compare four SHACMAN X3000 gas tractor heads, work out your fuel saving against diesel and order from an authorised dealer." }], links: [{ rel: "canonical", href: "https://getenergy.ng/auto/trucks" }] }),
  component: Trucks,
});
const fact = (v: Vehicle, k: string) => v.facts?.find(([a]) => a === k)?.[1] ?? "Ask";

function Trucks() {
  useHashScroll();
  const { add } = useMyList(), from = priceOf(TRUCKS[0]!);
  return (
    <AutoShell>
      <section className="hero-surface"><div className="mx-auto grid max-w-[1500px] lg:min-h-[440px] lg:grid-cols-[1fr_1.15fr]"><img src="/__l5e/assets-v1/de537726-c671-424a-90e7-5f408c37f6bd/shacman-2080l-cng.jpg" alt="White SHACMAN X3000 CNG tractor heads" width={784} height={588} fetchPriority="high" className="aspect-[16/10] size-full object-cover lg:order-2 lg:aspect-auto" />
        <div className="flex flex-col justify-center px-4 py-10 sm:px-6 lg:pr-10 lg:pl-[max(1.5rem,calc((100vw-72rem)/2+1.5rem))]"><h1 className={cn(h1, "text-primary-foreground!")}>Haul on gas. Spend less on fuel.</h1><p className="mt-3! text-lg text-primary-foreground/90">SHACMAN X3000 tractor heads by GET AUTO. CNG or LNG, 430 HP.</p><p className="mt-4! text-primary-foreground">{from ? <>From <strong className="text-2xl">{from.amount}</strong>, {from.note}. </> : "Ask for the current price. "}Authorised SHACMAN dealer.</p>
          <div className="mt-6 flex flex-wrap gap-3"><Button size="lg" className={green} onClick={() => jumpTo("quote")}>Order a truck</Button><Button size="lg" variant="secondary" className="min-h-11" onClick={() => jumpTo("saving")}>Work out my saving</Button></div></div></div></section>
      <section className={cn(wrap, "py-12")}><h2 className={h2}>Choose your truck</h2><p className="mt-1! text-muted-foreground">Short, regular routes suit CNG. Long cross-country routes suit LNG.</p>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2">{TRUCKS.map((v) => <li key={v.id} className="flex flex-col overflow-hidden rounded-xl border border-border bg-card"><Link to="/auto/$id" params={{ id: v.id }} tabIndex={-1} aria-hidden="true"><Pic v={v} className="aspect-[16/10]" /></Link><div className="flex flex-1 flex-col p-5"><h3 className={h3}><Link to="/auto/$id" params={{ id: v.id }} className="hover:underline">{v.name}</Link></h3><p className="mt-1! text-muted-foreground">{v.line}</p>{v.photoNote ? <p className="mt-1! text-sm text-muted-foreground">{v.photoNote}</p> : null}<p className="mt-3! mb-4! flex-1"><PriceText v={v} /></p><div className="flex flex-wrap gap-2"><Button className={green} onClick={() => { add(v.name); jumpTo("quote"); }}>Order<span className="sr-only"> the {v.name}</span></Button><Button asChild variant="outline" className="min-h-11"><Link to="/auto/$id" params={{ id: v.id }}>Full details</Link></Button><ListButton name={v.name} /></div></div></li>)}</ul>
        {truckPriceLive() ? <p className="mt-4! text-sm text-muted-foreground">Prices are valid to 8 January 2027.</p> : null}
        <h2 className={cn(h2, "mt-12!")}>Compare the trucks</h2><div className="mt-4 overflow-x-auto rounded-xl border border-border" tabIndex={0} role="region" aria-label="Compare trucks"><table className="w-full min-w-[720px] text-left text-sm"><thead className="bg-surface"><tr><td className="p-3" />{TRUCKS.map((v) => <th key={v.id} scope="col" className="p-3 text-base">{v.name.replace("SHACMAN X3000 ", "")}</th>)}</tr></thead><tbody>{([["Price", (v) => priceOf(v)?.amount ?? "On request"], ["Gas tanks", (v) => fact(v, "Gas tanks")], ["Range, maker’s figure", (v) => fact(v, "Range, maker’s figure")]] as [string, (v: Vehicle) => string][]).map(([l, f]) => <tr key={l} className="border-t border-border"><th scope="row" className="p-3 font-medium text-muted-foreground">{l}</th>{TRUCKS.map((v) => <td key={v.id} className="p-3 font-semibold">{f(v)}</td>)}</tr>)}</tbody></table></div>
        <h2 className={cn(h2, "mt-12!")}>On every truck</h2><dl className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{(TRUCKS[0]!.facts ?? []).slice(2).map(([a, b]) => <div key={a} className="border-t-2 border-primary pt-3"><dt className="font-semibold">{a}</dt><dd className="text-muted-foreground">{b}</dd></div>)}</dl></section>
      <section id="saving" className="scroll-mt-36 bg-surface py-12"><div className={wrap}><TruckCost /></div></section>
      <section id="quote" className="mx-auto max-w-3xl scroll-mt-36 px-4 py-12 sm:px-6"><QuoteForm about="SHACMAN X3000 trucks" title="Get a truck price" /></section>
      <Faq items={[["CNG or LNG?", "In SHACMAN’s example CNG costs less to run, and LNG goes further on one fill. Tell us your route and where you can refuel."], ["Are the trucks in Lagos?", "The supplier says it holds stock in Lagos. Your quote confirms the exact truck and date."], ["What does the price include?", "Delivery to Lagos Port with duty paid. Ask for registration, insurance and delivery to your yard in the quote."], ["Where do I refuel?", "Check the CNG or LNG stations on your route before you order. We can help you plan."]]} />
    </AutoShell>
  );
}
