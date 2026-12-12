import { colorLabel } from "@/lib/domain/order";
import Link from "next/link";
import { HoldMark } from "@/components/ui/HoldMark";
import { OldTag, Pill } from "@/components/ui/Pill";
import { customerStatus, dateTimeLabel, dayLabel } from "@/lib/domain/request";
import { groupStatus } from "@/lib/domain/sub-orders";
import type { OrderGroup as Group } from "@/lib/requests/queries";
import type { Dispatch } from "@/lib/requests/shipments";
import { Dispatches } from "./Dispatches";

/**
 * A customer's order OR-n with its parts (014, owner 2026-11-06): one order for the customer, each part one article
 * moving on its own. Flat list (no rounding, no boxes in boxes): picture, part number, article, status; a held part
 * links to its design to approve.
 */
export function OrderGroup({ g, dispatches }: { g: Group; dispatches: Dispatch[] }) {
  return (
    <div className="flex flex-col gap-4">
      <Link href="/portal/order" className="w-fit text-[13px] font-semibold text-accent">← All order requests</Link>
      <div className="flex flex-col gap-1">
        <h2 className="m-0">{g.title}<OldTag on={g.oldDesign} /></h2>
        <span className="text-sm text-muted">
          Ordered {dateTimeLabel(g.submittedAt)} · {g.parts.length} article{g.parts.length > 1 ? "s" : ""} · {groupStatus(g.parts.map((p) => ({ at: p.at, packedAt: null, started: p.started, testPrint: p.testPrint })))}
          {/* Rush or Normal (owner 2026-11-10); a date on orders placed before. */}
          {g.rush ? " · Rush" : g.neededBy ? ` · deadline ${g.neededBy}` : " · Normal"}
        </span>
        {g.parts.some((p) => p.at === "hold") && (
          <span className="text-xs text-muted">Articles waiting for mockup approval start after you approve their mockup; their delivery date counts from that day.</span>
        )}
      </div>
      <OrderParts g={g} dispatches={dispatches} />
    </div>
  );
}

/**
 * An order's parts, one row each (picture, number, article, pieces, dispatches, status). Also on a sample's page
 * (spec 020, owner 2026-12-12: the list showed the sample order's status, its page only the design), where each part
 * opens under Sample request (`base`).
 */
export function OrderParts({ g, dispatches, base = "order" }: { g: Group; dispatches: Dispatch[]; base?: "order" | "sample" }) {
  return (
      <ul className="m-0 flex list-none flex-col border border-line p-0">
        {g.parts.map((p, i) => {
          const [label, tone] = customerStatus("order", p.at, p.started, p.testPrint);
          return (
            <li key={p.code} className={`grid grid-cols-[180px_minmax(0,1fr)_auto] items-center gap-4 p-3 max-sm:grid-cols-[120px_minmax(0,1fr)] ${i ? "border-t border-line" : ""} ${p.at === "cancelled" ? "opacity-60" : ""}`}>
              {/* One fixed box in the mockup sheet's own format, 16:9 (owner 2026-11-13: every box the same size). */}
              <span className="relative block aspect-video overflow-hidden bg-sunken">
                {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
                {p.pic && <img src={p.pic} alt="" className="block size-full object-contain" />}
                {p.at === "hold" && <HoldMark small />}
              </span>
              <span className="flex min-w-0 flex-col gap-0.5">
                <b className="font-mono text-sm">{p.code}</b>
                <span className="text-sm">{p.article}</span>
                <span className="text-xs text-muted">{[p.from && `from ${p.from}`, p.fabric, `${colorLabel(p.colorType)} colors`, `${p.pieces} pieces`].filter(Boolean).join(" · ")}</span>
                {/* The order's date stays; a held part says since when, a released one when it started (owner 2026-11-13). */}
                <span className="text-xs text-muted">
                  Ordered {dayLabel(g.submittedAt)}
                  {p.at === "hold" ? ` · On hold since ${dayLabel(p.heldAt ?? g.submittedAt)}` : p.releasedAt ? ` · Started ${dayLabel(p.releasedAt)}` : ""}
                </span>
                {/* Each shipment it went in, with the tracking number (owner 2026-11-17). */}
                <Dispatches compact rows={dispatches.filter((d) => d.orderCode === p.code)} />
              </span>
              <span className="flex flex-col items-end gap-1.5 max-sm:col-span-2 max-sm:items-start">
                <Pill tone={tone}>{label}</Pill>
                {p.at === "hold" && p.mockupCode
                  ? <Link href={`/portal/mockup/${encodeURIComponent(p.mockupCode)}`} className="text-xs font-semibold text-accent">Review design →</Link>
                  : <Link href={`/portal/${base}/${encodeURIComponent(p.code)}`} className="text-xs font-semibold text-accent">Open →</Link>}
              </span>
            </li>
          );
        })}
      </ul>
  );
}
