import { describe, expect, it } from "vitest";
import { flatInterest, lateReturnInterest } from "./gst-interest";

describe("GST interest (section 50, rule 88B)", () => {
  it("charges only the cash part of a late return", () => {
    const r = lateReturnInterest(200000, 120000, 0, "2026-10-20", "2026-11-19");
    expect(r.days).toBe(30);
    expect(r.base).toBe(80000);
    expect(r.interest).toBe(1184); // 80,000 x 18% x 30/365 = 1,183.56
  });
  it("leaves out cash already in the ledger on the due date", () => {
    const r = lateReturnInterest(200000, 120000, 50000, "2026-10-20", "2026-11-19");
    expect(r.base).toBe(30000);
    expect(r.interest).toBe(444); // 30,000 x 18% x 30/365 = 443.8
    expect(r.withoutLedgerRule).toBe(1184);
  });
  it("is nil when credit or the ledger covers everything, or the return is on time", () => {
    expect(lateReturnInterest(100000, 150000, 0, "2026-10-20", "2026-11-19").interest).toBe(0);
    expect(lateReturnInterest(100000, 0, 100000, "2026-10-20", "2026-11-19").interest).toBe(0);
    expect(lateReturnInterest(100000, 0, 0, "2026-10-20", "2026-10-20").interest).toBe(0);
  });
  it("charges the full amount for missed tax and used-up wrong credit", () => {
    expect(flatInterest(100000, "2026-04-20", "2027-04-20").interest).toBe(18000);
    expect(flatInterest(50000, "2026-10-20", "2026-11-19").interest).toBe(740); // 739.7
  });
});
