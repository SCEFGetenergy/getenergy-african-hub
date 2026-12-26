// The six GET Energy business pillars: one source for names, enquiry paths and page ownership.
export type PillarKey = "electricity" | "academy" | "auto" | "eea54" | "fuel" | "emobility";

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
    key: "electricity", name: "GET Electricity", summary: "Electricity, renewable energy and power solutions",
    href: "/get-electricity", enquiry: { href: "/get-electricity#elecform", label: "Request an electricity token" },
    planned: ["Generators and distributed power", "Energy management services"],
  },
  {
    key: "academy", name: "GET Academy", summary: "Education, professional development and workforce training",
    href: "/training-certification", enquiry: { href: "/training-certification/waitlist", label: "Join the waiting list" },
    planned: ["Scholarships and educational funding", "Workplace productivity and digital skills"],
  },
  {
    key: "auto", name: "GET Auto", summary: "Vehicle sales, sourcing and fleet solutions",
    href: "/ev#vehicle-showroom", enquiry: { href: "/ev#ev-form", label: "Request a Vehicle Quote" },
    planned: ["Conventional vehicles, trucks and buses", "Financing, leasing and hire purchase", "Spare parts and components"],
  },
  {
    key: "eea54", name: "EEA54.AFRICA", summary: "Energy E-Commerce Africa — a separate marketplace GET Energy participates in",
    href: "/energy-ecommerce", enquiry: { href: "/energy-ecommerce#eea-more", label: "Explore Energy Marketplace & Trading" },
    planned: ["Supplier onboarding and B2B procurement"],
  },
  {
    key: "fuel", name: "GET Fuel", summary: "Conventional and alternative fuel solutions",
    href: "/get-fuel", enquiry: { href: "/get-fuel#fuel-form", label: "Request a Diesel Quote" },
    planned: ["CNG refuelling stations", "CNG conversion centres (proposed, not yet open)"],
  },
  {
    key: "emobility", name: "GET E-Mobility", summary: "Electric mobility infrastructure and services",
    href: "/ev#ev-charging", enquiry: { href: "/ev#ev-form", label: "Request an EV charging proposal" },
    planned: ["Charging network operations", "GET Vision Lagos 2029 charging network initiative"],
  },
];

type PageEntry = { pillars: PillarKey[]; enquiry?: { href: string; label: string } };

/** Legacy pages owned by a pillar; a page-specific enquiry overrides the pillar default. */
const PAGE_PILLARS: Record<string, PageEntry> = {
  "get-electricity": { pillars: ["electricity"] },
  "pay-bills": { pillars: ["electricity"], enquiry: { href: "/pay-bills#billform", label: "Request a bill payment" } },
  "energy-saving-equipment": { pillars: ["electricity"], enquiry: { href: "/energy-saving-equipment#equipment-form", label: "Enquire about equipment" } },
  "power-as-a-service": { pillars: ["electricity"], enquiry: { href: "/power-as-a-service#paas-form", label: "Request a power proposal" } },
  "get-fuel": { pillars: ["fuel"] },
  cng: { pillars: ["fuel"], enquiry: { href: "/cng-conversion#cngform", label: "Request a CNG assessment" } },
  "cng-conversion": { pillars: ["fuel"], enquiry: { href: "/cng-conversion#cngform", label: "Request a CNG assessment" } },
  ev: { pillars: ["auto", "emobility"] },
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
  electricity: ["electricity"], bills: ["electricity"], equipment: ["electricity"], paas: ["electricity"], community: ["electricity"],
  training: ["academy"],
  ev: ["auto", "emobility"], "fleet-transition": ["auto"],
  eea: ["eea54"],
  fuel: ["fuel"], cngbook: ["fuel"], "cng-maintenance": ["fuel"], "cng-refuelling": ["fuel"],
  "host-site": ["emobility"], "ev-hybrid-services": ["emobility"],
};

export function pillarsForRequestType(type: string): PillarKey[] {
  if (type.startsWith("academy-")) return ["academy"];
  return REQUEST_PILLARS[type] ?? [];
}

export function isPillarKey(value: unknown): value is PillarKey {
  return typeof value === "string" && PILLARS.some((p) => p.key === value);
}
