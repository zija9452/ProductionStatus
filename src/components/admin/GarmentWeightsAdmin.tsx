"use client";

import { useState } from "react";
import { saveGarmentWeights } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Note } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import type { GarmentWeights, GarmentWeightStyle, WeightFabric } from "@/lib/admin/queries";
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

/**
 * The fixed fabric column (owner 2026-11-28): a line and a light shadow on its right, so the sizes scroll under it.
 * Drawn by an ::after strip, since a table cell's box-shadow does not show in a collapsed-border table.
 */
const STICKY = "sticky left-0 z-10 bg-surface border-r border-line after:pointer-events-none after:absolute after:inset-y-0 after:left-full after:w-2.5 after:bg-gradient-to-r after:from-black/10 after:to-transparent after:content-['']";

const key = (fabricId: string, size: string) => `${fabricId}|${size}`;

/**
 * One style's grid (owner 2026-11-28): a row per fabric, a box per size, kg of a ready piece; Save sends the whole grid.
 * A hidden fabric shows only while it still has a weight.
 */
function StyleRow({ s, fabrics }: { s: GarmentWeightStyle; fabrics: WeightFabric[] }) {
  const { run, error, pending } = useRun();
  const [saved, setSaved] = useState<Record<string, string>>(() => Object.fromEntries(s.cells.map((c) => [key(c.fabricId, c.size), shown(c.kg)])));
  const [cells, setCells] = useState(saved);
  const rows = fabrics.filter((f) => f.active || s.sizes.some((z) => saved[key(f.id, z)]));
  const all = rows.flatMap((f) => s.sizes.map((z) => key(f.id, z)));
  const changed = all.some((k) => (cells[k] ?? "").trim() !== (saved[k] ?? ""));
  const filled = all.filter((k) => (cells[k] ?? "").trim()).length;

  if (!s.sizes.length) return <Note>Add the sizes on the style first (Catalog → the style).</Note>;
  if (!rows.length) return <Note>Add the fabrics first (Fabrics tab); a row for each then shows here.</Note>;
  const input = "w-[4.5rem] rounded-md border border-line bg-surface px-1.5 py-1 text-right text-[13px] tabular-nums outline-none focus:border-accent";
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => {
      e.preventDefault();
      const out = rows.flatMap((f) => s.sizes.map((size) => ({ fabricId: f.id, size, kg: tidy(cells[key(f.id, size)] ?? "") })));
      run(() => saveGarmentWeights({ styleId: s.styleId, cells: out }), "Ready Garment Weight saved",
        () => setSaved(Object.fromEntries(out.filter((c) => c.kg).map((c) => [key(c.fabricId, c.size), c.kg]))));
    }}>
      <div className="overflow-x-auto">
        <table className="border-collapse text-[13px]">
          <thead>
            <tr>
              <th className={`${STICKY} px-2 py-1.5 text-left text-xs font-semibold text-muted`}>Fabric / Size</th>
              {s.sizes.map((z) => <th key={z} className="px-2 py-1.5 text-center text-xs font-semibold">{z}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map((f) => (
              <tr key={f.id} className="border-t border-line">
                <th scope="row" className={`${STICKY} px-2 py-2 text-left font-semibold whitespace-nowrap`}>
                  {f.label}
                  {!f.active && <span className="ml-1.5"><Pill tone="bad">Hidden</Pill></span>}
                </th>
                {s.sizes.map((size) => (
                  <td key={size} className="px-1.5 py-1.5">
                    <input className={input} inputMode="decimal" value={cells[key(f.id, size)] ?? ""} aria-label={`${f.label}, ${size} weight (kg)`}
                      onChange={(e) => setCells((c) => ({ ...c, [key(f.id, size)]: numberOnly(e.target.value) }))} />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex items-center gap-3">
        <Button type="submit" variant="primary" busy={pending} disabled={!changed}>{pending ? "Saving…" : "Save"}</Button>
        <span className="text-xs text-muted">{filled} of {all.length} filled · kg</span>
      </div>
    </form>
  );
}

/**
 * Ready Garment Weight (owner 2026-11-25; per fabric 2026-11-28): every style with the weight of one ready piece in
 * each fabric and size, in kg, exact, for the shipment plan. Global (Administration) or one customer's catalog.
 */
export function GarmentWeightsAdmin({ data, customer = false }: { data: GarmentWeights; customer?: boolean }) {
  const { styles, fabrics } = data;
  if (!styles.length) {
    return <Note>{customer ? "No styles yet. Add them on the Catalog tab; their sizes then show here." : "No styles yet. Add them under Catalog; their sizes then show here."}</Note>;
  }
  const active = fabrics.filter((f) => f.active).length;
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-[13px]"><b>Weight of one ready piece, in kg, for each fabric</b> <span className="text-muted">(e.g. 0.195). Sizes come from each style, fabrics from {customer ? "this customer's Fabrics tab" : "Fabrics"}.</span></p>
      {styles.map((s) => {
        const done = new Set(s.cells.map((c) => c.fabricId));
        const full = fabrics.filter((f) => f.active && s.sizes.length && s.sizes.every((z) => s.cells.some((c) => c.fabricId === f.id && c.size === z))).length;
        return (
          <details key={s.styleId} className="rounded-lg border border-line bg-surface px-4 py-3">
            <summary className="flex cursor-pointer flex-wrap items-center gap-2 font-semibold">
              {s.label}
              {!s.active && <Pill tone="bad">Hidden</Pill>}
              <span className="text-xs font-normal text-muted">
                {!s.sizes.length ? "no sizes yet" : `${full} of ${active} fabrics complete${done.size > full ? ` · ${done.size - full} part filled` : ""}`}
              </span>
            </summary>
            <div className="mt-3"><StyleRow key={`${s.sizes.join("|")}#${fabrics.map((f) => f.id).join("|")}`} s={s} fabrics={fabrics} /></div>
          </details>
        );
      })}
    </div>
  );
}
