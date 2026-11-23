import { kindOf } from "@/lib/domain/history-kind";

/**
 * What a customer may receive of their own request (owner 2026-10-26: only Admin talks to the customer). Staff notes
 * on moves between staff, files of staff chats and mockup revisions never sent to them stay on the server.
 */
type Row = { action?: string; kind?: string | null; fromLabel: string; toLabel: string; note: string; actorId: string | null };
type File = { scope: string; rev: number | null; messageId: string | null };
type View<H extends Row, F extends File, M extends { id: string }> = { history: H[]; files: F[]; messages: M[]; sentRev: number | null };

/** History rows to or from the customer keep their note (their own words, Admin's message); others lose it. */
const customerRow = (h: Row) => h.fromLabel === "Customer" || h.toLabel === "Customer" || h.toLabel === "Dispatched";

const SHIPPED: string[] = ["dispatched", "partially_dispatched"];

export function forCustomer<H extends Row, F extends File, M extends { id: string }, R extends View<H, F, M>>(r: R): R {
  const own = new Set(r.messages.map((m) => m.id));
  return {
    ...r,
    // A shipment's own line (qty, courier, tracking; owner 2026-11-17) is for the customer; older Shipment notes were staff's.
    history: r.history.map((h) => ({ ...h, note: customerRow(h) && (h.toLabel !== "Dispatched" || h.fromLabel === "Shipment" && SHIPPED.includes(kindOf({ action: h.action ?? "", kind: h.kind }))) ? h.note : "", actorId: null })),
    files: r.files.filter((f) => {
      if (f.scope === "reply") return f.messageId !== null && own.has(f.messageId);
      if (f.scope === "mockup_rev") return r.sentRev !== null && f.rev !== null && f.rev <= r.sentRev;
      if (f.scope === "print_rev") return false;
      return true;
    }),
  };
}
