"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { ArtworkView } from "@/app/(staff)/app/artwork-actions";
import { Colors, SheetPreview } from "@/components/requests/OrderWizard";
import { ArtworkEditor, ArtworkPage, ArtworkSheet } from "./Artwork";
import { collapseRows, totalPieces } from "@/lib/domain/sheet";
import type { RequestDetail } from "@/lib/requests/queries";
import type { ItemDoc } from "@/lib/requests/products";
import { SizeChartTable } from "@/components/ui/SizeChartTable";

type Part = "art" | "sheet";

/**
 * An order's job sheet for production (owner 2026-11-13: the Checker prints it). Two prints, each with its own button,
 * because the size sheet goes on the back of the same paper: the generated artwork on the top half with the approved
 * mockup under it (owner 2026-11-16), and the size sheet. A4; "Save as PDF" in the print dialog keeps a copy.
 */
export function JobSheet({ r, art, charts = {} }: { r: RequestDetail; art: ArtworkView | null; charts?: Record<string, ItemDoc[]> }) {
  const router = useRouter();
  const [only, setOnly] = useState<Part | null>(null);
  const [editing, setEditing] = useState(false);
  // The print dialog opens once the other part is hidden; afterwards both show again.
  useEffect(() => {
    if (!only) return;
    const done = () => setOnly(null);
    window.addEventListener("afterprint", done);
    const t = setTimeout(() => window.print(), 50);
    return () => { clearTimeout(t); window.removeEventListener("afterprint", done); };
  }, [only]);

  const it = r.items[0];
  const mockup = it?.sourceItemId ? r.sourcePics[it.sourceItemId]?.[0] : undefined;
  const pieces = r.items.reduce((n, i) => n + totalPieces((i.sizes as Record<string, number> | null) ?? {}), 0);
  const hide = (p: Part) => (only && only !== p ? "print:hidden" : "");
  const btn = "cursor-pointer border border-brand bg-brand px-4 py-2 text-sm font-semibold text-brand-ink";

  return (
    // On screen side by side with smaller pictures (owner 2026-11-13); printed, one after the other, full size.
    <div className="mx-auto flex max-w-[210mm] flex-col gap-3 bg-white p-4 text-black lg:max-w-none lg:flex-row lg:items-start print:block print:max-w-none print:p-0">
      <style>{"@page { size: A4; margin: 8mm } @media print { body { background: #fff } }"}</style>

      {editing && <ArtworkEditor code={r.code} onClose={() => setEditing(false)} onSaved={() => router.refresh()} />}
      {/* Front: the artwork on the top half, the approved mockup on the bottom half (owner 2026-11-16). */}
      <section className={`flex min-w-0 flex-col gap-3 border border-line p-6 lg:flex-1 print:grid print:h-[280mm] print:grid-rows-2 print:gap-2 print:border-0 print:p-0 ${hide("art")}`}>
        {/* Each part's own button, next to it (owner 2026-11-13). */}
        <div className="flex items-center justify-between gap-2 print:hidden">
          <span className="font-mono text-sm font-semibold">{r.code} · Artwork &amp; mockup</span>
          <span className="flex gap-2">
            {art?.canEdit && <button type="button" onClick={() => setEditing(true)} className="cursor-pointer border border-line bg-surface px-4 py-2 text-sm font-semibold">
              {art.saved ? "✎ Edit artwork" : "Generate artwork"}</button>}
            <button type="button" onClick={() => setOnly("art")} className={btn}>🖨 Print artwork &amp; mockup</button>
          </span>
        </div>
        {/* The top half of the page (owner 2026-11-16): on screen the same shape, printed exactly half. */}
        {/* Each half in one border (owner 2026-11-16), so the artwork and the mockup read as two parts. */}
        {/* Laid out at its printed size and scaled on screen (owner 2026-11-17), so print looks the same. */}
        <ArtworkPage>{art ? <ArtworkSheet a={art} /> : <span className="py-10 text-sm text-muted">No artwork</span>}</ArtworkPage>
        <div className="grid place-items-center border border-black p-3 print:h-full print:min-h-0">
          {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
          {mockup?.url ? <img src={mockup.url} alt="Approved mockup" className="block max-h-[70mm] w-full object-contain print:max-h-[136mm]" />
            : <span className="py-10 text-sm text-muted">No approved mockup picture</span>}
        </div>
      </section>

      {/* A line between the two on screen (owner 2026-11-13). */}
      <div aria-hidden className="hidden w-px self-stretch bg-line lg:block print:hidden" />
      {/* Back: the size sheet, every row (the customer's Excel, read into a table). */}
      <section className={`flex min-w-0 flex-col gap-3 border border-line p-6 lg:flex-1 print:border-0 print:p-0 ${only ? "" : "break-before-page"} ${hide("sheet")}`}>
        <div className="flex justify-end print:hidden">
          <button type="button" onClick={() => setOnly("sheet")} className={btn}>🖨 Print size sheet</button>
        </div>
        {/* The page's title bar (owner 2026-11-16): the logo, the order # big with the team name, the total quantity in
            its own box. Lines only, no filled colour (many printers leave backgrounds out). */}
        <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-stretch border-2 border-black">
          <div className="grid place-items-center border-r-2 border-black px-3 py-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- a static logo, also printed */}
            <img src="/jns_logo.svg" alt="J&S" className="block h-20 w-auto" />
          </div>
          <div className="flex min-w-0 flex-col items-center justify-center gap-0.5 px-4 py-2 text-center">
            <b className="font-mono text-[26px] leading-none tracking-[.06em]">{r.code}</b>
            <span className="text-base leading-snug font-semibold break-words">{r.title}</span>
          </div>
          <div className="flex flex-col items-center justify-center border-l-2 border-black px-5 py-2">
            <span className="text-[10px] font-bold tracking-[.14em] uppercase">Total qty</span>
            <b className="font-mono text-[30px] leading-none">{pieces}</b>
          </div>
        </div>
        {r.items.map((i) => {
          const sheet = r.sheets.find((x) => x.mockupCode === i.mockupCode && x.sheetNo === i.sheetNo);
          const rows = sheet?.mode === "sheet" && sheet.rows.length ? sheet : null;
          const shown = rows ? rows.given ?? collapseRows({ headers: rows.headers, rows: rows.rows }) : null;
          return (
            <div key={i.id} className="flex flex-col gap-2 text-sm">
              {/* Several articles: each one's name and its own total (the heading has the order's). */}
              {r.items.length > 1 && <b>{i.categoryName} · Qty {totalPieces((i.sizes as Record<string, number> | null) ?? {})}</b>}
              {/* The style's size chart first, then the order sheet under it (owner 2026-11-16): the table, or its picture. */}
              {(charts[i.id] ?? []).map((c, k) => (
                // One bordered section for the size chart (owner 2026-11-16).
                <div key={k} className="mb-2 flex flex-col gap-2 border-2 border-black p-3 [&_table]:border-collapse [&_td]:!border [&_td]:!border-black/60 [&_th]:!border [&_th]:!border-black/60">
                  <b className="text-sm uppercase tracking-[.06em]">Size chart · {c.name}</b>
                  {c.chart ? <SizeChartTable chart={c.chart} />
                    // eslint-disable-next-line @next/next/no-img-element -- signed storage URLs
                    : c.url && c.mime?.startsWith("image/") ? <img src={c.url} alt={c.name} className="block max-h-[110mm] w-full object-contain" />
                    : <span className="text-muted">No size chart picture</span>}
                </div>
              ))}
              {/* Grid lines on every cell, like Excel (owner 2026-11-13). */}
              {shown ? (
                <div className="[&_table]:border-collapse [&_td]:!border [&_td]:!border-black/60 [&_th]:!border [&_th]:!border-black/60 [&_td]:!px-2 [&_td]:!py-1 [&_td]:!text-center [&_th]:!text-center [&_table]:mx-auto">
                  <SheetPreview sheet={shown} max={shown.rows.length} /><Colors sheet={rows!.given} />
                </div>
              ) : <span className="text-muted">Sizes only, no sheet.</span>}
            </div>
          );
        })}
      </section>
    </div>
  );
}
