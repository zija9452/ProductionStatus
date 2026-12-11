"use client";

import { useState } from "react";
import { savePanelSizes } from "@/app/(staff)/app/administration/actions";
import { FormButtons } from "./CatalogForms";
import { ErrorBox, Note } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import type { PanelSizeStyle } from "@/lib/admin/queries";
import { useRun } from "./AdminList";

type Cell = { width: string; height: string };
const keyOf = (panel: string, size: string) => `${panel}\u0000${size}`;
/** Only a number goes in a box (owner 2026-11-24): digits and one point, up to 4 decimals; anything else is not typed. */
const numberOnly = (v: string) => {
  const [whole, ...rest] = v.replace(/[^\d.]/g, "").split(".");
  return rest.length ? `${whole.slice(0, 5)}.${rest.join("").slice(0, 4)}` : whole.slice(0, 5);
};
/** On save: ".5" → "0.5", "18." → "18". */
const tidy = (v: string) => { const t = v.trim().replace(/\.$/, ""); return t.startsWith(".") ? `0${t}` : t; };
/** "18.5000" from the database → "18.5" (as text, so no decimal is lost). */
const shown = (v: string | null) => (v === null ? "" : v.includes(".") ? v.replace(/\.?0+$/, "") : v);

function initialCells(s: PanelSizeStyle): Record<string, Cell> {
  return Object.fromEntries(s.cells.map((c) => [keyOf(c.panel, c.size), { width: shown(c.width), height: shown(c.height) }]));
}

/** One style's grid: a row per panel, a column per size, width and height in inches; Save sends the whole grid. */
function StyleGrid({ s }: { s: PanelSizeStyle }) {
  const { run, error, pending } = useRun();
  const [saved, setSaved] = useState(() => initialCells(s));
  const [cells, setCells] = useState(saved);
  const get = (panel: string, size: string) => cells[keyOf(panel, size)] ?? { width: "", height: "" };
  const set = (panel: string, size: string, patch: Partial<Cell>) =>
    setCells((c) => ({ ...c, [keyOf(panel, size)]: { ...get(panel, size), ...patch } }));
  const all = s.panels.flatMap((panel) => s.sizes.map((size) => ({ panel, size, ...get(panel, size) })));
  const changed = all.some((c) => {
    const b = saved[keyOf(c.panel, c.size)] ?? { width: "", height: "" };
    return c.width.trim() !== b.width || c.height.trim() !== b.height;
  });
  const filled = all.filter((c) => c.width.trim() && c.height.trim()).length;

  if (!s.panels.length || !s.sizes.length) {
    return <Note>Add {!s.panels.length ? "the panels" : ""}{!s.panels.length && !s.sizes.length ? " and " : ""}{!s.sizes.length ? "the sizes" : ""} first ({!s.panels.length ? "Catalog → the style" : ""}{!s.panels.length && !s.sizes.length ? ", " : ""}{!s.sizes.length ? "the Sizes tab" : ""}).</Note>;
  }
  const input = "w-[4.5rem] rounded-md border border-line bg-surface px-1.5 py-1 text-right text-[13px] tabular-nums outline-none focus:border-accent";
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => {
      e.preventDefault();
      const out = all.map((c) => ({ panel: c.panel, size: c.size, width: tidy(c.width), height: tidy(c.height) }));
      run(() => savePanelSizes({ styleId: s.styleId, cells: out }), "Width & height saved",
        () => setSaved(Object.fromEntries(out.map((c) => [keyOf(c.panel, c.size), { width: c.width, height: c.height }]))));
    }}>
      <div className="overflow-x-auto">
        <table className="border-collapse text-[13px]">
          <thead>
            <tr>
              <th className="sticky left-0 bg-surface px-2 py-1.5 text-left text-xs font-semibold text-muted">Panel</th>
              {s.sizes.map((z) => <th key={z} className="px-2 py-1.5 text-center text-xs font-semibold">{z}</th>)}
            </tr>
          </thead>
          <tbody>
            {s.panels.map((panel) => (
              <tr key={panel} className="border-t border-line">
                <th scope="row" className="sticky left-0 bg-surface px-2 py-2 text-left font-semibold whitespace-nowrap">{panel}</th>
                {s.sizes.map((size) => {
                  const c = get(panel, size);
                  return (
                    <td key={size} className="px-1.5 py-1.5">
                      <div className="flex flex-col gap-1">
                        <label className="flex items-center gap-1 text-[11px] text-muted">W
                          <input className={input} inputMode="decimal" value={c.width} aria-label={`${panel} ${size} width (inches)`}
                            onChange={(e) => set(panel, size, { width: numberOnly(e.target.value) })} />
                        </label>
                        <label className="flex items-center gap-1 text-[11px] text-muted">H
                          <input className={input} inputMode="decimal" value={c.height} aria-label={`${panel} ${size} height (inches)`}
                            onChange={(e) => set(panel, size, { height: numberOnly(e.target.value) })} />
                        </label>
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
      <FormButtons pending={pending} disabled={!changed}>
        <span className="ml-1 text-xs text-muted">{filled} of {all.length} filled · inches</span>
      </FormButtons>
    </form>
  );
}

/**
 * Width & Height (spec 017): every style with all its panels in all its sizes, made from the style's panels and sizes.
 * Admin only types the width and height, in inches. Global (Administration) or one customer's catalog.
 */
export function PanelSizesAdmin({ rows, customer = false }: { rows: PanelSizeStyle[]; customer?: boolean }) {
  if (!rows.length) {
    return <Note>{customer ? "No styles yet. Add them on the Catalog tab; their panels and sizes then show here." : "No styles yet. Add them under Styles; their panels and sizes then show here."}</Note>;
  }
  return (
    <div className="flex flex-col gap-2">
      {/* Owner 2026-11-24: the unit said once on top, not in every box. */}
      <p className="m-0 text-[13px]"><b>All widths and heights are in inches</b> <span className="text-muted">(e.g. 18.5). Panels and sizes come from each style.</span></p>
      {rows.map((s) => {
        const done = s.cells.filter((c) => c.width !== null && c.height !== null).length;
        const total = s.panels.length * s.sizes.length;
        return (
          <details key={s.styleId} className="rounded-lg border border-line bg-surface px-4 py-3">
            <summary className="flex cursor-pointer flex-wrap items-center gap-2 font-semibold">
              {s.label}
              {!s.active && <Pill tone="bad">Hidden</Pill>}
              <span className="text-xs font-normal text-muted">{total ? `${done} of ${total} filled` : "no panels or sizes yet"}</span>
            </summary>
            <div className="mt-3"><StyleGrid key={`${s.panels.join("|")}/${s.sizes.join("|")}`} s={s} /></div>
          </details>
        );
      })}
    </div>
  );
}
