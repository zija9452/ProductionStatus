"use client";

import { useState } from "react";
import type { SizeChart } from "@/lib/domain/products";
import { DocPreview } from "./DocPreview";
import { SizeChartTable } from "./SizeChartTable";

export type ShownChart = { name: string; chart: SizeChart | null; url: string | null; mime: string | null };

/**
 * A product's size charts: each as its table and/or its picture or file. More than one: one at a time with ‹ › and
 * "1 / 3", like the mockup pictures (owner 2026-11-07).
 */
export function SizeCharts({ charts, empty = "No size chart yet for this style. Our team will confirm sizes with you." }: {
  charts: ShownChart[]; empty?: string;
}) {
  const [i, setI] = useState(0);
  if (!charts.length) return <p className="m-0 text-xs text-muted">{empty}</p>;
  const at = Math.min(i, charts.length - 1);
  const c = charts[at];
  const many = charts.length > 1;
  const go = (step: number) => setI((at + step + charts.length) % charts.length);
  // On the box's side edges, half in and half out, so they never cover the chart (same as the mockup arrows).
  const arrow = "absolute top-1/2 z-10 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink/55 text-base leading-none text-white hover:bg-ink/80";
  return (
    <div className="flex flex-col gap-1.5">
      {many && !c.chart && <span className="text-xs text-muted">{c.name}</span>}
      <div className="relative flex flex-col gap-1.5">
        {c.chart && <SizeChartTable chart={c.chart} caption={c.name} />}
        {c.url && <DocPreview key={c.url} url={c.url} mime={c.mime} name={c.name} alt={c.name} className="h-56 sm:h-64" />}
        {many && (
          <>
            <button type="button" aria-label="Previous size chart" onClick={() => go(-1)} className={`${arrow} left-0 -translate-x-1/2`}>‹</button>
            <button type="button" aria-label="Next size chart" onClick={() => go(1)} className={`${arrow} right-0 translate-x-1/2`}>›</button>
          </>
        )}
      </div>
      {many && <span className="self-end rounded-full bg-ink/60 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums">{at + 1} / {charts.length}</span>}
    </div>
  );
}
