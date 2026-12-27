import type { ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Check, Phone, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BODY_LABEL, chat, priceOf, SALES, useMyList, type Vehicle } from "@/lib/auto";
import { cn } from "@/lib/utils";

/* The site's base styles set headings and paragraphs, so sizes here carry "!" to win. */
export const h1 = "text-4xl! font-bold normal-case! leading-[1.05]! sm:text-5xl!";
export const h2 = "text-2xl! font-bold normal-case! leading-tight! sm:text-3xl!";
export const h3 = "text-lg! font-bold normal-case! leading-snug!";
export const wrap = "mx-auto w-full max-w-6xl px-4 sm:px-6";
export const input = "h-11 w-full! min-w-0 rounded-md border border-input bg-background px-3 text-base";
export const green = "min-h-11 bg-brand-green text-brand-green-foreground hover:bg-brand-green/90";

/** The official GET AUTO logo, always with the parent company under it. */
export const AutoLogo = ({ className }: { className?: string }) => (
  <span className={cn("inline-flex w-40 flex-col", className)}><img src="/__l5e/assets-v1/c8ca6c38-f42e-425e-b454-c0cf213760fb/get-auto-logo.png" alt="GET AUTO" width={898} height={158} className="h-auto w-full" /><span className="mt-1 text-center text-[10.5px] leading-tight font-medium whitespace-nowrap text-primary">Get Energy Trading Services</span></span>
);

const NAV = [["/auto", "BAIC"], ["/auto/trucks", "SHACMAN trucks"], ["/auto/brands", "Other brands"], ["/auto/hybrids", "Hybrids"], ["/auto/chargers", "Chargers"], ["/auto/test-drive", "Test drive"], ["/auto/about", "About"], ["/auto/portal", "My portal"]] as const;

export function AutoShell({ children }: { children: ReactNode }) {
  const path = useRouterState({ select: (s) => s.location.pathname }).replace(/(.)\/$/, "$1");
  const { count } = useMyList();
  return (
    <div className="bg-background" data-own-actions>
      <div className="sticky top-[72px] z-30 border-b border-border bg-background">
        <div className={cn(wrap, "flex items-center gap-5")}>
          <Link to="/auto" aria-label="GET AUTO home" className="hidden shrink-0 py-2 md:block"><AutoLogo className="w-32" /></Link>
          <nav aria-label="GET AUTO" className="flex min-w-0 gap-1 overflow-x-auto">
            {NAV.map(([to, label]) => (
              <Link key={to} to={to} aria-current={path === to ? "page" : undefined} className={cn("inline-flex min-h-14 shrink-0 items-center border-b-2 px-3 text-sm font-semibold whitespace-nowrap", path === to ? "border-brand-green text-primary" : "border-transparent text-muted-foreground hover:text-foreground")}>
                {label}{to === "/auto/portal" && count > 0 ? <span className="ml-1.5 rounded-full bg-primary px-2 text-xs text-primary-foreground">{count}</span> : null}
              </Link>
            ))}
          </nav>
        </div>
      </div>
      {children}
      <section aria-label="GET AUTO contacts" className="border-t border-border bg-surface py-10">
        <div className={cn(wrap, "grid gap-6 lg:grid-cols-[1fr_auto] lg:items-center")}>
          <div><AutoLogo /><p className="mt-4! max-w-2xl text-sm text-muted-foreground">GET AUTO is the automotive and mobility division of GET Energy Trading Services Ltd. It is an authorised dealer for BAIC and SHACMAN. BAIC and ARCFOX cars come through Omni Auto Limited, a Kewalram Chanrai Group company and their distributor in Nigeria. Other brands are sourced to order, and GET AUTO is not their authorised dealer. Brand names belong to their owners.</p></div>
          <div className="flex flex-wrap gap-2"><Button asChild className={green}><a href={chat("I have a question about cars or fleets.")} target="_blank" rel="noopener noreferrer">WhatsApp {SALES.whatsappText}</a></Button><Button asChild variant="outline" className="min-h-11"><a href={SALES.callLink}><Phone className="size-4" /> Call {SALES.call}</a></Button></div>
        </div>
      </section>
    </div>
  );
}

export function Pic({ v, i = 0, eager, className }: { v: Vehicle; i?: number; eager?: boolean; className?: string }) {
  const src = v.photos[i];
  if (!src) return <span className={cn("grid aspect-[4/3] w-full place-items-center bg-surface text-sm text-muted-foreground", className)}>Photo on request</span>;
  return <span className="relative block"><img src={src} alt={v.yard ? `Innoson vehicle yard, not the ${v.name}` : v.name} width={640} height={480} loading={eager ? "eager" : "lazy"} decoding="async" className={cn("aspect-[4/3] w-full object-cover", className)} />{v.yard ? <span className="absolute inset-x-0 bottom-0 bg-primary/90 px-2 py-1 text-center text-xs font-semibold text-primary-foreground">Maker’s yard. Model photo on request</span> : null}</span>;
}
export function PriceText({ v, big }: { v: Vehicle; big?: boolean }) {
  const p = priceOf(v);
  return p ? <span><strong className={cn("text-primary tabular-nums", big ? "text-3xl" : "text-xl")}>{p.amount}</strong> <span className="text-sm text-muted-foreground">{p.note}</span></span> : <strong className="text-primary">Price by written quote</strong>;
}
export function ListButton({ name, className }: { name: string; className?: string }) {
  const { has, toggle } = useMyList(), on = has(name);
  return <Button type="button" variant={on ? "secondary" : "outline"} aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${name} ${on ? "from" : "to"} my list`} className={cn("min-h-11", className)} onClick={() => toggle(name)}>{on ? <Check className="size-4" /> : <Plus className="size-4" />} {on ? "In my list" : "My list"}</Button>;
}
export function VehicleCard({ v }: { v: Vehicle }) {
  return (
    <li className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-border bg-card">
      <Link to="/auto/$id" params={{ id: v.id }} tabIndex={-1} aria-hidden="true"><Pic v={v} /></Link>
      <div className="flex flex-1 flex-col p-4">
        <h3 className={h3}><Link to="/auto/$id" params={{ id: v.id }} className="hover:underline">{v.name}</Link></h3>
        <p className="mt-0.5! text-sm text-muted-foreground">{v.kind ?? `${BODY_LABEL[v.body]}, ${v.power.join(" or ").toLowerCase().replace(/\bev\b/g, "electric").replace(/\bcng/g, "CNG")}`}</p>
        {v.stat ? <p className="mt-2! text-sm">{v.stat}</p> : null}
        <p className="mt-3! mb-4! flex-1"><PriceText v={v} />{v.offer ? <span className="block text-sm text-muted-foreground">{v.offer.trim}{v.power.length > 1 ? `, ${v.offer.short.toLowerCase()}` : ""}</span> : null}</p>
        <div className="flex flex-wrap gap-2"><Button asChild className="min-h-11 flex-1"><Link to="/auto/$id" params={{ id: v.id }}>{priceOf(v) ? "See details" : "Get a price"}<span className="sr-only">, {v.name}</span></Link></Button><ListButton name={v.name} /></div>
      </div>
    </li>
  );
}
export const Pills = <T extends string>({ label, options, value, onChange, names }: { label: string; options: readonly T[]; value: T; onChange: (v: T) => void; names?: Partial<Record<T, string>> }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map((o) => <Button key={o} type="button" variant={value === o ? "default" : "outline"} aria-pressed={value === o} className="min-h-11 rounded-full" onClick={() => onChange(o)}>{names?.[o] ?? o}</Button>)}</div>
);
export const Faq = ({ items }: { items: [string, ReactNode][] }) => (
  <section className={cn(wrap, "max-w-4xl! py-12")}><h2 className={h2}>Questions</h2><div className="mt-5 divide-y divide-border border-y border-border">{items.map(([q, a]) => <details key={q} className="py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2! text-muted-foreground">{a}</p></details>)}</div></section>
);
export const SixYears = () => (
  <section className="hero-surface py-12"><div className={cn(wrap, "grid items-center gap-8 lg:grid-cols-2")}><div><h2 className={cn(h2, "text-primary-foreground!")}>The Power of Six</h2><p className="mt-3! max-w-lg text-primary-foreground/85">Buy a BAIC or ARCFOX from GET Energy and you get both. Terms and conditions apply, so ask for them in writing with your quote.</p></div>
    <dl className="grid grid-cols-2 gap-5 text-primary-foreground">{["vehicle warranty", "engine servicing"].map((x) => <div key={x} className="border-l-4 border-brand-green pl-4"><dt className="text-4xl font-extrabold sm:text-5xl">6 years</dt><dd className="mt-1">{x}</dd></div>)}</dl></div></section>
);
