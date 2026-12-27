import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Link } from "@tanstack/react-router";
import { AutoLogo, green, h2, h3, Pic, PriceText } from "@/components/auto/AutoShell";
import { Button } from "@/components/ui/button";
import { BAIC_RANGE, TRUCKS } from "@/lib/auto";

const PICKS = [...["arcfox-t1", "baic-x55", "baic-b30e"].map((id) => BAIC_RANGE.find((v) => v.id === id)!), TRUCKS[0]!];
/** GET AUTO on the home page and the EV page. Prices come from the same list as the GET AUTO pages. */
export function HomeAuto({ pathname }: { pathname: string }) {
  const [host, setHost] = useState<HTMLElement | null>(null);
  useEffect(() => setHost(document.getElementById("auto-picks")), [pathname]);
  if (!host) return null;
  return createPortal(
    <div className="corporate-content"><div className="flex flex-wrap items-end justify-between gap-5"><div><AutoLogo /><h2 className={`mt-4! ${h2}`}>Drive a BAIC. Haul on gas.</h2><p className="mt-1! text-muted-foreground">Electric, hybrid, petrol and diesel cars, and SHACMAN gas trucks. Authorised dealer for both.</p></div><div className="flex flex-wrap gap-2"><Button asChild className={green}><Link to="/auto">See all cars and prices</Link></Button><Button asChild variant="outline" className="min-h-11"><Link to="/auto/test-drive">Book a test drive</Link></Button></div></div>
      <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">{PICKS.map((v) => <li key={v.id} className="overflow-hidden rounded-xl border border-border bg-card"><Link to="/auto/$id" params={{ id: v.id }} className="block h-full"><Pic v={v} /><span className="block p-4"><span className={`block ${h3}`}>{v.name}</span><span className="block text-sm text-muted-foreground">{v.kind}</span><span className="mt-2 block"><PriceText v={v} /></span></span></Link></li>)}</ul></div>, host);
}
