import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { setPageSeo, setFAQPageSchema, setWebApplicationSchema, clearJsonLdScripts } from "@/lib/seo";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { flatInterest, lateReturnInterest, type InterestCase } from "@/lib/gst-interest";

const SRC = {
  act: "https://www.vertarilegal.com/commentary/central-goods-and-services-tax-act/section-50/",
  circular: "https://www.gstcouncil.gov.in/sites/default/files/2024-06/circular-cgst-192.pdf",
  delhi: "https://taxguru.in/goods-and-service-tax/gst-interest-cannot-levied-tax-timely-deposited-electronic-cash-ledger-delhi-hc.html",
};

const TITLE = "GST Interest Calculator: Late Tax, Cash Ledger and Wrong ITC";
const DESCRIPTION =
  "Work out GST interest under section 50 for a late GSTR-3B, tax you missed, or credit used by mistake. Leaves out cash already in your ledger on the due date.";

const FAQ = [
  {
    question: "Do I pay GST interest on the full tax or only the cash part?",
    answer:
      "For a return filed late, only on the part paid from your electronic cash ledger. The part you settle with input tax credit carries no interest. The exception is a return filed after the department has started proceedings for that period: then interest runs on the whole tax.",
  },
  {
    question: "I paid the challan on time but filed GSTR-3B late. Is there interest?",
    answer:
      "Not on that money, if it reached your electronic cash ledger by the due date and stayed there until you filed. A proviso added to rule 88B(1) on 10 July 2024 says so. The late fee for the return still applies.",
  },
  {
    question: "Is the interest on wrong ITC 18% or 24%?",
    answer:
      "It is 18%. The Act allows up to 24%, and 24% was the first notified rate, but the Finance Act 2022 changed it to 18% with effect from 1 July 2017. It applies only to credit you both claimed wrongly and used.",
  },
];

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;
const iso = (d: Date) => d.toISOString().slice(0, 10);

/** The most recent 20th that has already passed: the usual GSTR-3B due date for monthly filers. */
const lastDueDate = () => {
  const d = new Date();
  if (d.getUTCDate() <= 20) d.setUTCMonth(d.getUTCMonth() - 1, 20);
  else d.setUTCDate(20);
  return iso(d);
};

const CASES: { id: InterestCase; label: string; hint: string }[] = [
  { id: "late-return", label: "I filed GSTR-3B late", hint: "Interest on the cash part only" },
  { id: "missed-tax", label: "I left tax out and paid it later", hint: "Interest on the full amount" },
  { id: "wrong-itc", label: "I used credit I should not have", hint: "Interest from use to reversal" },
];

// One set of books, run through the same function as the tool.
const EX = { tax: 200000, itc: 120000, ledger: 50000, due: "2026-10-20", filed: "2026-11-19" };
const ex = lateReturnInterest(EX.tax, EX.itc, EX.ledger, EX.due, EX.filed);

const InterestCalculator = () => {
  useEffect(() => {
    clearJsonLdScripts();
    setPageSeo({ title: TITLE, description: DESCRIPTION, path: "/gst-interest-calculator" });
    setWebApplicationSchema({ name: "GST Interest Calculator", description: DESCRIPTION });
    setFAQPageSchema(FAQ);
  }, []);

  const [kind, setKind] = useState<InterestCase>("late-return");
  const [tax, setTax] = useState("");
  const [itc, setItc] = useState("");
  const [ledger, setLedger] = useState("");
  const [from, setFrom] = useState(lastDueDate());
  const [to, setTo] = useState(iso(new Date()));

  const late = lateReturnInterest(num(tax), num(itc), num(ledger), from, to);
  const flat = flatInterest(num(tax), from, to);
  const r = kind === "late-return" ? late : flat;
  const saved = late.withoutLedgerRule - late.interest;

  const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";
  const label = "block text-xs font-semibold text-muted-foreground mb-1";
  const fromLabel = { "late-return": "GSTR-3B due date", "missed-tax": "Date the tax was due", "wrong-itc": "Date the credit was used" }[kind];
  const toLabel = { "late-return": "Date you filed", "missed-tax": "Date you paid it", "wrong-itc": "Date you reversed or paid it" }[kind];

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader active="home" />
      <main className="max-w-3xl mx-auto px-6 sm:px-8 py-10">
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">GST interest calculator</h1>
        <p className="mt-3 text-base leading-relaxed max-w-2xl">
          Interest under GST is 18% a year, counted by the day. What changes is the amount it runs on. Pick what
          happened and the calculator uses the right amount.
        </p>

        <fieldset className="mt-8 grid sm:grid-cols-3 gap-3">
          <legend className="sr-only">What happened</legend>
          {CASES.map((c) => (
            <label
              key={c.id}
              className={`cursor-pointer rounded-xl border p-4 text-sm ${kind === c.id ? "border-primary bg-primary-light/40" : "border-border bg-card"}`}
            >
              <input type="radio" name="gi-case" className="sr-only" checked={kind === c.id} onChange={() => setKind(c.id)} />
              <span className="block font-semibold">{c.label}</span>
              <span className="block text-muted-foreground mt-1">{c.hint}</span>
            </label>
          ))}
        </fieldset>

        <div className="mt-5 grid sm:grid-cols-2 gap-4">
          <div>
            <label className={label} htmlFor="gi-tax">{kind === "late-return" ? "Total tax for the month (₹)" : kind === "missed-tax" ? "Tax left out (₹)" : "Credit wrongly used (₹)"}</label>
            <input id="gi-tax" inputMode="decimal" className={field} placeholder="e.g. 200000" value={tax} onChange={(e) => setTax(e.target.value)} />
          </div>
          {kind === "late-return" && (
            <>
              <div>
                <label className={label} htmlFor="gi-itc">Paid with input tax credit (₹)</label>
                <input id="gi-itc" inputMode="decimal" className={field} placeholder="0" value={itc} onChange={(e) => setItc(e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <label className={label} htmlFor="gi-ledger">Already in your cash ledger on the due date, and left there (₹)</label>
                <input id="gi-ledger" inputMode="decimal" className={field} placeholder="0" value={ledger} onChange={(e) => setLedger(e.target.value)} />
              </div>
            </>
          )}
          <div>
            <label className={label} htmlFor="gi-from">{fromLabel}</label>
            <input id="gi-from" type="date" className={field} value={from} onChange={(e) => setFrom(e.target.value)} />
          </div>
          <div>
            <label className={label} htmlFor="gi-to">{toLabel}</label>
            <input id="gi-to" type="date" className={field} value={to} onChange={(e) => setTo(e.target.value)} />
          </div>
        </div>

        <div className="mt-5 rounded-xl bg-primary-dark text-primary-foreground p-6" aria-live="polite">
          <p className="text-sm text-primary-mid">Interest to pay</p>
          <p className="text-3xl font-bold">{inr(r.interest)}</p>
          <p className="text-sm mt-1">{inr(r.base)} × 18% × {r.days} day{r.days === 1 ? "" : "s"} ÷ 365</p>
          {kind === "late-return" && saved > 0 && (
            <p className="text-sm mt-2">The cash already in your ledger saves you {inr(saved)}.</p>
          )}
        </div>

        <article className="mt-10 space-y-4 text-[15px] leading-relaxed">
          <h2 className="text-xl font-bold">Which amount does the 18% run on?</h2>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-sm">
              <thead className="bg-primary-light/40">
                <tr><th className="text-left px-3 py-2">What happened</th><th className="text-left px-3 py-2">Interest runs on</th><th className="text-left px-3 py-2">Counted from</th></tr>
              </thead>
              <tbody>
                <tr className="border-t border-border"><td className="px-3 py-2">Sales were in the return, but it was late</td><td className="px-3 py-2">Cash part, minus cash in the ledger by the due date</td><td className="px-3 py-2">Day after the due date</td></tr>
                <tr className="border-t border-border"><td className="px-3 py-2">Late return, filed after proceedings began</td><td className="px-3 py-2">The whole tax</td><td className="px-3 py-2">Day after the due date</td></tr>
                <tr className="border-t border-border"><td className="px-3 py-2">Tax missed and paid in a later month</td><td className="px-3 py-2">The whole missed amount</td><td className="px-3 py-2">Day after it was first due</td></tr>
                <tr className="border-t border-border"><td className="px-3 py-2">Wrong credit, claimed and used</td><td className="px-3 py-2">The credit used</td><td className="px-3 py-2">The date it was used</td></tr>
                <tr className="border-t border-border"><td className="px-3 py-2">Wrong credit, claimed but never used</td><td className="px-3 py-2">Nothing</td><td className="px-3 py-2">No interest</td></tr>
              </tbody>
            </table>
          </div>
          <p>
            The rules sit in section 50 of the CGST Act and rule 88B of the CGST Rules. You can read{" "}
            <a className="underline" href={SRC.act} target="_blank" rel="noopener noreferrer">section 50 with its amendments and court cases</a>.
          </p>

          <h2 className="text-xl font-bold pt-3">Paid the challan on time, filed the return late?</h2>
          <p>
            This is the case that gets overcharged. In December 2026 the Delhi High Court looked at a demand for ₹72,19,331
            of interest on returns from July 2017 to October 2018. The money had been sitting in the business's cash ledger
            before the returns were filed.
          </p>
          <p>
            The court held that no interest is due on cash that reached the ledger by the due date and stayed there until it was
            used. It also said the 2024 rule that spells this out covers earlier years too (
            <a className="underline" href={SRC.delhi} target="_blank" rel="noopener noreferrer">Parmanand and Sons v. Union of India, 4 December 2026</a>).
            High Courts have differed on those earlier years, so if your demand is for a period before July 2024, show your CA the ruling.
          </p>

          <h2 className="text-xl font-bold pt-3">A worked example with all three numbers</h2>
          <p>
            Tax for September is {inr(EX.tax)}. Credit covers {inr(EX.itc)}, leaving {inr(ex.cash)} in cash. The owner put{" "}
            {inr(EX.ledger)} in the cash ledger on 18 October, two days before the due date, and filed on 19 November with the rest.
          </p>
          <ul className="list-disc pl-5 space-y-1">
            <li>Interest on the full tax would be {inr(flatInterest(EX.tax, EX.due, EX.filed).interest)}. That is the wrong way.</li>
            <li>On the cash part it would be {inr(ex.withoutLedgerRule)}.</li>
            <li>With the ledger money left out, it is <strong>{inr(ex.interest)}</strong>: {inr(ex.base)} for {ex.days} days.</li>
          </ul>

          <h2 className="text-xl font-bold pt-3">When is wrong ITC treated as "used"?</h2>
          <p>
            When your credit balance drops below the wrong amount. Say you claimed ₹40,000 by mistake. If the total of your IGST,
            CGST and SGST credit never fell under ₹40,000 before you reversed it, you never used it, and no interest is due. CBIC
            explains this for IGST credit in{" "}
            <a className="underline" href={SRC.circular} target="_blank" rel="noopener noreferrer">Circular 192/04/2023</a>.
          </p>

          <h2 className="text-xl font-bold pt-3">Common questions</h2>
          {FAQ.map((f) => (
            <div key={f.question}>
              <h3 className="font-semibold">{f.question}</h3>
              <p>{f.answer}</p>
            </div>
          ))}
          <p>
            A late GSTR-3B usually brings a daily fee as well. The{" "}
            <Link to="/gst-late-fee-calculator/" className="underline">late fee calculator</Link> covers that part, with the caps by turnover.
          </p>
          <p className="text-sm text-muted-foreground">
            This is an estimate, not tax advice. The government has set lower rates for some past periods, and the GST portal works out the final figure.
          </p>
        </article>
      </main>
      <SiteFooter />
    </div>
  );
};

export default InterestCalculator;
