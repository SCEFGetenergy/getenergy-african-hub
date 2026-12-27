/** GETS Trading: instrument list, saved workspace and the arithmetic behind the planning tools. */
export const MARKETS = ["Forex", "Energy", "Renewables", "EV", "Commodities", "Other"] as const;
export type Market = (typeof MARKETS)[number];
export const MARKET_LABELS: Record<Market, string> = { Forex: "Forex", Energy: "Energy shares", Renewables: "Renewables", EV: "EV and mobility", Commodities: "Commodities", Other: "Other shares" };

export type Instrument = { symbol: string; name: string; market: Market; chart: string };
const I = (symbol: string, name: string, market: Market, chart: string): Instrument => ({ symbol, name, market, chart });

export const INSTRUMENTS: Instrument[] = [
  I("EUR/USD", "Euro / US dollar", "Forex", "FX:EURUSD"), I("GBP/USD", "British pound / US dollar", "Forex", "FX:GBPUSD"),
  I("USD/JPY", "US dollar / Japanese yen", "Forex", "FX:USDJPY"), I("USD/CHF", "US dollar / Swiss franc", "Forex", "FX:USDCHF"),
  I("AUD/USD", "Australian dollar / US dollar", "Forex", "FX:AUDUSD"),
  I("XOM", "ExxonMobil", "Energy", "NYSE:XOM"), I("CVX", "Chevron", "Energy", "NYSE:CVX"), I("SHEL", "Shell ADR", "Energy", "NYSE:SHEL"),
  I("BP", "BP ADR", "Energy", "NYSE:BP"), I("TTE", "TotalEnergies ADR", "Energy", "NYSE:TTE"),
  I("FSLR", "First Solar", "Renewables", "NASDAQ:FSLR"), I("ENPH", "Enphase Energy", "Renewables", "NASDAQ:ENPH"),
  I("NEE", "NextEra Energy", "Renewables", "NYSE:NEE"), I("GEV", "GE Vernova", "Renewables", "NYSE:GEV"),
  I("TSLA", "Tesla", "EV", "NASDAQ:TSLA"), I("1211.HK", "BYD", "EV", "HKEX:1211"), I("NIO", "NIO", "EV", "NYSE:NIO"), I("LI", "Li Auto", "EV", "NASDAQ:LI"),
  I("BRN1!", "Brent crude oil futures", "Commodities", "ICEEUR:BRN1!"), I("CL1!", "WTI crude oil futures", "Commodities", "NYMEX:CL1!"),
  I("NG1!", "Natural gas futures", "Commodities", "NYMEX:NG1!"),
  I("AAPL", "Apple", "Other", "NASDAQ:AAPL"), I("MSFT", "Microsoft", "Other", "NASDAQ:MSFT"), I("NVDA", "NVIDIA", "Other", "NASDAQ:NVDA"),
  I("GOOGL", "Alphabet", "Other", "NASDAQ:GOOGL"), I("AMZN", "Amazon", "Other", "NASDAQ:AMZN"), I("META", "Meta Platforms", "Other", "NASDAQ:META"),
  I("KO", "Coca-Cola", "Other", "NYSE:KO"), I("PEP", "PepsiCo", "Other", "NASDAQ:PEP"), I("PLTR", "Palantir", "Other", "NASDAQ:PLTR"), I("AVGO", "Broadcom", "Other", "NASDAQ:AVGO"),
];
export const chartUrl = (i: Instrument) => `https://www.tradingview.com/chart/?symbol=${encodeURIComponent(i.chart)}`;

const DEFAULT_WATCH = ["AAPL", "MSFT", "NVDA", "GOOGL", "AMZN", "META", "TSLA", "KO", "PEP", "PLTR", "AVGO", "FSLR", "ENPH", "NEE", "1211.HK", "EUR/USD", "GBP/USD", "USD/JPY", "USD/CHF", "AUD/USD"];

export type AlertPlan = { id: string; symbol: string; direction: "above" | "below"; threshold: number; note: string; last: string };
export type CalendarEvent = { id: string; name: string; time: string; note: string };
export type JournalEntry = { id: string; date: string; symbol: string; side: "Long" | "Short"; type: string; entry: number; exit: number | null; qty: number; note: string };
export type Workspace = { watch: string[]; alerts: AlertPlan[]; events: CalendarEvent[]; journal: JournalEntry[]; notes: Record<string, string>; checks: Record<string, Record<string, boolean>> };
export const emptyWorkspace = (): Workspace => ({ watch: [...DEFAULT_WATCH], alerts: [], events: [], journal: [], notes: {}, checks: {} });

const isObj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object" && !Array.isArray(v);
const str = (v: unknown, max = 2000) => (typeof v === "string" ? v.slice(0, max) : "");
const pos = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v > 0;
const rows = (v: unknown) => (Array.isArray(v) ? v.filter(isObj).slice(0, 5000) : []);

/** Reads a saved or imported workspace, dropping anything that is not in the expected shape. */
export function readWorkspace(raw: unknown): Workspace | null {
  if (!isObj(raw) || !Array.isArray(raw["watch"])) return null;
  const known = new Set(INSTRUMENTS.map((i) => i.symbol));
  const notes: Workspace["notes"] = {}, checks: Workspace["checks"] = {};
  if (isObj(raw["notes"])) for (const [k, v] of Object.entries(raw["notes"])) if (typeof v === "string") notes[k] = v.slice(0, 10000);
  if (isObj(raw["checks"])) for (const [k, v] of Object.entries(raw["checks"])) if (isObj(v)) checks[k] = Object.fromEntries(Object.entries(v).map(([a, b]) => [a, b === true]));
  return {
    watch: raw["watch"].filter((x): x is string => known.has(x as string)), notes, checks,
    alerts: rows(raw["alerts"]).filter((a) => pos(a["threshold"]) && known.has(a["symbol"] as string)).map((a) => ({ id: str(a["id"]) || newId(), symbol: str(a["symbol"]), direction: a["direction"] === "below" ? "below" : "above", threshold: a["threshold"] as number, note: str(a["note"]), last: str(a["last"]) })),
    events: rows(raw["events"]).filter((a) => str(a["name"]) && str(a["time"])).map((a) => ({ id: str(a["id"]) || newId(), name: str(a["name"], 200), time: str(a["time"], 16), note: str(a["note"]) })),
    journal: rows(raw["journal"]).filter((a) => pos(a["entry"]) && pos(a["qty"]) && (a["exit"] == null || pos(a["exit"]))).map((a) => ({ id: str(a["id"]) || newId(), date: str(a["date"], 10), symbol: str(a["symbol"], 40), side: a["side"] === "Short" ? "Short" : "Long", type: str(a["type"], 40), entry: a["entry"] as number, exit: (a["exit"] as number | null) ?? null, qty: a["qty"] as number, note: str(a["note"]) })),
  };
}

export const newId = () => crypto.randomUUID();
export const lagosDay = (d = new Date()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);
export const localTime = (d = new Date()) => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
export const fmt = (n: number) => (Number.isFinite(n) ? n.toLocaleString("en-GB", { maximumFractionDigits: 6 }) : "–");

export const result = (j: JournalEntry) => (j.exit == null ? null : Number(((j.side === "Long" ? j.exit - j.entry : j.entry - j.exit) * j.qty).toFixed(8)));
export const alertMet = (a: AlertPlan, price: number) => (a.direction === "above" ? price >= a.threshold : price <= a.threshold);

export type Risk = { cash: number; distance: number; units: number; ratio: number | null };
/** Units = cash at risk ÷ distance to the stop. Null when the figures cannot give a sensible answer. */
export function riskPlan(balance: number, percent: number, entry: number, stop: number, target: number | null): Risk | null {
  const distance = Math.abs(entry - stop);
  if (!(balance > 0 && percent > 0 && percent <= 100 && entry > 0 && stop > 0 && distance > 0)) return null;
  // a target on the same side as the stop is not a target
  if (target !== null && !(target > 0 && (target - entry) * (entry - stop) > 0)) return null;
  const cash = (balance * percent) / 100;
  return { cash, distance, units: cash / distance, ratio: target === null ? null : Math.abs(target - entry) / distance };
}

const cell = (v: string | number | null) => {
  let s = v == null ? "" : String(v);
  if (typeof v !== "number" && /^\s*[=+\-@]/.test(s)) s = `'${s}`; // stops a spreadsheet running text as a formula
  return `"${s.replace(/"/g, '""')}"`;
};
export const journalCsv = (list: JournalEntry[]) =>
  [["Date", "Instrument", "Side", "Record type", "Entry", "Exit", "Quantity", "Price x quantity result", "Notes"], ...list.map((j) => [j.date, j.symbol, j.side, j.type, j.entry, j.exit, j.qty, result(j), j.note])]
    .map((r) => r.map(cell).join(",")).join("\r\n");
