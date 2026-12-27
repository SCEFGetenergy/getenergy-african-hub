const s9t = "/__l5e/assets-v1/8b7991c8-5c87-496c-99d4-91379eae99d5/stelato-s9t.jpg";
const s9 = "/__l5e/assets-v1/01fca17b-ba6b-44fc-9809-a14bc91a4437/stelato-s9.jpg";
const s5 = "/__l5e/assets-v1/b3092eb5-b0b3-4263-94a3-6bde72730f20/arcfox-s5.jpg";
const t5 = "/__l5e/assets-v1/dc5d56ed-0170-43f1-af26-5f91b600a6f0/arcfox-t5.jpg";
const s3 = "/__l5e/assets-v1/6cd28979-f191-4087-bc23-37276b582007/arcfox-s3.jpg";
const t1 = "/__l5e/assets-v1/e335739c-e507-42ad-a520-e71493222375/arcfox-t1.jpg";
const v9 = "/__l5e/assets-v1/77cdf659-0396-4d14-ace1-3bd61d0d7d26/arcfox-v9.jpg";
const b60e = "/__l5e/assets-v1/39f12967-dd32-41d2-8336-4509d430d930/baic-b60e.jpg";
const b60 = "/__l5e/assets-v1/0b250aa3-d94f-487f-8426-e3de3083853c/baic-b60.jpg";
const b60show = "/__l5e/assets-v1/3ae92777-f710-4dd6-8b8d-95cd200d7c3f/baic-suv.jpg";
const b40 = "/__l5e/assets-v1/2c1347e6-cbc2-4f13-ac06-e143d65da0b9/baic-b40-pro.jpg";
const b30e = "/__l5e/assets-v1/1979cd17-4f6f-42dc-b2d9-a3cd55ecc2df/baic-b30e.jpg";
const b30 = "/__l5e/assets-v1/1afa892d-6afc-40be-93d6-3fdae01838ef/baic-b30.jpg";
const bj80 = "/__l5e/assets-v1/090c13c1-7203-447c-843e-3ad279929969/baic-bj80.jpg";
const x7 = "/__l5e/assets-v1/c7e69eee-048a-4961-8f3f-bc63afac3ef3/baic-x7.jpg";
const x55 = "/__l5e/assets-v1/db10b500-f16b-4d0d-ad67-d0dcc7c3e086/baic-x55.jpg";
const x35 = "/__l5e/assets-v1/561633f6-c593-45c8-8526-5c2cf8ef9e75/baic-x35.jpg";
const u5 = "/__l5e/assets-v1/c3bfc859-0d89-4a7d-a2ed-de04a80c376a/baic-u5-plus.jpg";
const eu5 = "/__l5e/assets-v1/21b037ff-f021-4d34-8aa4-bba9e290dab7/baic-eu5.jpg";
import type { Body } from "./types";

export type Fuel = "Electric" | "Hybrid" | "Petrol or diesel" | "On request";
export type BaicModel = { id: string; name: string; model: string; make: "BAIC" | "ARCFOX" | "STELATO"; kind: string; fuel: Fuel; power: string[]; body: Body; photos: string[]; line: string; key: string; highlights: string[]; facts: [string, string][]; offer?: Offer };
/** One line of the Omni Auto price list. Naira, before VAT. */
export type Offer = { price: number; trim: string; engine: string; short: string; currency?: "NGN" | "USD"; /** Said after the price. Plus VAT when missing. */ note?: string };
const OFFERS: Record<string, Offer> = {
  "arcfox-t1": { price: 45_000_000, trim: "Alpha EV", engine: "Electric. Range over 310 km", short: "Electric" },
  "arcfox-t5": { price: 54_000_000, trim: "Alpha EV", engine: "Electric. Range over 475 km", short: "Electric" },
  "baic-x55": { price: 54_000_000, trim: "Apex", engine: "1.5 turbo petrol, 7-speed DCT", short: "Petrol" },
  "baic-x7": { price: 58_500_000, trim: "Signature", engine: "1.5 turbo petrol, 7-speed DCT", short: "Petrol" },
  "baic-b30": { price: 63_000_000, trim: "Bespoke", engine: "1.5 turbo petrol, 7-speed DCT", short: "Petrol" },
  "baic-b30e": { price: 67_500_000, trim: "Expedition Smart Hybrid", engine: "1.5 turbo hybrid, DHT, 4x4", short: "Hybrid" },
  "baic-b40-pro": { price: 90_000_000, trim: "Trailmaster", engine: "2.0 turbo petrol, 8-speed automatic, 4x4", short: "Petrol" },
  "baic-b60": { price: 108_000_000, trim: "Avante-Garde", engine: "2.0 turbo petrol, 8-speed automatic, 4x4", short: "Petrol" },
};
export const naira = (n: number) => `₦${n.toLocaleString("en-NG")}`;
export const cash = (o: Offer) => o.currency === "USD" ? `US$${o.price.toLocaleString("en-NG")}` : naira(o.price);
export const vat = (o: Offer) => o.note ?? "plus VAT";
/** What the price list says is not in the price. */
export const PRICE_TERMS: [string, string][] = [["Before VAT", "VAT is added to every car price."], ["Collected in Lagos", "Delivery outside Lagos costs extra."], ["Registration and insurance", "Paid separately."], ["6-year maker’s warranty", "On the models in this list."]];
type Spec = { size?: string; wheelbase?: string; torque?: string; output?: string; drive?: string; battery?: string; range?: string; sprint?: string };
const LABEL: Record<keyof Spec, string> = { range: "Range, maker’s test", battery: "Battery", drive: "Engine and gearbox", output: "Maximum power", torque: "Maximum torque", sprint: "0 to 100 km/h, maker’s test", size: "Length × width × height", wheelbase: "Wheelbase" };
const mm = (v: string) => `${v.split("*").map((x) => Number(x).toLocaleString("en-NG")).join(" × ")} mm`;
function car(make: BaicModel["make"], model: string, kind: string, fuel: Fuel, power: string[], body: Body, photos: string[], line: string, key: string, s: Spec, highlights: string[]): BaicModel {
  const name = `${make} ${model}`; const spec: Spec = { ...s, ...(s.size ? { size: mm(s.size) } : {}), ...(s.wheelbase ? { wheelbase: mm(s.wheelbase) } : {}) };
  return { id: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"), name, model, make, kind, fuel, power, body, photos, line, key, highlights, facts: (Object.keys(LABEL) as (keyof Spec)[]).filter((k) => spec[k]).map((k) => [LABEL[k], spec[k]!]) };
}
/** The range in the GET AUTO corporate profile 2026. Every figure is the maker's own. BJ80 comes from the GET AUTO advert. */
const RANGE: BaicModel[] = [
  car("BAIC", "B60e", "Family off-road SUV", "Hybrid", ["Plug-in hybrid"], "suv", [b60e], "Tough outside. First class inside.", "403 kW · petrol range extender", { size: "5040*1955*1925", wheelbase: "2820", torque: "655 Nm, combined", output: "403 kW", drive: "1.5 turbo with range extender" }, ["Off-road crawl mode", "Five linked screens and head-up display", "Infinity sound, 12+1 speakers", "First-class cabin seats"]),
  car("BAIC", "X7", "Family SUV", "Petrol or diesel", ["Petrol"], "suv", [x7], "Room for the family. Comfort for the long road.", "1.5 turbo petrol · 138 kW", { size: "4745*1892*1715", wheelbase: "2800", torque: "305 Nm", output: "138 kW", drive: "1.5 turbo petrol, 7-speed automatic (DCT)" }, ["Zero-gravity front passenger seat", "Large panoramic sunroof", "Flat rear floor and flat boot", "Seat heating, cooling and massage (optional pack)"]),
  car("BAIC", "B60", "Family off-road SUV", "Petrol or diesel", ["Petrol", "Diesel"], "suv", [b60, b60show], "Also called BJ60. Built for family, ready for any road.", "2.0 turbo petrol or diesel · 5 or 7 seats", { size: "5040*1955*1945", wheelbase: "2820", torque: "400 Nm", output: "196 kW petrol, 120 kW diesel", drive: "2.0 turbo petrol or diesel, 48V mild hybrid, 8-speed automatic" }, ["5 or 7 seats", "Off-road crawl mode", "Four linked screens and head-up display", "Infinity sound, 12+1 speakers"]),
  car("ARCFOX", "T1", "Compact electric SUV", "Electric", ["EV"], "hatch", [t1], "Small outside. Big inside. No fuel.", "310 km or more, WLTC", { size: "4337*1860*1572", wheelbase: "2770", torque: "176 Nm", output: "70 kW", battery: "42.3 kWh", range: "310 km or more (WLTC)" }, ["2.34 m² panoramic sunroof", "15.6-inch and 8.8-inch screens", "540° camera view", "Driver assistance and self-parking"]),
  car("BAIC", "B30e", "Light off-road hybrid SUV", "Hybrid", ["Hybrid"], "suv", [b30e], "Charges itself. No plug needed.", "Up to 1,000 km on fuel and battery", { size: "4730*1910*1790", wheelbase: "2820", torque: "230 Nm engine; 315 + 145 Nm motors", output: "245 or 300 kW", drive: "1.5 turbo hybrid, electric four-wheel drive (2 motors)", range: "1,000 km, fuel and battery together", sprint: "From 6.59 seconds" }, ["Self-charging hybrid (HEV)", "Electric four-wheel drive", "Six driving modes"]),
  car("BAIC", "B40 PRO", "Off-road vehicle", "Petrol or diesel", ["Petrol", "Diesel"], "suv", [b40], "Born for the bush. Dressed for the city.", "2.0 turbo petrol or diesel · 4WD", { size: "4790*1940*1929", wheelbase: "2760", torque: "386 Nm petrol, 390 Nm diesel", output: "180 kW petrol, 120 kW diesel", drive: "2.0 turbo petrol or diesel, 8-speed automatic" }, ["BorgWarner four-wheel drive: 2H, 4H, 4L, 4A", "Body-on-frame build", "Front and rear locks (optional)", "Frameless windows"]),
  car("BAIC", "EU5", "Electric saloon", "Electric", ["EV"], "sedan", [eu5], "Low running cost. Made for work and fleets.", "49.6 kWh · 120 kW", { size: "4650*1820*1510", wheelbase: "2670", torque: "240 Nm", output: "120 kW", battery: "49.6 kWh", sprint: "From 7.8 seconds" }, ["Battery-swap version for fleets", "Compact and easy to park"]),
  car("BAIC", "X55", "Smart compact SUV", "Petrol or diesel", ["Petrol"], "suv", [x55], "Sharp lines. Quick turbo.", "1.5 turbo petrol · 138 kW", { size: "4620*1886*1680", wheelbase: "2735", torque: "305 Nm", output: "138 kW", drive: "1.5 turbo petrol, 7-speed automatic (DCT)" }, ["Hidden door handles", "Smart entry and powered boot", "Driver assistance and self-parking"]),
  car("BAIC", "X35", "Compact SUV", "Petrol or diesel", ["Petrol"], "suv", [x35], "An easy first SUV.", "1.5 turbo petrol · 110 kW", { size: "4325*1830*1640", wheelbase: "2570", torque: "210 Nm", output: "110 kW", drive: "1.5 turbo petrol, automatic (CVT) or 6-speed manual" }, ["Automatic or manual", "Stability control and tyre-pressure warning", "Electric parking brake"]),
  car("BAIC", "U5 PLUS", "Compact saloon", "Petrol or diesel", ["Petrol"], "sedan", [u5], "Simple, quiet and practical.", "1.5 petrol · automatic", { size: "4660*1820*1480", wheelbase: "2670", torque: "142 Nm", output: "83 kW", drive: "1.5 petrol, automatic (CVT)" }, ["High-strength body cage", "Quiet cabin"]),
  car("BAIC", "B30", "Light off-road SUV", "Petrol or diesel", ["Petrol"], "suv", [b30], "Boxy, roomy and ready for the weekend.", "1.5 turbo petrol · 138 kW", { size: "4730*1910*1790", wheelbase: "2820", torque: "305 Nm", output: "138 kW", drive: "1.5 turbo petrol, 7-speed automatic (DCT)" }, ["Up to 1,496 litres of boot space", "15 driver-assistance features"]),
  car("BAIC", "BJ80", "Luxury off-road vehicle", "Petrol or diesel", ["Petrol"], "suv", [bj80], "Power. Prestige. Presence.", "3.0 twin-turbo V6", { torque: "420 Nm", drive: "3.0 twin-turbo V6 petrol, 8-speed automatic" }, []),
  car("ARCFOX", "T5", "Electric SUV", "Electric", ["EV"], "suv", [t5], "Space for five. Fast to charge.", "Range over 475 km", { size: "4690*1936*1650", wheelbase: "2845", torque: "360 Nm", output: "185 or 200 kW", battery: "65 or 79.2 kWh", range: "405 or 515 km (WLTC), by battery", sprint: "From 7.5 seconds" }, ["800-volt fast charging", "Large interior space", "2025 iF Design Award"]),
  car("ARCFOX", "S5", "Electric performance saloon", "Electric", ["EV"], "sedan", [s5], "Fast, low and fully electric.", "Up to 520 km, WLTC", { size: "4820*1930*1480", wheelbase: "2900", torque: "360 Nm; 360 + 330 Nm with 2 motors", output: "185 or 200 kW; 200 + 190 kW with 2 motors", battery: "65 or 79.2 kWh", range: "420 to 520 km (WLTC), by version", sprint: "From 3.7 seconds, 2 motors" }, ["Four-wheel-drive version with two motors", "800-volt fast charging", "Built with Magna"]),
  car("ARCFOX", "S3", "Electric family saloon", "Electric", ["EV"], "sedan", [s3], "Family space without the fuel bill.", "Up to 535 km, CLTC", { size: "4916*1900*1480", wheelbase: "2876", torque: "250 Nm", output: "159 kW", range: "535 km (CLTC)" }, ["Front seats fold flat", "Smart self-parking"]),
  car("ARCFOX", "V9", "Flagship people carrier", "On request", ["Confirmed in your quote"], "van", [v9], "Move the whole family in comfort.", "Up to 1,330 km combined, CLTC", { size: "5300*1980*1850", torque: "320 Nm", output: "227 kW", range: "1,250 or 1,330 km combined (CLTC)", sprint: "7.9 or 8.4 seconds" }, ["21.4-inch cinema screen", "22 speakers", "2.77 m² panoramic sunroof"]),
  car("STELATO", "S9", "Luxury saloon", "Electric", ["EV", "Plug-in hybrid"], "sedan", [s9], "Sit in the back. Enjoy the ride.", "Up to 816 km electric, CLTC", { size: "5160*2005*1492", wheelbase: "3050", torque: "673 Nm", output: "385 kW", battery: "100 kWh electric; 37 or 53.4 kWh range extender", range: "816 km electric (CLTC); 1,192 km range extender (WLTC)", sprint: "From 3.92 seconds, 2 motors" }, ["Zero-gravity rear seat", "Rear projector and screen", "Huawei driver assistance and sound"]),
  car("STELATO", "S9T", "Luxury estate car", "Electric", ["EV", "Plug-in hybrid"], "sedan", [s9t], "A luxury saloon with a longer boot.", "Up to 801 km electric, CLTC", { size: "5160*2005*1492", wheelbase: "3050", torque: "673 Nm", output: "385 kW", battery: "100 kWh electric; 37 or 53.4 kWh range extender", range: "801 km electric (CLTC); 1,118 km range extender (WLTC)", sprint: "From 3.95 seconds, 2 motors" }, ["Zero-gravity front seat", "Rear projector and screen", "Huawei driver assistance and sound"]),
];
/** Priced models first, lowest price first. */
export const BAIC: BaicModel[] = RANGE.map((m) => { const offer = OFFERS[m.id]; return offer ? { ...m, offer } : m; }).sort((a, b) => (a.offer?.price ?? 1e12) - (b.offer?.price ?? 1e12));

/** Named in the profile's 6-year offer: BAIC and ARCFOX. STELATO is confirmed case by case. */
export const hasSixYears = (make: string) => make === "BAIC" || make === "ARCFOX";
