// The six GET Energy business pillars: one source for names, enquiry paths and page ownership.
export type PillarKey = "fuel" | "power" | "electricity" | "auto" | "academy" | "eea54";

export type Pillar = {
  key: PillarKey;
  name: string;
  summary: string;
  /** Main page for the pillar. */
  href: string;
  /** Default enquiry path and its button label. */
  enquiry: { href: string; label: string };
  /** Offerings that are proposed only: never linked or presented as available. */
  planned: string[];
};

export const PILLARS: Pillar[] = [
  {
    key: "fuel", name: "GET Fuels", summary: "Physical energy supply, procurement and distribution",
    href: "/get-fuel", enquiry: { href: "/get-fuel#fuel-form", label: "Request a Diesel Quote" },
    planned: ["LNG and LPG trading", "Energy equipment trading"],
  },
  {
    key: "power", name: "GET Power", summary: "Solar, storage, mini-grids and Power as a Service",
    href: "/power-as-a-service", enquiry: { href: "/power-as-a-service#paas-form", label: "Request a power proposal" },
    planned: ["Generators and distributed power", "Energy management services"],
  },
  {
    key: "electricity", name: "GET Electricity", summary: "Electricity tokens, smart metering and bill payments",
    href: "/get-electricity", enquiry: { href: "/get-electricity#elecform", label: "Request an electricity token" },
    planned: [],
  },
  {
    key: "auto", name: "GET AUTO", summary: "Vehicles, fleets, EV charging and CNG conversion",
    href: "/auto", enquiry: { href: "/auto#quote", label: "Request a Vehicle Quote" },
    planned: ["Charging network operations", "GET Vision 400 EV Charging Points Nigeria 2029", "Vehicle financing, leasing and spare parts"],
  },
  {
    key: "academy", name: "GET Academy", summary: "Education, professional development and workforce training",
    href: "/training-certification", enquiry: { href: "/training-certification/waitlist", label: "Join the waiting list" },
    planned: ["Scholarships and educational funding", "Workplace productivity and digital skills"],
  },
  {
    key: "eea54", name: "EEA54.Africa", summary: "Energy E-Commerce Africa, a separate marketplace GET Energy takes part in",
    href: "/energy-ecommerce", enquiry: { href: "/energy-ecommerce#eea-more", label: "Energy Marketplace & Trading" },
    planned: ["Supplier onboarding and business procurement"],
  },
];

type PageEntry = { pillars: PillarKey[]; enquiry?: { href: string; label: string } };

/** Legacy pages owned by a pillar; a page-specific enquiry overrides the pillar default. */
const PAGE_PILLARS: Record<string, PageEntry> = {
  "get-electricity": { pillars: ["electricity"] },
  "pay-bills": { pillars: ["electricity"], enquiry: { href: "/pay-bills#billform", label: "Request a bill payment" } },
  "energy-saving-equipment": { pillars: ["electricity"], enquiry: { href: "/energy-saving-equipment#equipment-form", label: "Enquire about equipment" } },
  "power-as-a-service": { pillars: ["power"] },
  "get-fuel": { pillars: ["fuel"] },
  cng: { pillars: ["fuel"], enquiry: { href: "/cng-conversion#cngform", label: "Request a CNG assessment" } },
  "cng-conversion": { pillars: ["auto"], enquiry: { href: "/cng-conversion#cngform", label: "Request a CNG assessment" } },
  ev: { pillars: ["auto"] },
  "energy-ecommerce": { pillars: ["eea54"] },
};

export function getPillar(key: PillarKey): Pillar {
  const p = PILLARS.find((x) => x.key === key);
  if (!p) throw new Error("Unknown pillar: " + key);
  return p;
}

export type PagePillar = { pillar: Pillar; enquiry: { href: string; label: string } };

/** Pillars shown on a legacy page, each with the enquiry path that fits that page. */
export function pillarsForPage(page: string): PagePillar[] {
  const entry = PAGE_PILLARS[page];
  if (!entry) return [];
  return entry.pillars.map((key) => {
    const pillar = getPillar(key);
    return { pillar, enquiry: entry.enquiry ?? pillar.enquiry };
  });
}

/** Same-page enquiry links become plain hash links so the page is not remounted. */
export function localHref(href: string, pathname: string): string {
  const i = href.indexOf("#");
  return i > 0 && href.slice(0, i) === pathname ? href.slice(i) : href;
}

/** Which pillar a stored request belongs to, by its request type; shared enquiries list both. */
const REQUEST_PILLARS: Record<string, PillarKey[]> = {
  electricity: ["electricity"], bills: ["electricity"], equipment: ["electricity"], paas: ["power"], community: ["electricity"],
  training: ["academy"],
  ev: ["auto"], "fleet-transition": ["auto"], "auto-quote": ["auto"], "auto-test-drive": ["auto"], "auto-charger": ["auto"],
  eea: ["eea54"],
  fuel: ["fuel"], cngbook: ["auto"], "cng-maintenance": ["auto"], "cng-refuelling": ["fuel"],
  "host-site": ["auto"], "ev-hybrid-services": ["auto"],
};

export function pillarsForRequestType(type: string): PillarKey[] {
  if (type.startsWith("academy-")) return ["academy"];
  return REQUEST_PILLARS[type] ?? [];
}

export function isPillarKey(value: unknown): value is PillarKey {
  return typeof value === "string" && PILLARS.some((p) => p.key === value);
}
