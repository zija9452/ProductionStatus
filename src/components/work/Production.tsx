import { listShipments } from "@/lib/requests/shipments";
import { Box } from "@/components/ui/Layout";
import { STAGES, STAGE_NAME } from "@/lib/domain/roles";
import { listRequests } from "@/lib/requests/queries";
import { ProductionPipeline, type PipelineRow, type PipelineShipment } from "./ProductionPipeline";

/**
 * Admin's Production page (owner 2026-11-12): the stages with their counts on top, the chosen stage's orders below
 * (ProductionPipeline). "At this stage" counts from the order's last move.
 */
export async function ProductionBoard() {
  const [rows, shipments] = await Promise.all([listRequests({ type: "order", at: [...STAGES] }), listShipments()]);
  return (
    <ProductionPipeline
      // Shipment's tile counts its shipments (owner 2026-11-17): a saved shipment is dispatched, its orders leave the stages.
      shipments={shipments.map((s): PipelineShipment => ({ code: s.code, customerName: s.customerName, date: s.date, courier: s.courier, trackingNo: s.trackingNo, qty: s.qty, orders: s.items.length }))}
      rows={rows.map((r): PipelineRow => ({
      code: r.code, customerName: r.customerName, title: r.title, qty: r.qty, at: r.at, rush: r.rush,
      neededBy: r.neededBy ?? null, since: r.lastAction?.at ? new Date(r.lastAction.at).toISOString() : null,
      testPrint: r.testPrint !== "none" && r.testPrint !== "approved",
      shipped: r.shipped, sfOpenQty: r.sfOpenQty, cfOpenQty: r.cfOpenQty, groups: r.groups, categories: r.categories, styles: r.styles.filter((x): x is string => !!x), fabrics: r.fabrics,
    }))} />
  );
}

/** Prototype `earlyBox`: plain articles that skip Printing and Transfer and can be cut now. */
export async function StraightToCutting() {
  const rows = await listRequests({ type: "order", straightToCutting: true });
  if (!rows.length) return null;
  return (
    <Box>
      <h3>Straight to cutting · {rows.length}</h3>
      <span className="text-xs text-muted">These articles skip Printing and Transfer. Cut them now; the printed articles of the same order arrive later.</span>
      {rows.map((r) => (
        <div key={r.id} className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-line bg-surface px-2.5 py-2">
          <span><b className="font-mono text-xs">{r.code}</b> {r.customerName} · {r.plain.map((p) => `${p.name} ${p.qty} pcs`).join(", ")}</span>
          <span className="text-xs text-muted">Printed articles at {STAGE_NAME[r.at as "printing" | "transfer"]}</span>
        </div>
      ))}
    </Box>
  );
}
