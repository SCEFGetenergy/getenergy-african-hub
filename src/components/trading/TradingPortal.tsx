import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { RequestForm } from "@/components/site/RequestForm";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  alertMet, chartUrl, emptyWorkspace, fmt, INSTRUMENTS, journalCsv, lagosDay, localTime, MARKET_LABELS, MARKETS, newId, readWorkspace, result, riskPlan,
  type AlertPlan, type JournalEntry, type Market, type Risk, type Workspace,
} from "@/lib/trading";

export const VIEWS = { markets: "Markets", research: "Research notes", alerts: "Price plans", calendar: "Calendar", journal: "Journal", risk: "Risk calculator", learn: "Learn", access: "Request access" } as const;
export type View = keyof typeof VIEWS;

const KEY = "gets-trading-v1";
const card = "rounded-xl border border-border bg-card p-5";
const select = "h-11 w-full rounded-md border border-input bg-background px-3 text-sm";
const h2 = "text-2xl! font-bold normal-case!";
const h3 = "text-lg! font-bold normal-case!";
const num = (f: FormData, k: string) => { const v = String(f.get(k) ?? "").trim(); return v === "" ? null : Number(v); };
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const symbols = INSTRUMENTS.map((i) => <option key={i.symbol} value={i.symbol}>{i.symbol}, {i.name}</option>);

function load(): { ws: Workspace; saves: boolean } {
  try { return { ws: readWorkspace(JSON.parse(localStorage.getItem(KEY) ?? "null")) ?? emptyWorkspace(), saves: true }; }
  catch { return { ws: emptyWorkspace(), saves: false }; }
}
function download(name: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url; a.download = name; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function TradingPortal({ view, market, onView }: { view: View; market: Market | "All" | "Watchlist"; onView: (v: View) => void }) {
  // The saved workspace is read after the page is drawn, so the first draw matches what the server sent.
  const [{ ws, saves }, setState] = useState<{ ws: Workspace; saves: boolean }>(() => ({ ws: emptyWorkspace(), saves: true }));
  useEffect(() => setState(load()), []);
  const update = (change: Partial<Workspace>) => setState((s) => {
    const next = { ...s.ws, ...change };
    try { localStorage.setItem(KEY, JSON.stringify(next)); return { ws: next, saves: true }; } catch { return { ws: next, saves: false }; }
  });
  const tabs = useRef<HTMLDivElement>(null);
  useEffect(() => { tabs.current?.querySelector<HTMLElement>('[aria-current="page"]')?.scrollIntoView({ block: "nearest", inline: "center" }); }, [view]);
  const p = { ws, update };
  return (
    <div className="bg-surface pb-16">
      <div className="hero-surface px-4 py-10 sm:px-6">
        <div className="mx-auto w-full max-w-6xl">
          <p className="text-xs font-semibold tracking-[0.18em] text-brand-green-soft uppercase">Financial markets research</p>
          <h1 className="mt-2 text-3xl! font-bold normal-case! text-primary-foreground! sm:text-5xl!">GETS Trading</h1>
          <p className="mt-3! max-w-2xl text-primary-foreground/85">Trade smart. Think global. Follow forex, energy, clean technology and commodities, and keep your research, plans and practice trades in one place.</p>
          <p className="mt-4! max-w-2xl text-sm text-primary-foreground/75">For research and learning only. GET Energy shows no live prices here, does not place trades or hold money, and gives no investment advice. Trading can lose you money.</p>
        </div>
      </div>
      <nav aria-label="GETS Trading" className="sticky top-[72px] z-30 border-b border-border bg-background">
        <div ref={tabs} className="mx-auto flex w-full max-w-6xl gap-1 overflow-x-auto px-4 sm:px-6">
          {(Object.keys(VIEWS) as View[]).map((k) => (
            <button key={k} type="button" aria-current={view === k ? "page" : undefined} onClick={() => onView(k)}
              className={`min-h-12 cursor-pointer border-b-2 px-3 text-sm font-semibold whitespace-nowrap ${view === k ? "border-brand-green text-primary" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {VIEWS[k]}
            </button>
          ))}
        </div>
      </nav>
      <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6">
        {saves ? null : <p role="alert" className="mb-5! rounded-lg border border-destructive/40 bg-card p-4 text-sm">This browser is not letting us save. Your entries will be lost when you close the page, so download a copy from the Journal.</p>}
        {view === "markets" ? <Markets {...p} start={market} /> : view === "research" ? <Research {...p} /> : view === "alerts" ? <Alerts {...p} /> : view === "calendar" ? <Calendar {...p} />
          : view === "journal" ? <Journal {...p} /> : view === "risk" ? <RiskCalculator /> : view === "learn" ? <Learn /> : <Access />}
      </div>
    </div>
  );
}

type P = { ws: Workspace; update: (c: Partial<Workspace>) => void };
const Head = ({ title, children }: { title: string; children: ReactNode }) => <div className="mb-5 max-w-3xl"><h2 className={h2}>{title}</h2><p className="mt-1! text-muted-foreground">{children}</p></div>;
function Field({ label, children }: { label: string; children: (id: string) => ReactNode }) {
  const id = useId();
  return <div className="min-w-0"><Label htmlFor={id}>{label}</Label><div className="mt-1.5">{children(id)}</div></div>;
}
const Price = ({ name, label, optional }: { name: string; label: string; optional?: boolean }) => (
  <Field label={`${label}${optional ? " (optional)" : ""}`}>{(id) => <Input id={id} name={name} type="number" inputMode="decimal" min="0" step="any" required={!optional} className="h-11" />}</Field>
);
const Empty = ({ children }: { children: ReactNode }) => <p className="rounded-xl border border-dashed border-border bg-card p-6 text-center text-muted-foreground">{children}</p>;
const Remove = ({ what, onClick }: { what: string; onClick: () => void }) => <Button type="button" variant="outline" className="min-h-11" aria-label={`Remove ${what}`} onClick={onClick}>Remove</Button>;

function Markets({ ws, update, start }: P & { start: Market | "All" | "Watchlist" }) {
  const [filter, setFilter] = useState(start);
  const [q, setQ] = useState("");
  useEffect(() => setFilter(start), [start]);
  const s = q.trim().toLowerCase();
  const list = INSTRUMENTS.filter((i) => (filter === "All" || (filter === "Watchlist" ? ws.watch.includes(i.symbol) : i.market === filter)) && (!s || `${i.symbol} ${i.name}`.toLowerCase().includes(s)));
  return (
    <section>
      <Head title="Markets and watchlist">Pick a market, open its chart on TradingView, and save the ones you follow.</Head>
      <div className="flex flex-wrap gap-2">
        {(["Watchlist", "All", ...MARKETS] as const).map((m) => <Button key={m} className="min-h-11" variant={filter === m ? "default" : "outline"} aria-pressed={filter === m} onClick={() => setFilter(m)}>{m === "Watchlist" ? "My watchlist" : m === "All" ? "All" : MARKET_LABELS[m]}</Button>)}
      </div>
      <Input aria-label="Search instruments" placeholder="Search by name or symbol" value={q} onChange={(e) => setQ(e.target.value)} className="mt-3 h-11 max-w-md bg-background" />
      <p aria-live="polite" className="mt-3! text-sm text-muted-foreground">{list.length} shown, {ws.watch.length} on your watchlist</p>
      {list.length ? (
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((i) => {
            const on = ws.watch.includes(i.symbol);
            return (
              <li key={i.symbol} className="flex flex-col rounded-xl border border-border bg-card p-4">
                <p className="flex items-baseline justify-between gap-3"><b className="text-lg">{i.symbol}</b><span className="text-xs text-muted-foreground">{MARKET_LABELS[i.market]}</span></p>
                <p className="text-sm text-muted-foreground">{i.name}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button asChild variant="outline" className="min-h-11"><a href={chartUrl(i)} target="_blank" rel="noopener noreferrer">Open chart</a></Button>
                  <Button variant={on ? "secondary" : "outline"} className="min-h-11" aria-pressed={on} aria-label={`${on ? "Remove" : "Add"} ${i.symbol} ${on ? "from" : "to"} watchlist`} onClick={() => update({ watch: on ? ws.watch.filter((x) => x !== i.symbol) : [...ws.watch, i.symbol] })}>{on ? "On watchlist" : "Add to watchlist"}</Button>
                </div>
              </li>
            );
          })}
        </ul>
      ) : <div className="mt-3"><Empty>{filter === "Watchlist" && !s ? "Your watchlist is empty. Choose All and add the markets you follow." : "Nothing matches. Try another name or market."}</Empty></div>}
    </section>
  );
}

const CHECKS = { session: "Check market hours and holidays", events: "Review economic and company news", trend: "Review the price trend, support and resistance", levels: "Note the previous high and low, and the 50-period average", scenario: "Write your plan and what would prove it wrong", risk: "Review how much you could lose" };
function Research({ ws, update }: P) {
  const day = lagosDay();
  const [note, setNote] = useState(ws.notes[day] ?? "");
  const [saved, setSaved] = useState("");
  const past = Object.entries(ws.notes).filter(([d, n]) => d !== day && n.trim()).sort(([a], [b]) => b.localeCompare(a));
  return (
    <section>
      <Head title="Research notes">Work through the daily checklist and write down what you saw. The checklist starts fresh each day, Lagos time.</Head>
      <div className="grid gap-5 lg:grid-cols-2">
        <fieldset className={card}><legend className="sr-only">Daily checklist</legend><h3 className={h3}>Today's checklist</h3>
          {Object.entries(CHECKS).map(([k, label]) => (
            <label key={k} className="flex min-h-11 items-center gap-3 border-b border-border py-2 last:border-0"><input type="checkbox" className="size-5 shrink-0" checked={ws.checks[day]?.[k] ?? false} onChange={(e) => update({ checks: { ...ws.checks, [day]: { ...ws.checks[day], [k]: e.target.checked } } })} /><span>{label}</span></label>
          ))}
        </fieldset>
        <form className={card} onSubmit={(e) => { e.preventDefault(); update({ notes: { ...ws.notes, [day]: note } }); setSaved("Notes saved."); }}>
          <h3 className={h3}><label htmlFor="tr-note">Today's notes</label></h3>
          <Textarea id="tr-note" rows={9} maxLength={10000} className="mt-3" placeholder="Prices you saw and when, your sources, your plan and your doubts" value={note} onChange={(e) => { setNote(e.target.value); setSaved(""); }} />
          <div className="mt-3 flex items-center gap-3"><Button type="submit" className="min-h-11">Save notes</Button><span role="status" className="text-sm">{saved}</span></div>
        </form>
      </div>
      {past.length ? <div className="mt-6 space-y-3"><h3 className={h3}>Earlier notes</h3>{past.map(([d, n]) => <details key={d} className={card}><summary className="cursor-pointer font-semibold">{d}</summary><p className="mt-3! break-words whitespace-pre-wrap">{n}</p></details>)}</div> : null}
    </section>
  );
}

function Alerts({ ws, update }: P) {
  const [msg, setMsg] = useState("");
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), threshold = num(f, "threshold");
    if (!threshold || !(threshold > 0)) return;
    update({ alerts: [{ id: newId(), symbol: text(f, "symbol"), direction: f.get("direction") === "below" ? "below" : "above", threshold, note: text(f, "note"), last: "" }, ...ws.alerts] });
    e.currentTarget.reset();
  }
  function check(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), symbol = text(f, "symbol"), price = num(f, "price"), time = text(f, "time").replace("T", " ");
    if (!price || !(price > 0)) return;
    const mine = ws.alerts.filter((a) => a.symbol === symbol), hits = mine.filter((a) => alertMet(a, price)).length;
    update({ alerts: ws.alerts.map((a) => (a.symbol === symbol ? { ...a, last: `${alertMet(a, price) ? "Reached" : "Not reached"} at ${fmt(price)}, ${time}` } : a)) });
    setMsg(mine.length ? `${hits} of ${mine.length} price plan${mine.length === 1 ? "" : "s"} for ${symbol} reached.` : `You have no price plans for ${symbol}.`);
  }
  const line = (a: AlertPlan) => `${a.symbol} ${a.direction === "above" ? "at or above" : "at or below"} ${fmt(a.threshold)}`;
  return (
    <section>
      <Head title="Price plans">Set the prices that matter to you, then type in a price you have seen to check them. We do not watch prices or send alerts for you.</Head>
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={add} className={`${card} grid gap-4 sm:grid-cols-2`}><h3 className={`${h3} sm:col-span-2`}>Add a price plan</h3>
          <div className="sm:col-span-2"><Field label="Instrument">{(id) => <select id={id} name="symbol" className={select}>{symbols}</select>}</Field></div>
          <Field label="When the price is">{(id) => <select id={id} name="direction" className={select}><option value="above">At or above</option><option value="below">At or below</option></select>}</Field>
          <Price name="threshold" label="Price" />
          <div className="sm:col-span-2"><Field label="Note (optional)">{(id) => <Input id={id} name="note" maxLength={300} className="h-11" />}</Field></div>
          <Button type="submit" className="min-h-11 sm:col-span-2">Save price plan</Button>
        </form>
        <form onSubmit={check} className={`${card} grid content-start gap-4 sm:grid-cols-2`}><h3 className={`${h3} sm:col-span-2`}>Check a price you saw</h3>
          <div className="sm:col-span-2"><Field label="Instrument">{(id) => <select id={id} name="symbol" className={select}>{symbols}</select>}</Field></div>
          <Price name="price" label="Price you saw" />
          <Field label="When">{(id) => <Input id={id} name="time" type="datetime-local" required defaultValue={localTime()} className="h-11" />}</Field>
          <Button type="submit" variant="outline" className="min-h-11 sm:col-span-2">Check my plans</Button>
          <p role="status" className="text-sm sm:col-span-2">{msg}</p>
        </form>
      </div>
      <div className="mt-5">{ws.alerts.length ? <ul className="space-y-3">{ws.alerts.map((a) => <li key={a.id} className={`${card} flex flex-wrap items-center gap-3`}><div className="min-w-0 flex-1 basis-60"><b>{line(a)}</b><p className="text-sm break-words text-muted-foreground">{a.last || "Not checked yet"}{a.note ? `. ${a.note}` : ""}</p></div><Remove what={line(a)} onClick={() => update({ alerts: ws.alerts.filter((x) => x.id !== a.id) })} /></li>)}</ul> : <Empty>No price plans yet.</Empty>}</div>
    </section>
  );
}

function Calendar({ ws, update }: P) {
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), name = text(f, "name");
    if (!name) return;
    update({ events: [...ws.events, { id: newId(), name, time: text(f, "time"), note: text(f, "note") }] });
    e.currentTarget.reset();
  }
  const list = [...ws.events].sort((a, b) => a.time.localeCompare(b.time));
  return (
    <section>
      <Head title="Calendar">Write down the announcements you are waiting for. For official release times, use the <a className="font-semibold text-primary underline" href="https://www.tradingview.com/economic-calendar/" target="_blank" rel="noopener noreferrer">TradingView economic calendar</a>.</Head>
      <form onSubmit={add} className={`${card} grid gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_2fr_auto] lg:items-end`}>
        <Field label="Event">{(id) => <Input id={id} name="name" required maxLength={200} placeholder="Central bank rate decision" className="h-11" />}</Field>
        <Field label="Date and time">{(id) => <Input id={id} name="time" type="datetime-local" required defaultValue={localTime()} className="h-11" />}</Field>
        <Field label="Source or note (optional)">{(id) => <Input id={id} name="note" maxLength={300} className="h-11" />}</Field>
        <Button type="submit" className="min-h-11">Add event</Button>
      </form>
      <div className="mt-5">{list.length ? <ul className="space-y-3">{list.map((e) => <li key={e.id} className={`${card} flex flex-wrap items-center gap-3`}><div className="min-w-0 flex-1 basis-60"><b className="break-words">{e.name}</b><p className="text-sm break-words text-muted-foreground">{e.time.replace("T", " ")}{e.note ? `. ${e.note}` : ""}</p></div><Remove what={e.name} onClick={() => update({ events: ws.events.filter((x) => x.id !== e.id) })} /></li>)}</ul> : <Empty>No events yet.</Empty>}</div>
    </section>
  );
}

function Journal({ ws, update }: P) {
  const [msg, setMsg] = useState("");
  const file = useRef<HTMLInputElement>(null);
  function add(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget), entry = num(f, "entry"), qty = num(f, "qty"), exit = num(f, "exit");
    if (!entry || !qty || !(entry > 0 && qty > 0) || (exit !== null && !(exit > 0))) return setMsg("Enter prices and a quantity above zero.");
    const j: JournalEntry = { id: newId(), date: text(f, "date"), symbol: text(f, "symbol"), side: f.get("side") === "Short" ? "Short" : "Long", type: text(f, "type"), entry, exit, qty, note: text(f, "note") };
    update({ journal: [j, ...ws.journal] }); setMsg("Entry saved."); e.currentTarget.reset();
  }
  async function restore(f: File | undefined) {
    if (!f) return;
    let next: Workspace | null = null;
    try { next = readWorkspace(JSON.parse(await f.text())); } catch { /* handled below */ }
    if (file.current) file.current.value = "";
    if (!next) return setMsg("That file is not a GETS Trading copy.");
    // entries already here are kept
    const merge = <T extends { id: string }>(a: T[], b: T[]) => [...a, ...b.filter((x) => !a.some((y) => y.id === x.id))];
    update({ watch: [...new Set([...ws.watch, ...next.watch])], alerts: merge(ws.alerts, next.alerts), events: merge(ws.events, next.events), journal: merge(ws.journal, next.journal), notes: { ...next.notes, ...ws.notes }, checks: { ...next.checks, ...ws.checks } });
    setMsg("Your copy has been added to this browser.");
  }
  return (
    <section>
      <Head title="Trading journal">Record practice or past trades and what you learned. Results are price difference × quantity only. They leave out fees, currency conversion, leverage and contract sizes.</Head>
      <form onSubmit={add} className={`${card} grid gap-4 sm:grid-cols-2 lg:grid-cols-4`}>
        <div className="sm:col-span-2"><Field label="Instrument">{(id) => <select id={id} name="symbol" className={select}>{symbols}</select>}</Field></div>
        <Field label="Date">{(id) => <Input id={id} name="date" type="date" required defaultValue={lagosDay()} className="h-11" />}</Field>
        <Field label="Side">{(id) => <select id={id} name="side" className={select}><option value="Long">Long (buy)</option><option value="Short">Short (sell)</option></select>}</Field>
        <Price name="entry" label="Entry price" /><Price name="exit" label="Exit price" optional /><Price name="qty" label="Quantity" />
        <Field label="Record type">{(id) => <select id={id} name="type" className={select}><option>Demo</option><option>Observed</option><option>Real trade, entered by hand</option></select>}</Field>
        <div className="sm:col-span-2 lg:col-span-4"><Field label="Notes and lessons (optional)">{(id) => <Textarea id={id} name="note" rows={3} maxLength={2000} />}</Field></div>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4"><Button type="submit" className="min-h-11">Save entry</Button><span role="status" className="text-sm">{msg}</span></div>
      </form>
      <div className="mt-5">{ws.journal.length ? (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-border text-muted-foreground"><tr>{["Date", "Instrument", "Side", "Entry", "Exit", "Quantity", "Result", "Notes", ""].map((h, i) => <th key={i} scope="col" className={`px-3 py-3 font-semibold ${i > 2 && i < 7 ? "text-right" : ""}`}>{h || <span className="sr-only">Remove</span>}</th>)}</tr></thead>
            <tbody>{ws.journal.map((j) => { const r = result(j); return (
              <tr key={j.id} className="border-b border-border align-top last:border-0"><td className="px-3 py-3 whitespace-nowrap">{j.date}</td><td className="px-3 py-3 font-semibold">{j.symbol}</td><td className="px-3 py-3">{j.side}<span className="block text-xs text-muted-foreground">{j.type}</span></td>
                <td className="px-3 py-3 text-right tabular-nums">{fmt(j.entry)}</td><td className="px-3 py-3 text-right tabular-nums">{j.exit == null ? "Open" : fmt(j.exit)}</td><td className="px-3 py-3 text-right tabular-nums">{fmt(j.qty)}</td><td className="px-3 py-3 text-right font-semibold tabular-nums">{r == null ? "–" : `${r > 0 ? "+" : ""}${fmt(r)}`}</td>
                <td className="max-w-60 px-3 py-3 break-words">{j.note}</td><td className="px-3 py-2"><Remove what={`${j.symbol} entry from ${j.date}`} onClick={() => update({ journal: ws.journal.filter((x) => x.id !== j.id) })} /></td></tr>); })}</tbody>
          </table>
        </div>
      ) : <Empty>No journal entries yet.</Empty>}</div>
      <div className={`${card} mt-5`}><h3 className={h3}>Keep a copy</h3><p className="mt-1! text-sm text-muted-foreground">Everything here is saved only in this browser on this device. GET Energy cannot see it. Download a copy to keep it safe or move it to another device.</p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" className="min-h-11" disabled={!ws.journal.length} onClick={() => download("GETS-Trading-journal.csv", journalCsv(ws.journal), "text/csv;charset=utf-8")}>Download journal for Excel</Button>
          <Button variant="outline" className="min-h-11" onClick={() => download("GETS-Trading-copy.json", JSON.stringify(ws, null, 2), "application/json")}>Download everything</Button>
          <Button variant="outline" className="min-h-11" onClick={() => file.current?.click()}>Restore a copy</Button>
          <input ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Restore a copy" onChange={(e) => restore(e.target.files?.[0])} />
        </div>
      </div>
    </section>
  );
}

function RiskCalculator() {
  const [r, setR] = useState<Risk | null | undefined>();
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setR(riskPlan(num(f, "balance") ?? 0, num(f, "percent") ?? 0, num(f, "entry") ?? 0, num(f, "stop") ?? 0, num(f, "target")));
  }
  const out: [string, string][] = r ? [["Most you would lose", fmt(r.cash)], ["Distance from entry to stop", fmt(r.distance)], ["Quantity that fits that loss", fmt(r.units)], ["Target compared with risk", r.ratio === null ? "Add a target" : `${fmt(Math.round(r.ratio * 100) / 100)} to 1`]] : [];
  return (
    <section>
      <Head title="Risk calculator">Work out a quantity from the amount you are prepared to lose. You choose every figure. This is arithmetic, not a suggestion to trade.</Head>
      <div className="grid gap-5 lg:grid-cols-2">
        <form onSubmit={submit} className={`${card} grid gap-4 sm:grid-cols-2`}>
          <Price name="balance" label="Account amount" /><Price name="percent" label="Risk, % of account" /><Price name="entry" label="Entry price" /><Price name="stop" label="Stop price" /><Price name="target" label="Target price" optional />
          <Button type="submit" className="min-h-11 sm:col-span-2">Calculate</Button>
        </form>
        <div className={card} role="status"><h3 className={h3}>Result</h3>
          {r === undefined ? <p className="mt-3! text-muted-foreground">Fill in the figures and press Calculate.</p> : r === null ? <p className="mt-3!">Check your figures. Risk must be 100% or less, the stop must differ from the entry, and a target must be on the opposite side of the entry from the stop.</p>
            : <dl className="mt-3 divide-y divide-border">{out.map(([k, v]) => <div key={k} className="flex items-baseline justify-between gap-4 py-3"><dt>{k}</dt><dd className="text-xl font-bold tabular-nums">{v}</dd></div>)}</dl>}
          <p className="mt-4! text-sm text-muted-foreground">Assumes the price and your account use the same currency and one unit moves one for one. It does not fit forex lots, futures or leveraged trades without converting contract size and currency. Prices can jump past a stop, so a real loss can be bigger.</p>
        </div>
      </div>
    </section>
  );
}

function Learn() {
  const items = [
    ["TradingView", "Charts, economic calendar and price alerts. An independent service, not run by GET Energy.", "https://www.tradingview.com/"],
    ["MetaTrader 5", "A trading platform with practice accounts. Choosing and checking a broker is up to you.", "https://www.metatrader5.com/"],
    ["SEC Nigeria", "Check whether a broker, fund or investment offer is registered before you send money.", "https://sec.gov.ng/"],
  ] as const;
  return (
    <section>
      <Head title="Learn">Build the basics before you risk money.</Head>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className={card}><h3 className={h3}>GET Academy</h3><p className="mt-2! text-muted-foreground">Register your interest in market basics, risk, chart reading and keeping a trading journal.</p><Button asChild className="mt-4 min-h-11"><Link to="/contact" search={{ about: "training" } as never}>Register interest</Link></Button></div>
        {items.map(([t, d, h]) => <div key={t} className={card}><h3 className={h3}>{t}</h3><p className="mt-2! text-muted-foreground">{d}</p><Button asChild variant="outline" className="mt-4 min-h-11"><a href={h} target="_blank" rel="noopener noreferrer">Visit {t}</a></Button></div>)}
      </div>
    </section>
  );
}

const Access = () => (
  <section className="max-w-2xl">
    <RequestForm requestType="trading-access" serviceName="GETS Trading access" title="Request access" submitLabel="Send request"
      description="Tell us what you would like from a future GETS Trading account. The research tools here are free to use without one."
      fields={[
        { name: "contact_name", label: "Full name", type: "text", required: true },
        { name: "contact_email", label: "Email address", type: "email", required: true },
        { name: "contact_phone", label: "Phone / WhatsApp", type: "tel" },
        { name: "interest", label: "Area of interest", type: "select", options: ["Market research", "Trading education", "Demo practice", "Corporate research"], required: true },
        { name: "notes", label: "Anything else?", type: "textarea" },
      ]} />
  </section>
);
