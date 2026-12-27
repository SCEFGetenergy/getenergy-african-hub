import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PILLARS, isPillarKey, localHref, pillarsForPage, pillarsForRequestType } from "./pillars";

const body = readFileSync(new URL("./body.html", import.meta.url), "utf8");
const header = body.slice(body.indexOf('<nav class="main"'), body.indexOf("</nav>"));

describe("six business pillars", () => {
  it("lists the six pillars in the agreed order", () => {
    expect(PILLARS.map((p) => p.name)).toEqual(["GET Fuels", "GET Power", "GET Electricity", "GET AUTO", "GET Academy", "EEA54.Africa"]);
  });
  it("puts every pillar and its enquiry button on the navigation bar", () => {
    for (const p of PILLARS) {
      expect(header).toContain(`data-mega="${p.key}"`);
      expect(header).toContain(`aria-label="${p.name}"`);
      expect(header).toContain(`class="btn green mega-cta" href="${p.enquiry.href}"`);
    }
  });
  it("never links a planned offering", () => {
    for (const p of PILLARS) for (const item of p.planned) expect(header).not.toMatch(new RegExp(`<a[^>]*>[^<]*${item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`));
  });
  it("puts vehicles and charging together under GET AUTO on the EV page", () => {
    expect(pillarsForPage("ev").map((x) => x.pillar.key)).toEqual(["auto"]);
  });
  it("sends CNG pages to the CNG assessment within GET Fuels", () => {
    const [cng] = pillarsForPage("cng");
    expect(cng?.pillar.name).toBe("GET Fuels");
    expect(cng?.enquiry.href).toBe("/cng-conversion#cngform");
  });
  it("uses hash-only links for same-page enquiries", () => {
    expect(localHref("/get-fuel#fuel-form", "/get-fuel")).toBe("#fuel-form");
    expect(localHref("/get-fuel#fuel-form", "/cng")).toBe("/get-fuel#fuel-form");
  });
  it("points every enquiry at a form anchor that exists", () => {
    for (const page of ["get-electricity", "pay-bills", "energy-saving-equipment", "power-as-a-service", "get-fuel", "cng", "ev", "energy-ecommerce"])
      for (const { enquiry } of pillarsForPage(page)) {
        const [path, anchor] = enquiry.href.split("#");
        const source = path === "/auto" ? readFileSync(new URL("../routes/auto.index.tsx", import.meta.url), "utf8") : body;
        expect(source).toContain(`id="${anchor}"`);
      }
  });
});

describe("requests grouped by pillar in the account area", () => {
  it("files each request type under its own service", () => {
    expect(pillarsForRequestType("fuel")).toEqual(["fuel"]);
    expect(pillarsForRequestType("cngbook")).toEqual(["auto"]);
    expect(pillarsForRequestType("auto-quote")).toEqual(["auto"]);
    expect(pillarsForRequestType("paas")).toEqual(["power"]);
    expect(pillarsForRequestType("bills")).toEqual(["electricity"]);
    expect(pillarsForRequestType("eea")).toEqual(["eea54"]);
    expect(pillarsForRequestType("academy-waitlist")).toEqual(["academy"]);
    expect(pillarsForRequestType("ev")).toEqual(["auto"]);
  });
  it("leaves general enquiries outside the six services", () => {
    expect(pillarsForRequestType("contact")).toEqual([]);
    expect(pillarsForRequestType("careers")).toEqual([]);
  });
  it("accepts only real pillar keys from the address bar", () => {
    expect(isPillarKey("fuel")).toBe(true);
    expect(isPillarKey("admin")).toBe(false);
  });
});
