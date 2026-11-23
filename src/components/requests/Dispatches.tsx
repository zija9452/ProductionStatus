import type { Dispatch } from "@/lib/requests/shipments";

const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * The shipments an order part went in (owner 2026-11-17): the customer sees each one's date, pieces, courier and
 * tracking number; more than one means it went in parts.
 */
export function Dispatches({ rows, total, compact = false }: { rows: Dispatch[]; total?: number; compact?: boolean }) {
  if (!rows.length) return null;
  const sent = rows.reduce((a, r) => a + r.qty, 0);
  const list = (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {rows.map((r) => (
        <li key={r.code} className={compact ? "text-xs text-muted" : "text-sm"}>
          {day(r.date)} · {r.qty} pieces · {r.courier} · Tracking <b className="font-mono font-semibold text-ink">{r.trackingNo}</b>
        </li>
      ))}
    </ul>
  );
  if (compact) return list;
  return (
    <section className="flex flex-col gap-2">
      <h3 className="m-0">Dispatched{total && sent < total ? ` · ${sent} of ${total} pieces` : ""}</h3>
      {list}
    </section>
  );
}
