"use client";

import { useState } from "react";
import { saveGarmentWeights } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Note } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import type { GarmentWeightStyle } from "@/lib/admin/queries";
import { useRun } from "./AdminList";

/** Only a number goes in a box: digits and one point, up to 3 decimals (kg, like 0.195). */
const numberOnly = (v: string) => {
  const [whole, ...rest] = v.replace(/[^\d.]/g, "").split(".");
  return rest.length ? `${whole.slice(0, 4)}.${rest.join("").slice(0, 3)}` : whole.slice(0, 4);
};
/** On save: ".195" → "0.195", "1." → "1". */
const tidy = (v: string) => { const t = v.trim().replace(/\.$/, ""); return t.startsWith(".") ? `0${t}` : t; };
/** "0.200" from the database → "0.2". */
const shown = (v: string) => (v.includes(".") ? v.replace(/\.?0+$/, "") : v);

/** One style's row: a box per size, kg of a ready piece; Save sends the whole row. */
function StyleRow({ s }: { s: GarmentWeightStyle }) {
  const { run, error, pending } = useRun();
  const [saved, setSaved] = useState<Record<string, string>>(() => Object.fromEntries(s.cells.map((c) => [c.size, shown(c.kg)])));
  const [cells, setCells] = useState(saved);
  const changed = s.sizes.some((z) => (cells[z] ?? "").trim() !== (saved[z] ?? ""));
  const filled = s.sizes.filter((z) => (cells[z] ?? "").trim()).length;

  if (!s.sizes.length) return <Note>Add the sizes on the style first (Catalog → the style).</Note>;
  const input = "w-[4.5rem] rounded-md border border-line bg-surface px-1.5 py-1 text-right text-[13px] tabular-nums outline-none focus:border-accent";
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => {
      e.preventDefault();
      const out = s.sizes.map((size) => ({ size, kg: tidy(cells[size] ?? "") }));
      run(() => saveGarmentWeights({ styleId: s.styleId, cells: out }), "Ready Garment Weight saved",
        () => setSaved(Object.fromEntries(out.filter((c) => c.kg).map((c) => [c.size, c.kg]))));
    }}>
      <div className="overflow-x-auto">
        <table className="border-collapse text-[13px]">
          <thead>
            <tr>
              <th className="sticky left-0 bg-surface px-2 py-1.5 text-left text-xs font-semibold text-muted">Size</th>
              {s.sizes.map((z) => <th key={z} className="px-2 py-1.5 text-center text-xs font-semibold">{z}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr className="border-t border-line">
              <th scope="row" className="sticky left-0 bg-surface px-2 py-2 text-left font-semibold whitespace-nowrap">kg</th>
              {s.sizes.map((size) => (
                <td key={size} className="px-1.5 py-1.5">
                  <input className={input} inputMode="decimal" value={cells[size] ?? ""} aria-label={`${size} weight (kg)`}
                    onChange={(e) => setCells((c) => ({ ...c, [size]: numberOnly(e.target.value) }))} />
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" busy={pending} disabled={!changed}>{pending ? "Saving…" : "Save"}</Button>
        <span className="text-xs text-muted">{filled} of {s.sizes.length} filled · kg</span>
      </div>
    </form>
  );
}

/**
 * Garment weight (owner 2026-11-25): every style with its sizes, and the weight of one ready piece in each, in kg,
 * for planning shipments. Global (Administration) or one customer's catalog, beside Width & Height.
 */
export function GarmentWeightsAdmin({ rows, customer = false }: { rows: GarmentWeightStyle[]; customer?: boolean }) {
  if (!rows.length) {
    return <Note>{customer ? "No styles yet. Add them on the Catalog tab; their sizes then show here." : "No styles yet. Add them under Catalog; their sizes then show here."}</Note>;
  }
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-[13px]"><b>Weight of one ready piece, in kg</b> <span className="text-muted">(e.g. 0.195). Sizes come from each style.</span></p>
      {rows.map((s) => {
        const done = s.cells.length;
        return (
          <details key={s.styleId} className="rounded-lg border border-line bg-surface px-4 py-3">
            <summary className="flex cursor-pointer flex-wrap items-center gap-2 font-semibold">
              {s.label}
              {!s.active && <Pill tone="bad">Hidden</Pill>}
              <span className="text-xs font-normal text-muted">{s.sizes.length ? `${done} of ${s.sizes.length} filled` : "no sizes yet"}</span>
            </summary>
            <div className="mt-3"><StyleRow key={s.sizes.join("|")} s={s} /></div>
          </details>
        );
      })}
    </div>
  );
}
