"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { ButtonSpinner } from "@/components/ui/Button";
import { TopSearch } from "@/components/ui/ListControls";

/** First step of Admin's "+ Add Order" (owner 2026-11-14) and "+ Add Sample" (spec 020): which customer it is for. */
export function CustomerPick({ customers, to = "/app/new-order", what = "order" }: { customers: { id: string; name: string }[];
  /** The page that opens with `?customer=<id>`. */
  to?: string; what?: string }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  // The customer clicked, while their order form loads (owner 2026-11-20: nothing showed, it looked stuck).
  const [opening, setOpening] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const shown = customers.filter((c) => words.every((w) => c.name.toLowerCase().includes(w)));
  return (
    <>
      <p className="m-0 text-sm text-muted">Choose the customer this {what} is for.</p>
      <div className="max-w-[420px]"><TopSearch value={q} onChange={setQ} placeholder="Search customer" /></div>
      {customers.length === 0 ? <p className="m-0 text-sm text-muted">No customers yet (Administration → Customers).</p>
        : shown.length === 0 ? <p className="m-0 text-sm text-muted">Nothing found for “{q.trim()}”.</p> : (
          <ul className="m-0 flex max-w-[420px] list-none flex-col p-0">
            {shown.map((c) => (
              <li key={c.id}>
                <button type="button" disabled={pending}
                  onClick={() => { setOpening(c.id); start(() => router.push(`${to}?customer=${c.id}`)); }}
                  className="flex w-full cursor-pointer items-center justify-between gap-2 border-0 border-b border-line bg-transparent px-1 py-2.5 text-left text-sm hover:bg-sunken disabled:cursor-wait">
                  {c.name}
                  {pending && opening === c.id && <span className="flex items-center gap-2 text-xs text-muted"><ButtonSpinner /> Opening…</span>}
                </button>
              </li>
            ))}
          </ul>
        )}
    </>
  );
}
