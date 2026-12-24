import { describe, expect, it } from "vitest";
import { gstOnRent, type Payer, type Place, type Tenant } from "./gst-rent";

// [place, landlord registered, tenant, who pays]
const ROWS: [Place, boolean, Tenant, Payer][] = [
  ["commercial", true, "unregistered", "landlord"],
  ["commercial", true, "regular", "landlord"],
  ["commercial", true, "composition", "landlord"],
  ["commercial", false, "unregistered", "none"],
  ["commercial", false, "regular", "tenant"],
  ["commercial", false, "composition", "none"],
  ["home", true, "unregistered", "none"],
  ["home", false, "unregistered", "none"],
  ["home", true, "regular", "tenant"],
  ["home", false, "regular", "tenant"],
  ["home", true, "composition", "tenant"],
  ["home", false, "composition", "tenant"],
  ["home", true, "own-home", "none"],
  ["home", false, "own-home", "none"],
  ["home-business", true, "unregistered", "landlord"],
  ["home-business", false, "unregistered", "none"],
  ["home-business", true, "regular", "tenant"],
  ["home-business", false, "regular", "tenant"],
  ["home-business", true, "composition", "tenant"],
  ["home-business", false, "composition", "tenant"],
];

describe("GST on rent: who pays", () => {
  it.each(ROWS)("%s, landlord registered %s, tenant %s: %s", (place, landlord, tenant, payer) => {
    const r = gstOnRent(place, landlord, tenant, 50000);
    expect(r.payer).toBe(payer);
    expect(r.gst).toBe(payer === "none" ? 0 : 9000);
    expect(r.toLandlord).toBe(payer === "landlord" ? 59000 : 50000);
    expect(r.toGovernment).toBe(payer === "tenant" ? 9000 : 0);
  });
  it("sends composition tenants to CMP-08 and regular tenants to GSTR-3B", () => {
    expect(gstOnRent("home", false, "composition", 25000).next).toContain("CMP-08");
    expect(gstOnRent("commercial", false, "regular", 25000).next).toContain("3.1(d)");
  });
  it("treats a negative rent as nil", () => expect(gstOnRent("commercial", true, "regular", -5).toLandlord).toBe(0));
});
