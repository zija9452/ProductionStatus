/** Pure (reports and tests share it). "New · Redo", "Add-on · Discounted 10%": everything the order type holds (owner 2026-11-21: "sb dikha dena"). */
export function orderTypeLabel(o: { kind: string | null; compensation: string; discountType: string | null; discount: string | null }) {
  const kind = o.kind === "addon" ? "Add-on Order" : "New Order";
  if (o.compensation === "redo") return `${kind} · Redo`;
  if (o.compensation === "missing") return `${kind} · Missing`;
  if (o.compensation === "discounted") {
    const n = o.discount ? Number(o.discount) : 0;
    const off = !n ? "" : o.discountType === "percentage" ? ` ${n}%` : ` Rs ${n.toLocaleString("en-US")}`;
    return `${kind} · Discounted${off}`;
  }
  return kind;
}
