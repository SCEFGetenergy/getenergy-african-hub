import { describe, expect, it } from "vitest";
import { EEA_CATEGORIES, EEA_PRODUCTS, EEA_STORES, eeaProduct, eeaQuoteHref, formatEeaPrice, priceValidity, productsInCategory } from "./eea54";

describe("EEA54 marketplace catalogue", () => {
  it("never prices a sample listing", () => {
    for (const p of EEA_PRODUCTS) if (p.sample) expect(p.price).toBeUndefined();
  });
  it("shows only the owner-approved GET Auto prices", () => {
    const priced = EEA_PRODUCTS.filter((p) => p.price);
    expect(priced.every((p) => p.supplierSlug === "get-auto")).toBe(true);
    const price = (slug: string) => { const p = eeaProduct(slug)?.price; return p ? formatEeaPrice(p) : ""; };
    expect(price("shacman-x3000-6x4-2080l-cng-tractor")).toBe("$72,000");
    expect(price("shacman-x3000-6x4-2700l-lng-tractor")).toBe("$73,000");
    expect(price("shacman-x3000-6x4-3120l-cng-tractor")).toBe("$75,000");
    expect(price("shacman-x3000-6x4-4160l-cng-tractor")).toBe("$77,000");
    expect(price("arcfox-t1-alpha-ev")).toBe("₦45,000,000");
    expect(price("baic-x55-apex")).toBe("₦54,000,000");
  });
  it("states the 8 January 2027 validity on the truck prices", () => {
    const p = eeaProduct("shacman-x3000-6x4-2080l-cng-tractor")?.price;
    expect(p && priceValidity(p)).toBe("Valid until 8 January 2027");
  });
  it("places every listing in a known category and store", () => {
    for (const p of EEA_PRODUCTS) {
      expect(EEA_CATEGORIES.some((c) => c.slug === p.category)).toBe(true);
      expect(EEA_STORES.some((s) => s.slug === p.supplierSlug)).toBe(true);
    }
    for (const slug of ["solar-batteries", "vehicles", "ev-charging", "fuel-gas", "generators", "meters"]) expect(productsInCategory(slug).length).toBeGreaterThan(0);
  });
  it("gives each of the ten categories its groups and buyer checks", () => {
    expect(EEA_CATEGORIES).toHaveLength(10);
    for (const c of EEA_CATEGORIES) { expect(c.groups.length).toBeGreaterThan(0); expect(c.checks).toHaveLength(4); }
  });
  it("sends quote requests to the existing EEA54 form", () => {
    expect(eeaQuoteHref("BAIC X55 Apex")).toBe("/energy-ecommerce?need=BAIC%20X55%20Apex#early-access");
  });
});
