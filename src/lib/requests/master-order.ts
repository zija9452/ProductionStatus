import { and, asc, eq, isNull, or, sql } from "drizzle-orm";
import { db, schema, withTx } from "@/lib/db/client";
import { printLists, transferLists } from "@/lib/admin/queries";
import { formatCode } from "@/lib/domain/request";
import { fabricLabel } from "@/lib/domain/products";
import { partCode } from "@/lib/domain/sub-orders";
import { printRunText } from "@/lib/domain/printing";
import { transferRunText } from "@/lib/domain/transfer";
import { MASTER_STEPS, masterDateError, STEP_LABEL, type MasterStep } from "@/lib/domain/master-order";
import { withKinds } from "@/lib/domain/history-kind";
import { lockLater } from "./fabric-use";
import { ringStaff } from "@/lib/realtime/staff-ring";
export { MASTER_STEPS, type MasterStep } from "@/lib/domain/master-order";

const { request, requestDesign, requestItem, requestHistory, printRun, transferRun, customer, fabric, user } = schema;

/**
 * A "master" order (owner 2026-11-17): Admin enters, from Shipment, an order that was made outside the portal, with
 * every step it took up to Packed and each step's date. It lands at Packed, so it can go in the shipment.
 */
export type MasterOrder = {
  customerId: string; title: string; rush: boolean; neededBy: string | null;
  compensation: "none" | "redo" | "missing" | "discounted"; discountType: "percentage" | "flat" | null; discount: number | null; notes: string;
  categoryId: string; itemName: string; fabric: string; colorType: "normal" | "neon"; sizes: Record<string, number>;
  designerId: string | null; machine: string | null;
  print: { machineNos: number[]; operator: string; printSize: string; sizeUnit: "m" | "sqft" | null; ink: string; paperBrand: string; paperSize: string; paperGsm: string } | null;
  transfer: { shrinked: boolean; tpChecked: boolean; temperature: string; speed: string; machine: string } | null;
  dates: Record<MasterStep, string>;
};

/** Lists the master order form needs: every client, Admin's products, fabrics, filing designers, Printing and Transfer lists. */
export async function masterLists() {
  const [clients, products, fabrics, designers, print, transfer] = await Promise.all([
    db().select({ id: customer.id, name: customer.clubName }).from(customer).orderBy(asc(customer.clubName)),
    // Spec 017: the global catalog and every client's own; the form shows the chosen client's own and the global ones.
    db().select().from(schema.category).where(eq(schema.category.active, true)).orderBy(asc(schema.category.sortOrder), asc(schema.category.name))
      .then(async (rows) => {
        const groups = new Map((await db().select({ id: schema.articleGroup.id, name: schema.articleGroup.name }).from(schema.articleGroup)).map((g) => [g.id, g.name]));
        return rows.map((p) => ({ ...p, label: p.groupId && groups.get(p.groupId) ? `${groups.get(p.groupId)} · ${p.name}` : p.name }));
      }),
    db().select({ name: fabric.name, gsm: fabric.gsm, customerId: fabric.customerId }).from(fabric).where(eq(fabric.active, true)).orderBy(asc(fabric.sortOrder), asc(fabric.name)),
    db().select({ id: user.id, name: user.name }).from(user)
      .where(and(eq(user.kind, "staff"), eq(user.status, "active"), eq(user.department, "filing"), sql`'designer'::role = any(${user.roles})`)).orderBy(user.name),
    printLists(),
    transferLists(),
  ]);
  return {
    clients,
    products: products.map((p) => ({ id: p.id, name: p.label, route: p.defaultRoute, customerId: p.customerId })),
    fabrics, designers, print, transfer,
  };
}

/** Saves the master order at Packed, with a history row per step at its date. Returns the new part's id and code. */
export async function createMasterOrder(m: MasterOrder, actorId: string): Promise<{ ok: true; id: string; code: string } | { ok: false; error: string }> {
  const [cust] = await db().select({ id: customer.id }).from(customer).where(eq(customer.id, m.customerId));
  if (!cust) return { ok: false, error: "Choose the client." };
  const [product] = await db().select({ id: schema.category.id, name: schema.category.name, route: schema.category.defaultRoute, customerId: schema.category.customerId }).from(schema.category)
    .where(eq(schema.category.id, m.categoryId));
  // Spec 017: the client's own product or a global one, never another client's.
  if (!product || (product.customerId !== null && product.customerId !== m.customerId)) return { ok: false, error: "Choose the product." };
  // A product cut straight from fabric skips Printing and Transfer (route "cutting").
  const steps = MASTER_STEPS.filter((s) => product.route === "printing" || (s !== "printing" && s !== "transfer"));
  const today = new Date().toISOString().slice(0, 10);
  const dateErr = masterDateError(m.dates, steps, today);
  if (dateErr) return { ok: false, error: dateErr };
  const pieces = Object.values(m.sizes).reduce((a, b) => a + b, 0);
  if (pieces < 1) return { ok: false, error: "Add the sizes and their qty." };
  const designer = m.designerId ? (await db().select({ name: user.name }).from(user).where(eq(user.id, m.designerId)))[0] : null;
  if (m.designerId && !designer) return { ok: false, error: "Choose the designer again." };
  // Spec 017: the form sends the label, "Polyzone 160 GSM" (owner 2026-11-25: one name may have several GSMs), which
  // the line keeps; a bare name (older form) takes the client's own fabric first, then a global one of that name.
  const fabricRows = await db().select({ name: fabric.name, gsm: fabric.gsm, own: fabric.customerId }).from(fabric)
    .where(or(eq(fabric.customerId, m.customerId), isNull(fabric.customerId)));
  const byName = fabricRows.filter((x) => x.name === m.fabric);
  const f = fabricRows.find((x) => fabricLabel(x) === m.fabric) ?? byName.find((x) => x.own) ?? byName[0];
  const fabricText = f ? fabricLabel(f) : m.fabric;

  const at = (d: string) => new Date(`${d}T12:00:00`);
  const res = await withTx(async (tx) => {
    const [{ n }] = (await tx.execute<{ n: string }>(sql`select nextval('order_code_seq') as n`)).rows;
    const groupCode = formatCode("order", Number(n));
    const code = partCode(groupCode, 1);
    const id = crypto.randomUUID();
    await tx.insert(request).values({
      id, code, groupCode, partNo: 1, orderGroup: crypto.randomUUID(), type: "order", kind: "new", customerId: m.customerId,
      title: m.title, notes: m.notes, at: "packing", started: true, rush: m.rush, neededBy: m.neededBy,
      compensation: m.compensation, discountType: m.compensation === "discounted" ? m.discountType : null,
      discount: m.compensation === "discounted" && m.discount !== null ? String(m.discount) : null,
      designerId: m.designerId, machine: m.machine, submittedAt: at(m.dates.designing),
    });
    await tx.insert(requestDesign).values({ requestId: id, key: 1, label: m.title });
    await tx.insert(requestItem).values({
      id: crypto.randomUUID(), requestId: id, position: 0, designKey: 1, categoryId: product.id, categoryName: product.name,
      itemName: m.itemName, fabric: fabricText, colorType: m.colorType, sizes: m.sizes, route: product.route,
    });
    if (m.print && m.machine && steps.includes("printing")) {
      await tx.insert(printRun).values({ requestId: id, machine: m.machine, ...m.print, printSize: m.print.printSize || null, actorId, at: at(m.dates.printing) });
    }
    if (m.transfer && steps.includes("transfer")) {
      await tx.insert(transferRun).values({ requestId: id, ...m.transfer, actorId, at: at(m.dates.transfer) });
    }
    // One row per step at its own date, as the stages write them, so Completed lists and the history read the same.
    const rows: (typeof requestHistory.$inferInsert)[] = [
      { requestId: id, fromLabel: "Admin", toLabel: "Admin", kind: "created_at_shipment", action: "Created at Shipment (made before)", note: m.notes, actorId, at: at(m.dates.designing) },
    ];
    steps.forEach((s, i) => {
      const next = steps[i + 1];
      if (!next) return;
      const note = s === "designing" ? [designer ? `Designer ${designer.name}` : "", m.machine ? `Machine ${m.machine}` : ""].filter(Boolean).join(" · ")
        : s === "printing" && m.print && m.machine ? printRunText({ machine: m.machine, ...m.print, printSize: m.print.printSize || null })
        : s === "transfer" && m.transfer ? transferRunText(m.transfer) : "";
      rows.push({
        requestId: id, fromLabel: STEP_LABEL[s], toLabel: STEP_LABEL[next], kind: "stage_completed", data: { stage: s }, action: `${STEP_LABEL[s]} completed`, note, actorId, at: at(m.dates[s]),
      });
    });
    rows.push({ requestId: id, fromLabel: "Packed", toLabel: "Packed", kind: "packed", action: "Packed", note: "", actorId, at: at(m.dates.packing) });
    await tx.insert(requestHistory).values(withKinds(rows));
    ringStaff(id); // Offline copies of the accounts this order shows to are saved again (after the response).
    return { ok: true, id, code } as const;
  });
  // Spec 018: made before, already through its stages: its sizes copied and figures saved now.
  if (res.ok) lockLater(res.id);
  return res;
}
