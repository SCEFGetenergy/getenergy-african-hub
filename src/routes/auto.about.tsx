import { createFileRoute, Link } from "@tanstack/react-router";
import { AutoShell, green, h1, h2, h3, SixYears, wrap } from "@/components/auto/AutoShell";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/auto/about")({
  head: () => ({ meta: [{ title: "About GET AUTO | BAIC and SHACMAN dealer in Nigeria" }, { name: "description", content: "GET AUTO is the automotive and mobility division of GET Energy Trading Services and an authorised dealer for BAIC and SHACMAN." }], links: [{ rel: "canonical", href: "https://getenergy.ng/auto/about" }] }),
  component: About,
});
const HISTORY = [["1958", "BAIC builds its first saloon car, the Jinggangshan."], ["1966", "The BJ212 off-road vehicle enters mass production."], ["1983", "Beijing Jeep starts as a joint venture."], ["2002", "Beijing Hyundai is set up with Hyundai Motor."], ["2005", "Beijing Benz is set up with DaimlerChrysler."], ["2019", "The electric brand ARCFOX is shown at the Geneva Motor Show."]];
const AWARDS = [["BAIC BJ40 PRO", "Best Safety SUV, Arab Car Awards 2025"], ["BAIC BJ40", "Best SUV Off-Road, GIIAS Indonesia 2025"], ["ARCFOX T5", "iF Design Award 2025"], ["ARCFOX T1", "CMF Design Award 2025"]];
function About() {
  return (
    <AutoShell>
      <section className={cn(wrap, "grid items-center gap-8 py-12 lg:grid-cols-2 lg:gap-12")}><div><h1 className={h1}>Modern cars, made simple</h1><p className="mt-4! text-lg text-muted-foreground">GET AUTO is the automotive and mobility division of GET Energy Trading Services Ltd., a subsidiary of Pancokrato Integrated Services (PKIS).</p><p className="mt-3! text-lg text-muted-foreground">We want buying, owning and running a modern vehicle to be simple, clear and worry-free for every customer in Nigeria.</p></div><img src="/__l5e/assets-v1/c7e69eee-048a-4961-8f3f-bc63afac3ef3/baic-x7.jpg" alt="White BAIC X7 family SUV" width={960} height={720} className="w-full rounded-xl" /></section>
      <section className="bg-surface py-12"><div className={wrap}><h2 className={h2}>Who we work with</h2><ul className="mt-5 grid gap-6 lg:grid-cols-3">{[["The makers", "BAIC Group makes BAIC, ARCFOX and STELATO cars. SHACMAN makes heavy trucks. Both are from China."], ["The BAIC distributor in Nigeria", "Omni Auto Limited, a Kewalram Chanrai Group company. It distributes BAIC and ARCFOX."], ["Your dealer", "GET AUTO, an authorised dealer for BAIC and SHACMAN. We quote, arrange your test drive and support you."]].map(([t, d]) => <li key={t} className="border-t-2 border-primary pt-3"><h3 className={h3}>{t}</h3><p className="mt-1! text-muted-foreground">{d}</p></li>)}</ul></div></section>
      <SixYears />
      <section className={cn(wrap, "py-12")}><h2 className={h2}>About BAIC</h2><p className="mt-1! text-muted-foreground">Figures from BAIC’s own company profile, 2026.</p>
        <dl className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-4">{[["1958", "year founded"], ["140+", "countries and regions"], ["36", "assembly plants worldwide"], ["Almost 40 million", "vehicles sold so far"]].map(([v, l]) => <div key={l}><dt className="text-3xl font-bold text-primary">{v}</dt><dd className="text-muted-foreground">{l}</dd></div>)}</dl>
        <div className="mt-10 grid gap-10 lg:grid-cols-2"><div><h3 className={h3}>From 1958 to today</h3><ol className="mt-3 divide-y divide-border border-y border-border">{HISTORY.map(([y, t]) => <li key={y} className="grid grid-cols-[4rem_1fr] gap-3 py-2.5"><strong className="text-primary">{y}</strong><span>{t}</span></li>)}</ol></div><div><h3 className={h3}>Recent awards</h3><ul className="mt-3 divide-y divide-border border-y border-border">{AWARDS.map(([a, b]) => <li key={a} className="py-2.5"><strong>{a}</strong><span className="block text-muted-foreground">{b}</span></li>)}</ul></div></div>
        <div className="mt-8 flex flex-wrap gap-3"><Button asChild className={green}><Link to="/auto" hash="quote">Get a price</Link></Button><Button asChild variant="outline" className="min-h-11"><Link to="/auto/test-drive">Book a test drive</Link></Button></div></section>
    </AutoShell>
  );
}
