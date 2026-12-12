"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Field";
import { normalizeSize, TEMPLATE_HEADERS, type Sheet } from "@/lib/domain/sheet";

/** The columns shown at first; the rest of the template opens with "+ More columns". */
const BASIC = ["Size", "Qty", "Front Name", "Front Number", "Back Name", "Back Number"];
const blank = (): Record<string, string> => ({ Size: "", Qty: "" });

/**
 * "Fill the form" (owner 2026-10-28: no "Sizes only"): the J&S order template as a table, one row per piece, for
 * customers without an Excel file. Saved like an uploaded sheet (the same columns), so staff see and download it the same.
 */
export function SheetForm({ label, sheet, total, onChange, sizes = [] }: { label: string; sheet: Sheet | null; total: number; onChange: (s: Sheet) => void;
  /** The Size box's suggestions: Administration's active sizes (owner 2026-12-12: no fixed list); any size can be typed. */
  sizes?: string[] }) {
  const rows = sheet?.rows.length ? sheet.rows : [blank()];
  const [more, setMore] = useState(() => !!sheet?.headers.some((h) => !BASIC.includes(h)));
  const cols = more ? [...TEMPLATE_HEADERS] : BASIC;
  // Saved with the template's columns that have something in them (staff see no empty columns).
  const save = (next: Record<string, string>[]) => onChange({ headers: TEMPLATE_HEADERS.filter((h) => h === "Size" || next.some((r) => r[h]?.trim())), rows: next });
  const set = (i: number, col: string, v: string) => save(rows.map((r, j) => (j === i ? { ...r, [col]: v } : r)));

  return (
    <div className="flex flex-col gap-2">
      <datalist id="sheet-form-sizes">{sizes.map((z) => <option key={z} value={z} />)}</datalist>
      <div className="overflow-x-auto rounded-md border border-line bg-surface">
        <table className="w-full border-collapse text-sm">
          <thead><tr>
            <th className="border-b border-line px-2 py-1.5 text-left text-xs font-bold text-muted">#</th>
            {cols.map((c) => <th key={c} className="border-b border-line px-2 py-1.5 text-left text-xs font-bold whitespace-nowrap uppercase">{c}</th>)}
            <th className="border-b border-line" />
          </tr></thead>
          <tbody>{rows.map((r, i) => (
            <tr key={i}>
              <td className="border-b border-line px-2 py-1 text-xs text-muted tabular-nums">{i + 1}</td>
              {cols.map((c) => (
                <td key={c} className="border-b border-line p-1">
                  {c === "Size" ? (
                    // Typed or picked from the list (owner 2026-10-28); "large" becomes L when leaving the box.
                    <Input aria-label={`${label} row ${i + 1} Size`} list="sheet-form-sizes" value={r.Size ?? ""} maxLength={20} placeholder="Size"
                      onChange={(e) => set(i, "Size", e.target.value)} onBlur={(e) => set(i, "Size", normalizeSize(e.target.value))}
                      className="w-[84px] !py-1.5" />
                  ) : c === "Qty" ? (
                    <Input aria-label={`${label} row ${i + 1} Qty`} type="number" min={1} max={500} inputMode="numeric" placeholder="Qty" required aria-invalid={!r.Qty?.trim() && !!r.Size?.trim()}
                      value={r.Qty ?? ""} onChange={(e) => set(i, "Qty", e.target.value)}
                      className={`w-[72px] !py-1.5 tabular-nums ${!r.Qty?.trim() && r.Size?.trim() ? "!border-bad" : ""}`} />
                  ) : (
                    <Input aria-label={`${label} row ${i + 1} ${c}`} value={r[c] ?? ""} maxLength={200} onChange={(e) => set(i, c, e.target.value)}
                      className="min-w-[110px] !py-1.5" />
                  )}
                </td>
              ))}
              <td className="border-b border-line p-1">
                <button type="button" aria-label={`Remove row ${i + 1}`} disabled={rows.length < 2} onClick={() => save(rows.filter((_, j) => j !== i))}
                  className="grid size-7 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink disabled:cursor-default disabled:opacity-30">✕</button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Button small onClick={() => save([...rows, blank()])}>+ Add row</Button>
        <Button small onClick={() => setMore(!more)}>{more ? "− Fewer columns" : "+ More columns (sleeves, logos)"}</Button>
        <span className="ml-auto text-sm text-muted"><b className="text-ink tabular-nums">{total}</b> piece{total === 1 ? "" : "s"}</span>
      </div>
    </div>
  );
}
