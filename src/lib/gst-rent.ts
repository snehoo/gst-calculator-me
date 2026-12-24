// Who pays GST on rent, and how much. Checked 2026-12-24 against Notifications 04/2022, 05/2022, 15/2022,
// 04/2024, 09/2024 and 07/2025-Central Tax (Rate). The rate is 18% wherever rent is taxed.
export const RENT_RATE = 0.18;

export type Place = "home" | "home-business" | "commercial";
export type Tenant = "unregistered" | "regular" | "composition" | "own-home";
export type Payer = "none" | "landlord" | "tenant";

export interface RentResult {
  payer: Payer;
  gst: number;
  /** What the tenant hands to the landlord. */
  toLandlord: number;
  /** What the tenant pays to the government directly. */
  toGovernment: number;
  why: string;
  next: string;
}

const CREDIT_LANDLORD: Record<Tenant, string> = {
  regular: "Ask for a tax invoice with your GSTIN on it. You can usually claim the GST back if the place is used for your business.",
  composition: "It is a cost to you, because composition businesses cannot claim input tax credit.",
  unregistered: "It is a cost to the tenant, who has no GST registration to claim it back with.",
  "own-home": "It is a cost to the tenant.",
};

export const gstOnRent = (place: Place, landlordRegistered: boolean, tenant: Tenant, rent: number): RentResult => {
  const amount = Math.max(0, rent);
  const gst = Math.round(amount * RENT_RATE);
  const none = (why: string, next: string): RentResult => ({ payer: "none", gst: 0, toLandlord: amount, toGovernment: 0, why, next });
  const byLandlord = (why: string): RentResult => ({ payer: "landlord", gst, toLandlord: amount + gst, toGovernment: 0, why, next: CREDIT_LANDLORD[tenant] });
  const byTenant = (why: string, next: string): RentResult => ({ payer: "tenant", gst, toLandlord: amount, toGovernment: gst, why, next });

  if (place === "commercial") {
    if (landlordRegistered) return byLandlord("A registered landlord adds GST to the rent of a shop, office or warehouse, whoever the tenant is.");
    if (tenant === "regular")
      return byTenant(
        "The landlord is not registered and you are, so the tax moves to you. This has applied since 10 October 2024.",
        "Report it in Table 3.1(d) of GSTR-3B and pay it in cash. You can usually claim it back if the place is used for your business.",
      );
    if (tenant === "composition")
      return none("Composition businesses were taken out of this rule from 16 January 2025.", "Keep something on file that shows the landlord is not registered.");
    return none("Neither side is registered, so nobody charges or pays GST.", "Check again if either of you registers for GST.");
  }

  // Dwellings: once the tenant is registered, the landlord's status and the use make no difference.
  if (tenant === "own-home" && place === "home")
    return none(
      "You are renting in your own name, for your own home, and the business does not pay the rent.",
      "Keep the agreement in your own name and pay the rent from your personal account.",
    );
  if (tenant === "composition")
    return byTenant(
      "The tenant of a house or flat pays the GST once they are registered. Composition businesses are not excluded here, as they are for shops.",
      "Report it in Form CMP-08 and pay it in cash. You cannot claim it back.",
    );
  if (tenant === "regular" || tenant === "own-home")
    return byTenant(
      "The tenant of a house or flat pays the GST once they are registered. It makes no difference whether the landlord is.",
      place === "home"
        ? "Report it in Table 3.1(d) of GSTR-3B and pay it in cash. Whether you can claim it back depends on why the person lives there."
        : "Report it in Table 3.1(d) of GSTR-3B and pay it in cash. You can usually claim it back if the place is used for your business.",
    );
  if (place === "home") return none("A home rented to live in is exempt when the tenant is not registered, however high the rent.", "There is nothing to pay or report on the tenant's side.");
  if (landlordRegistered) return byLandlord("The exemption is only for homes people live in. Used as an office or store, the flat is taxed like other business premises.");
  return none("The rent is not exempt, but neither side is registered, so nobody charges GST.", "Check again if either of you registers for GST.");
};
