// Interest under section 50 of the CGST Act, worked out the way rule 88B lays down.
// Rate: 18% a year for late tax (s.50(1)) and, since the Finance Act 2022 changed it back to
// 1 July 2017, 18% for credit wrongly availed AND utilised (s.50(3)). Checked 2026-12-23.
import { daysBetween } from "./late-fee";

export const RATE = 0.18;

export type InterestCase = "late-return" | "missed-tax" | "wrong-itc";

const charge = (base: number, days: number) => Math.round((Math.max(0, base) * RATE * days) / 365);

/**
 * Late GSTR-3B: only the cash part counts, and cash that was already in the electronic cash
 * ledger on the due date (and stayed there until the return) is left out: rule 88B(1) proviso.
 */
export const lateReturnInterest = (taxDue: number, itcUsed: number, inLedger: number, due: string, filed: string) => {
  const cash = Math.max(0, taxDue - itcUsed);
  const base = Math.max(0, cash - Math.max(0, inLedger));
  const days = daysBetween(due, filed);
  return { cash, base, days, interest: charge(base, days), withoutLedgerRule: charge(cash, days) };
};

/** Tax left out of the return and paid later (rule 88B(2)), or credit used and later reversed (rule 88B(3)). */
export const flatInterest = (amount: number, from: string, to: string) => {
  const days = daysBetween(from, to);
  return { base: Math.max(0, amount), days, interest: charge(amount, days) };
};
