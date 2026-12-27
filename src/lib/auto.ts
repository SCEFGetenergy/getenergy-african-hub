import { useCallback, useEffect, useState } from "react";
import { BAIC, cash, hasSixYears, type Offer } from "@/data/auto/baic";
import { carPhoto, modelId, WORK_PHOTO, type CarPhoto } from "@/data/auto/car-photos";
import type { Body } from "@/data/auto/types";
import { VEHICLE_BRANDS } from "@/data/auto/vehicle-brands";
import { wulingDetail } from "@/data/auto/wuling";

/** GET AUTO catalogue: BAIC and SHACMAN with prices, every other brand by written quote. */
export type Vehicle = {
  id: string; name: string; brand: string; country: string; body: Body; power: string[]; photos: string[];
  line?: string; kind?: string; stat?: string; fuel?: string; highlights?: string[]; facts?: [string, string][];
  /** BAIC list price, before VAT. */ offer?: Offer;
  /** Truck price in US dollars, delivered to Lagos Port, duty paid. */ usd?: number;
  six?: boolean; photoNote?: string; credit?: CarPhoto; /** The photo shows the maker's yard, not the model. */ yard?: boolean;
};

export const TRUCK_PRICE_UNTIL = "2027-01-08";
/** Truck prices drop off the site by themselves once the supplier's date has passed. */
export const truckPriceLive = (now = new Date()) => now.getTime() <= new Date(`${TRUCK_PRICE_UNTIL}T23:59:59+01:00`).getTime();

export const BAIC_RANGE: Vehicle[] = BAIC.map((m) => ({
  id: m.id, name: m.name, brand: "BAIC", country: "China", body: m.body, power: m.power, photos: m.photos, line: m.line, facts: m.facts, kind: m.kind, stat: m.key, fuel: m.fuel,
  highlights: m.highlights, six: hasSixYears(m.make), ...(m.offer ? { offer: m.offer } : {}),
}));

const truck = (name: string, fuel: string, tank: string, usd: number, range: string, line: string, photos: string[], photoNote?: string): Vehicle => ({
  id: modelId(name), name, brand: "SHACMAN", country: "China", body: "truck", power: [fuel], photos, line, usd, kind: `${fuel} tractor head, 6×4`,
  ...(photoNote ? { photoNote } : {}),
  facts: [["Gas tanks", tank], ["Range, maker’s figure", range], ["Engine", "Weichai 430 HP, 12.54 litres"], ["Gearbox", "FAST 12-speed"], ["Axles", "HANDE"], ["Total weight it can pull", "120 tonnes"], ["Top speed", "90 km/h"], ["Cab", "High-roof sleeper, no air conditioning"], ["Payment", "20% deposit, balance before shipment"], ["Warranty", "Two years, unlimited mileage"]],
});
export const TRUCKS: Vehicle[] = [
  truck("SHACMAN X3000 CNG 2080L", "CNG", "8 × 260 litres, CNG", 72000, "500 km", "The lowest price. Good for regular routes.", ["/__l5e/assets-v1/de537726-c671-424a-90e7-5f408c37f6bd/shacman-2080l-cng.jpg"]),
  truck("SHACMAN X3000 LNG 2700L", "LNG", "2 × 1,350 litres, LNG", 73000, "2,200 km", "The longest range. Built for cross-country haulage.", ["/__l5e/assets-v1/60596a40-330b-4228-b223-ca9185f42e46/shacman-2700l-lng.jpg"]),
  truck("SHACMAN X3000 CNG 3120L", "CNG", "12 × 260 litres, CNG", 75000, "Confirmed in your quote", "More gas on board, fewer stops.", ["/__l5e/assets-v1/5ca4db7b-2135-4087-beed-497fb5b13762/shacman-4160l-cng.jpg"], "Photo shows the 4160L. The 3120L carries fewer tanks."),
  truck("SHACMAN X3000 CNG 4160L", "CNG", "16 × 260 litres, CNG", 77000, "1,200 km", "The biggest CNG tank in the range.", ["/__l5e/assets-v1/0b25c063-313f-4091-96af-a2ab6ae98614/shacman-side.jpg", "/__l5e/assets-v1/5ca4db7b-2135-4087-beed-497fb5b13762/shacman-4160l-cng.jpg"]),
];

const SHAPES: [RegExp, Body][] = [
  [/Hilux|L200|Ranger|Navara|D-Max/, "pickup"], [/Hiace|Transit|Sprinter|Partner|Mitra|EV50|Rongguang|Formo|Confero|Darion/, "van"], [/NPR/, "truck"],
  [/Dolphin|Leaf|ID\.3|Prius|Rio|Air ev|Binguo|Cloud/, "hatch"], [/Seal|Model 3|IONIQ 6|EQE|EQS|Accord|Civic|Corolla$|Camry|Class|Elantra|Cerato|Almera|^301|^ES|IVM Fox/, "sedan"],
];
const FUEL: [RegExp, string[]][] = [
  [/DM-i|iDD/, ["Plug-in hybrid"]], [/^Darion|^Eksion/, ["EV", "Plug-in hybrid"]], [/^Prius|^Tiggo/, ["Hybrid", "Plug-in hybrid"]], [/^Deepal/, ["EV", "Plug-in hybrid"]], [/^Niro/, ["Hybrid", "Plug-in hybrid", "EV"]], [/ Hybrid$/, ["Hybrid"]],
];
const listed: Vehicle[] = VEHICLE_BRANDS.flatMap((b) => b.models.map((raw): Vehicle => {
  const model = raw.startsWith("Tiggo 8") ? "Tiggo 8 Pro" : raw, name = `${b.name.replace(/ \(.*/, "")} ${model}`, id = modelId(name), p = carPhoto(id);
  return {
    id, name, brand: b.name, country: b.country, body: SHAPES.find(([re]) => re.test(model))?.[1] ?? "suv", power: b.group === "ev" ? FUEL.find(([re]) => re.test(model))?.[1] ?? ["EV"] : b.powertrains,
    photos: p ? [p.photo.src] : [], ...(p ? { credit: p.photo, ...(p.note ? { photoNote: p.note } : {}), ...(p.yard ? { yard: true } : {}) } : {}), ...wulingDetail(id),
  };
}));
const own: Vehicle[] = [
  { id: "chery-q", name: "Chery Q", brand: "Chery", country: "China", body: "hatch", power: ["EV"], photos: ["/__l5e/assets-v1/15291758-fb66-4f98-84ea-88aada8cdd38/chery-q-electric.jpg"], line: "Small, smart and fully electric. Easy to park. Easy to charge.", facts: [["Range, maker’s claim", "Up to 420 km"], ["Warranty, maker’s offer", "6 years. Confirm in your quote"]] },
  { id: "chery-arrizo-5", name: "Chery Arrizo 5", brand: "Chery", country: "China", body: "sedan", power: ["Confirmed in your quote"], photos: ["/__l5e/assets-v1/27c7ec13-3154-4787-b785-0ad0896d35ec/chery-arrizo-5-front.jpg", "/__l5e/assets-v1/b243c580-fdf8-4e4e-b1d9-bd1482cbf5e1/chery-arrizo-5-rear.jpg"], line: "A sharp family saloon with a bold front.", facts: [["Model year", "2025"], ["Warranty, maker’s offer", "6 years. Confirm in your quote"]] },
];
/** Brands GET AUTO sources to order. It is not their authorised dealer. */
export const OTHER: Vehicle[] = [...new Map([...listed.filter((v) => v.brand === "Wuling"), ...own, ...listed.filter((v) => v.brand !== "Wuling")].map((v) => [v.id, v])).values()];
export const OTHER_BRANDS = [...new Set(OTHER.map((v) => v.brand))];
export const VEHICLES: Vehicle[] = [...BAIC_RANGE, ...TRUCKS, ...OTHER];
export const vehicleById = (id: string) => VEHICLES.find((v) => v.id === id);
/** "BYD Niro (EV)" in a list is still that model. */
export const vehicleByName = (name: string) => VEHICLES.find((v) => v.name === name || name.startsWith(`${v.name} (`));
export const BODY_LABEL: Record<Body, string> = { suv: "SUV", sedan: "Saloon car", hatch: "Small car", pickup: "Pickup", van: "Van", truck: "Truck", bus: "Bus", machine: "Machine", unit: "Power unit" };

/** Price to show, with what it leaves out. Null means a written quote. */
export function priceOf(v: Vehicle): { amount: string; note: string } | null {
  if (v.offer) return { amount: cash(v.offer), note: "plus VAT" };
  if (v.usd && truckPriceLive()) return { amount: `US$${v.usd.toLocaleString("en-NG")}`, note: "delivered to Lagos Port, duty paid" };
  return null;
}

export const WORK: { name: string; text: string; photo: string }[] = [
  { name: "Vans and delivery vehicles", text: "Last-mile delivery, logistics and e-commerce.", photo: WORK_PHOTO.van },
  { name: "Buses", text: "Staff transport, schools and passenger routes.", photo: WORK_PHOTO.bus },
  { name: "Pickups and support vehicles", text: "Field teams, maintenance and site support.", photo: WORK_PHOTO.pickup },
  { name: "Construction machines", text: "Electric and CNG machines for building sites.", photo: WORK_PHOTO.machine },
];
export const CHARGERS = [
  { name: "7 kW AC wall charger", use: "Homes and small offices", note: "Charges overnight", group: "AC" },
  { name: "20–40 kW DC charger", use: "Dealers, workshops and small fleets", note: "Several cars a day", group: "DC" },
  { name: "60–80 kW DC charger", use: "Hotels, malls and fleet yards", note: "Can serve two cars", group: "DC" },
  { name: "120–240 kW DC charger", use: "Busy public stations and buses", note: "Short stops", group: "DC" },
  { name: "Battery storage", use: "Sites with weak or costly grid power", note: "Stores power for charging", group: "Storage" },
] as const;

/* ---------- Sums ---------- */
export type FleetInput = { cars: number; km: number; days: number; litres: number; fuel: number; kwh: number; power: number; hours: number };
/** Monthly energy cost, and 7 kW chargers needed to refill the fleet overnight. */
export function fleetCost(v: FleetInput) {
  const hundreds = (v.cars * v.km * v.days) / 100, night = (v.cars * v.km * v.kwh) / 100;
  return { now: hundreds * v.litres * v.fuel, electric: hundreds * v.kwh * v.power, night, chargers: v.hours > 0 && night > 0 ? Math.ceil(night / (7 * v.hours)) : 0 };
}
/** Starting figures from the SHACMAN operating-cost slides supplied to GET AUTO. */
export const TRUCK_EXAMPLE = { km: 80000, diesel: 1800, litres: 60, CNG: { price: 450, use: 70, unit: "Nm³" }, LNG: { price: 785, use: 60, unit: "kg" } } as const;
export type TruckInput = { trucks: number; km: number; diesel: number; litres: number; price: number; use: number };
export function truckCost(v: TruckInput) {
  const run = (v.km / 100) * v.trucks, diesel = run * v.litres * v.diesel, gas = run * v.use * v.price;
  return { diesel, gas, saving: diesel - gas, percent: diesel ? ((diesel - gas) / diesel) * 100 : 0 };
}
export const naira = (n: number) => `₦${Math.round(n).toLocaleString("en-NG")}`;

/* ---------- Saved on this device only ---------- */
const mem: Record<string, string> = {};
const CHANGE = "get-saved:change";
function read<T>(key: string, check: (v: unknown) => v is T, empty: T): T {
  let raw = mem[key];
  try { raw = localStorage.getItem(key) ?? raw; } catch { /* storage blocked: use this visit's copy */ }
  if (!raw) return empty;
  try { const v: unknown = JSON.parse(raw); return check(v) ? v : empty; } catch { return empty; }
}
/** A small list kept in the visitor's browser and shared between the parts of a page. */
export function useSaved<T>(key: string, check: (v: unknown) => v is T, empty: T): [T, (fn: (v: T) => T) => void] {
  // Read after the page is drawn, so the first draw matches what the server sent.
  const [v, setV] = useState<T>(empty);
  useEffect(() => {
    const load = () => setV(read(key, check, empty));
    load();
    window.addEventListener(CHANGE, load); window.addEventListener("storage", load);
    return () => { window.removeEventListener(CHANGE, load); window.removeEventListener("storage", load); };
  }, [key, check, empty]);
  const update = useCallback((fn: (v: T) => T) => {
    const next = JSON.stringify(fn(read(key, check, empty))); mem[key] = next;
    try { localStorage.setItem(key, next); } catch { /* kept until the page closes */ }
    window.dispatchEvent(new Event(CHANGE));
  }, [key, check, empty]);
  return [v, update];
}
const obj = (v: unknown): v is Record<string, unknown> => !!v && typeof v === "object";
export type Item = { name: string; qty: number };
const isItems = (v: unknown): v is Item[] => Array.isArray(v) && v.every((i) => obj(i) && typeof i["name"] === "string" && typeof i["qty"] === "number");
const NO_ITEMS: Item[] = [];
const wholeQty = (q: number) => Math.min(9999, Math.max(1, Math.round(q) || 1));
export function useMyList() {
  const [items, update] = useSaved("getauto:list", isItems, NO_ITEMS);
  return {
    items, count: items.reduce((n, i) => n + i.qty, 0), has: (n: string) => items.some((i) => i.name === n),
    toggle: (n: string) => update((v) => (v.some((i) => i.name === n) ? v.filter((i) => i.name !== n) : [...v, { name: n, qty: 1 }])),
    add: (n: string) => update((v) => (v.some((i) => i.name === n) ? v : [...v, { name: n, qty: 1 }])),
    qty: (n: string, q: number) => update((v) => v.map((i) => (i.name === n ? { ...i, qty: wholeQty(q) } : i))),
    remove: (n: string) => update((v) => v.filter((i) => i.name !== n)), clear: () => update(() => []),
  };
}
/** Requests sent from this browser, for a car or for a course. The team's own record is on the staff page. */
export type Sent = { ref: string; date: string; title: string; lines: string[] };
const isSent = (v: unknown): v is Sent[] => Array.isArray(v) && v.every((r) => obj(r) && typeof r["ref"] === "string" && typeof r["title"] === "string" && typeof r["date"] === "string" && Array.isArray(r["lines"]));
const NO_SENT: Sent[] = [];
export const useSent = (key: "getauto:sent" | "getacademy:sent") => useSaved(key, isSent, NO_SENT);
const isNames = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === "string");
const NO_NAMES: string[] = [];
export const useSavedCourses = () => useSaved("getacademy:courses", isNames, NO_NAMES);
export const niceDate = (d: string) => { const t = new Date(`${d.slice(0, 10)}T12:00:00`); return Number.isNaN(t.getTime()) ? "" : t.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }); };
export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());

/** Sales lines from the GET AUTO corporate profile and adverts. */
export const SALES = { call: "0706 057 6965", callLink: "tel:+2347060576965", whatsapp: "2348180742835", whatsappText: "+234 818 074 2835", second: "+234 813 648 6870", email: "sales@getenergy.ng" };
export const chat = (about: string) => `https://wa.me/${SALES.whatsapp}?text=${encodeURIComponent(`Hello GET AUTO, ${about}`)}`;
