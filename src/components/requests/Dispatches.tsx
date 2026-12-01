import { TrackingNumber } from "./TrackingBox";
import type { Dispatch } from "@/lib/requests/shipments";

const day = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

/**
 * The shipments an order part went in (owner 2026-11-17): the customer sees each one's date, pieces, courier and
 * tracking number; more than one means it went in parts. The tracking number opens the tracking box (owner 2026-12-01).
 */
export function Dispatches({ rows, total, compact = false }: { rows: Dispatch[]; total?: number; compact?: boolean }) {
  if (!rows.length) return null;
  const sent = rows.reduce((a, r) => a + r.qty, 0);
  const list = (
    <ul className="m-0 flex list-none flex-col gap-1 p-0">
      {rows.map((r) => (
        <li key={r.code} className={`flex flex-wrap items-center gap-x-2 gap-y-1 ${compact ? "text-xs text-muted" : "text-sm"}`}>
          <span>{day(r.date)} · {r.qty} pieces · {r.courier} · Tracking <TrackingNumber info={{ code: r.code, trackingNo: r.trackingNo, courier: r.courier, date: r.date, pieces: r.qty }} /></span>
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
