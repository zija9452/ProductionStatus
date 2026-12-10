/**
 * Kit pairing (owner 2026-12-09): the customer always orders pieces one by one; before dispatch Admin may pair two of
 * them (maybe from two orders) as a kit. Not paired = a single piece. The customer's prices don't change; the invoice
 * uses the kit price.
 */

/** The kit categories, fixed (owner 2026-12-09: no setting): any Basketball (Reversible too), American Football, Soccer. */
export const isKitCategory = (group: string | null | undefined) => /basketball|american\s*football|soccer/i.test(group ?? "");

export const KIT_MSG = {
  sameCustomer: "Only articles of the same customer can be a kit.",
  sameCategory: "Both articles must be in the same category.",
  sameProduct: "Pick a different product (a Jersey goes with Shorts, not another Jersey).",
  taken: "That article is already in a kit.",
  dispatched: "Only articles not dispatched yet can be paired.",
  invoiced: "Its order is already invoiced, so its price can't change.",
  notKitCategory: "Only Basketball, American Football and Soccer articles can be a kit.",
} as const;
