"use client";

import { useEffect, useState } from "react";
import { shortfallOrders, type SfOrderPick } from "@/app/(staff)/app/shortfall-actions";
import { Button } from "@/components/ui/Button";
import { SearchBox } from "@/components/ui/ListControls";
import { ShortfallForm } from "./ShortfallForm";
import { SidePanel } from "./StageTop";

/**
 * Admin's "+ Create shortfall" on the Shortfalls page (owner 2026-11-18): find an order from Printing to Packing,
 * then the same form the stages use, at the stage the order is at now.
 */
export function ShortfallCreate() {
  const [open, setOpen] = useState(false);
  const [q, setQ] = useState("");
  const [list, setList] = useState<SfOrderPick[] | null>(null);
  const [pick, setPick] = useState<SfOrderPick | null>(null);

  useEffect(() => {
    if (!open || pick) return;
    let live = true;
    const t = setTimeout(() => shortfallOrders(q).then((r) => live && setList(r)), 250);
    return () => { live = false; clearTimeout(t); };
  }, [open, pick, q]);

  const close = () => { setOpen(false); setPick(null); setQ(""); setList(null); };
  return (
    <>
      <Button variant="primary" onClick={() => setOpen(true)}>+ Create shortfall</Button>
      {open && (
        <SidePanel label="Create shortfall" title={pick ? `Create shortfall · ${pick.code} · at ${pick.stage}` : "Create shortfall · choose the order"} onClose={close}>
          {pick ? (
            <div className="flex flex-col gap-4">
              <button type="button" className="cursor-pointer self-start text-sm font-semibold text-accent hover:underline" onClick={() => setPick(null)}>‹ Another order</button>
              <ShortfallForm key={pick.code} inPanel code={pick.code} current={pick.at} onClose={close} />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <SearchBox value={q} onChange={setQ} placeholder="Search order #, customer" />
              <p className="m-0 text-xs text-muted">Orders now from Printing to Packing. At Packing only pieces not shipped yet.</p>
              {list === null ? <p className="m-0 text-sm text-muted">Loading…</p>
                : list.length === 0 ? <p className="m-0 text-sm text-muted">No order found.</p> : (
                  <ul className="m-0 flex list-none flex-col p-0">
                    {list.map((o) => (
                      <li key={o.code}>
                        <button type="button" onClick={() => setPick(o)}
                          className="flex w-full cursor-pointer items-center gap-3 border-b border-line px-2 py-3 text-left hover:bg-sunken">
                          <span className="font-mono font-semibold text-ok">{o.code}</span>
                          <span className="min-w-0 flex-1 truncate">{o.customer}</span>
                          <span className="text-xs text-muted">{o.stage}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
            </div>
          )}
        </SidePanel>
      )}
    </>
  );
}
