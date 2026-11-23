"use client";

import { useState } from "react";
import { FaBullhorn } from "react-icons/fa";
import { HoldMark } from "@/components/ui/HoldMark";
import { PicBox } from "@/components/ui/PicBox";
import { sheetMarks } from "@/lib/domain/shortfall";
import { TestPrintWork } from "./TestPrintCard";
import { colorLabel, pickName } from "@/lib/domain/order";
import { collapseRows, totalPieces } from "@/lib/domain/sheet";
import type { RequestDetail } from "@/lib/requests/queries";
import { Colors, SheetPreview, SizeChips } from "./OrderWizard";


/** Order items (prototype `idetail` items for orders): category, mockup, fabric, sizes and total. */
export function OrderItems({ r, download, sfRows, noFiles, testPrint, notes }: {
  r: RequestDetail; download?: string;
  /** The customer's page: their order notes inside the (first) article card, red with the megaphone (owner 2026-11-13). */
  notes?: string;
  /** Staff: pieces out in open shortfalls by article, struck in the preview (owner 2026-11-06). */
  sfRows?: Record<string, { rowNo: number; code: string }[]>;
  /** Production sees the sheet, not the files (owner 2026-11-06: no Excel download at Printing). */
  noFiles?: boolean;
  /** The customer's page: the test print, in its own full-width section under the card (owner 2026-11-13). */
  testPrint?: boolean;
}) {
  // One card per article (owner 2026-11-06), like the order wizard: its picture big on the left (zoom; watermark while
  // the part is on hold), on the right what it is, fabric, pieces, the customer's file and their sheet. No second list.
  const [previews, setPreviews] = useState<Set<string>>(() => new Set());
  const togglePreview = (id: string) => setPreviews((s) => { const n = new Set(s); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  return (
    <div className="flex flex-col gap-3">
      {r.items.map((it) => {
        const pics = it.sourceItemId ? r.sourcePics[it.sourceItemId] ?? [] : r.files.filter((f) => f.scope === "item" && f.itemId === it.id);
        const sheet = r.sheets.find((x) => x.mockupCode === it.mockupCode && x.sheetNo === it.sheetNo);
        const rows = sheet?.mode === "sheet" && sheet.rows.length ? sheet : null;
        const facts = [pickName(it.mockupCode), it.fabric, `${colorLabel(it.colorType)} colors`, it.route === "cutting" ? "Straight to Cutting" : it.route === "printing" ? "Printing" : null].filter(Boolean);
        return (
          <section key={it.id} aria-label={it.categoryName} className="grid grid-cols-[2fr_3fr] items-start border border-line bg-surface max-sm:grid-cols-1">
            <PicBox wide pics={pics} label={it.categoryName} over={r.at === "hold" ? <HoldMark /> : undefined} />
            <div className="flex min-w-0 flex-col gap-3 p-4 pl-7 max-sm:p-3 max-sm:pl-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <span className="flex min-w-0 flex-col">
                  <b>{it.categoryName}{it.itemName && it.itemName !== it.categoryName ? <span className="font-normal text-muted"> · {it.itemName}</span> : null}</b>
                  {/* 014: which mockup article this part makes. */}
                  {it.sourceItemId && r.sourceNo?.[it.sourceItemId] && <span className="text-xs text-muted">from {it.mockupCode} · A{r.sourceNo[it.sourceItemId]}</span>}
                  {!it.sourceItemId && it.notes && <span className="text-xs text-muted">{it.notes}</span>}
                </span>
                <span className="text-right"><b className="font-display text-2xl leading-none tabular-nums">{totalPieces(it.sizes)}</b><span className="block text-[11px] text-muted">pieces</span></span>
              </div>
              <span className="text-sm text-muted">{facts.join(" · ")}</span>
              {notes?.trim() && it.id === r.items[0]?.id && (
                <span className="flex items-start gap-1.5 text-sm text-bad">
                  <FaBullhorn aria-hidden className="mt-0.5 size-4 shrink-0" />
                  <span className="whitespace-pre-wrap"><b>Note:</b> {notes.trim()}</span>
                </span>
              )}
              {sheet && (
                <div className="flex flex-col gap-1.5">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs">
                    <b>Sizes</b>
                    <span className="text-muted">{sheet.mode === "sheet" ? sheet.fileName ?? "Filled online" : "Sizes only"}</span>
                    {/* One link (owner 2026-11-10): the customer's own Excel; the J&S sheet only when they filled the form (no file). */}
                    {((!noFiles && sheet.originalUrl) || download) && (
                      <a href={(!noFiles && sheet.originalUrl) || download} download={(!noFiles && sheet.originalUrl) ? sheet.original?.name : undefined}
                        className="font-semibold text-accent hover:underline">⬇ Download Excel</a>
                    )}
                  </span>
                  {rows && (
                    <button type="button" aria-expanded={previews.has(it.id)} onClick={() => togglePreview(it.id)}
                      className="w-fit cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-accent hover:underline">
                      {previews.has(it.id) ? "▾ Hide preview" : "▸ Preview"}
                    </button>
                  )}
                </div>
              )}
            </div>
            {/* Full width under the picture and details (owner 2026-11-06: it was squeezed in the right column). */}
            {rows && previews.has(it.id) && (
              <div className="col-span-full min-w-0 border-t border-line p-4 max-sm:p-3">
                {(() => {
                  const shown = rows.given ?? collapseRows({ headers: rows.headers, rows: rows.rows });
                  // The Shortfall column only when a row is out in a shortfall (owner 2026-11-11: an empty column confused).
                  const marks = sfRows ? sheetMarks(shown.rows, sfRows[it.id] ?? []) : undefined;
                  return <><SheetPreview sheet={shown} marks={marks?.some(Boolean) ? marks : undefined} /><Colors sheet={rows.given} /></>;
                })()}
              </div>
            )}
          </section>
        );
      })}
      {/* The test print in its own section under the article card, full width (owner 2026-11-13). */}
      {testPrint && <TestPrintWork r={r} />}
    </div>
  );
}

/** Order sheets: file name, pieces, size chips and a collapsed row preview (prototype "Order sheet"). */
export function OrderSheets({ r }: { r: RequestDetail }) {
  if (!r.sheets.length) return null;
  return (
    <div className="flex flex-col gap-2.5">
      {r.sheets.map((s) => (
        <div key={s.id} className="flex flex-col gap-1.5">
          <span className="text-xs text-muted">
            {s.mode === "sheet" ? s.fileName : "Sizes only"} · {totalPieces(s.sizes)} pieces · for {pickName(s.mockupCode)}
            {s.originalUrl && <> · <a href={s.originalUrl} download={s.original?.name} className="font-semibold text-accent hover:underline">⬇ Original file</a></>}
            {r.sheets.filter((x) => x.mockupCode === s.mockupCode).length > 1 ? ` · Sheet ${s.sheetNo}` : ""}
          </span>
          <SizeChips sizes={s.sizes} />
          {s.mode === "sheet" && s.rows.length > 0 && (
            <details>
              <summary className="cursor-pointer text-[13px] font-semibold text-accent">Preview</summary>
              <div className="mt-2"><SheetPreview sheet={s.given ?? collapseRows({ headers: s.headers, rows: s.rows })} /><Colors sheet={s.given} /></div>
            </details>
          )}
        </div>
      ))}
    </div>
  );
}

export const orderQty = (r: RequestDetail) => r.items.reduce((a, it) => a + totalPieces(it.sizes), 0);
