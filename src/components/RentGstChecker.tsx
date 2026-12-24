import { useState } from "react";
import { gstOnRent, type Place, type Tenant } from "@/lib/gst-rent";

const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");
const num = (s: string) => Number(s.replace(/[^0-9.]/g, "")) || 0;

const PLACES: { id: Place; label: string }[] = [
  { id: "commercial", label: "Shop, office or warehouse" },
  { id: "home", label: "House or flat to live in" },
  { id: "home-business", label: "House or flat used for business" },
];
const TENANTS: { id: Tenant; label: string }[] = [
  { id: "unregistered", label: "Not registered for GST" },
  { id: "regular", label: "Registered, regular scheme" },
  { id: "composition", label: "Registered, composition scheme" },
  { id: "own-home", label: "Registered owner renting their own home, in their own name" },
];
const HEAD = { none: "No GST on this rent", landlord: "The landlord charges it", tenant: "The tenant pays it to the government" };

const RentGstChecker = () => {
  const [place, setPlace] = useState<Place>("commercial");
  const [landlord, setLandlord] = useState(false);
  const [tenant, setTenant] = useState<Tenant>("regular");
  const [rent, setRent] = useState("50000");

  const r = gstOnRent(place, landlord, tenant, num(rent));
  const pickPlace = (p: Place) => {
    setPlace(p);
    if (p !== "home" && tenant === "own-home") setTenant("regular");
  };

  const group = "border-0 p-0 m-0 min-w-0";
  const legend = "text-sm font-semibold text-foreground mb-2";
  const option = (on: boolean) =>
    `cursor-pointer rounded-lg border px-3 py-2.5 text-sm focus-within:ring-2 focus-within:ring-primary ${on ? "border-primary bg-primary-light/40 font-semibold" : "border-border bg-background"}`;

  return (
    <div id="checker" className="bg-card border border-border rounded-xl p-4 sm:p-5 space-y-5">
      <fieldset className={group}>
        <legend className={legend}>1. What is being rented?</legend>
        <div className="grid sm:grid-cols-3 gap-2">
          {PLACES.map((p) => (
            <label key={p.id} className={option(place === p.id)}>
              <input type="radio" name="rent-place" className="sr-only" checked={place === p.id} onChange={() => pickPlace(p.id)} />
              {p.label}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className={group}>
        <legend className={legend}>2. Is the landlord registered for GST?</legend>
        <div className="grid grid-cols-2 gap-2">
          {[true, false].map((v) => (
            <label key={String(v)} className={option(landlord === v)}>
              <input type="radio" name="rent-landlord" className="sr-only" checked={landlord === v} onChange={() => setLandlord(v)} />
              {v ? "Yes" : "No"}
            </label>
          ))}
        </div>
      </fieldset>
      <fieldset className={group}>
        <legend className={legend}>3. Who is the tenant?</legend>
        <div className="grid sm:grid-cols-2 gap-2">
          {TENANTS.filter((t) => t.id !== "own-home" || place === "home").map((t) => (
            <label key={t.id} className={option(tenant === t.id)}>
              <input type="radio" name="rent-tenant" className="sr-only" checked={tenant === t.id} onChange={() => setTenant(t.id)} />
              {t.label}
            </label>
          ))}
        </div>
      </fieldset>
      <div>
        <label htmlFor="rent-amount" className={`block ${legend}`}>Monthly rent before GST (₹)</label>
        <input id="rent-amount" inputMode="decimal" className="w-full sm:w-60 rounded-lg border border-border bg-background px-3 py-2 text-base" value={rent} onChange={(e) => setRent(e.target.value)} />
      </div>
      <div className="rounded-xl bg-primary-dark text-primary-foreground p-5" aria-live="polite">
        <p className="text-xl font-bold">{HEAD[r.payer]}</p>
        {r.payer !== "none" && <p className="text-sm mt-1">18% of {inr(num(rent))} is {inr(r.gst)} a month.</p>}
        <p className="text-sm mt-1">
          The tenant pays the landlord {inr(r.toLandlord)}{r.toGovernment > 0 && <> and the government {inr(r.toGovernment)}</>}.
        </p>
        <p className="text-sm mt-3">{r.why}</p>
        <p className="text-sm mt-2">{r.next}</p>
      </div>
    </div>
  );
};

export default RentGstChecker;
