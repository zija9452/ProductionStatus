"use client";

import { useState } from "react";
import { Note } from "@/components/ui/Field";
import type { CatalogProduct } from "@/lib/requests/products";

/** The mockup wizard's article picker (Category chips, then article tiles), shared with Admin's sample approval (spec 020). */

/** Articles in no category are shown under this chip. */
const OTHER = "other";

/** Whether an article shows under a category chip. */
function shownIn(catalog: CatalogProduct[], articleId: string, chip: string) {
  const p = catalog.find((x) => x.id === articleId);
  return !!p && (chip === OTHER ? !p.groups.length : p.groups.some((g) => g.id === chip));
}

/**
 * Categories first (owner 2026-10-29), then the articles of the chosen one; a tile shows ✓ and a count once added.
 * Without any categories, all articles show. In the "+ Add another article" pop-up (`another`) nothing looks picked
 * (owner 2026-11-07: it was confusing): every tile is plain with "+", nothing shows what is already added.
 */
export function ProductPicker({ catalog, items, onAdd, another = false, empty = "No articles yet. Our team will add them soon." }: {
  catalog: CatalogProduct[];
  /** What is picked already (its product id), for the ✓ counts. */
  items: { categoryId: string }[]; onAdd: (p: CatalogProduct) => void; another?: boolean;
  /** Shown when the catalog is empty. */
  empty?: string;
}) {
  const groups = [...new Map(catalog.flatMap((p) => p.groups).map((g) => [g.id, g] as const)).values()].sort((a, b) => a.rank - b.rank);
  const chips = [...groups.map((g) => ({ key: g.id, label: g.name })),
    ...(groups.length && catalog.some((p) => !p.groups.length) ? [{ key: OTHER, label: "Other" }] : [])];
  // Nothing chosen at first (owner 2026-11-07): the products show once a category is tapped.
  const [group, setGroup] = useState("");
  if (!catalog.length) return <Note>{empty}</Note>;
  const shown = chips.length ? catalog.filter((p) => shownIn(catalog, p.id, group)) : catalog;
  return (
    <div className="flex flex-col gap-2.5">
      {chips.length > 0 && (
        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-bold uppercase tracking-[.08em] text-muted">Select category</span>
          <div className="flex flex-wrap gap-1.5">
            {chips.map((c) => {
              const on = c.key === group;
              const n = another ? 0 : items.filter((i) => shownIn(catalog, i.categoryId, c.key)).length;
              return (
                <button key={c.key} type="button" aria-pressed={on} onClick={() => setGroup(c.key)}
                  className={`keep-round inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold ${
                    on ? "border-ink bg-ink text-bg" : "border-line bg-surface text-ink hover:border-muted"}`}>
                  {c.label}{n > 0 && <span className={`font-mono text-xs ${on ? "text-brand2" : "text-ok"}`}>✓{n > 1 ? n : ""}</span>}
                </button>
              );
            })}
          </div>
        </div>
      )}
      {(!chips.length || group) && <div className="flex flex-col gap-1.5">
      <span className="text-xs font-bold uppercase tracking-[.08em] text-muted">Select article</span>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(140px,1fr))] gap-2.5">
        {shown.map((p) => {
          const n = another ? 0 : items.filter((i) => i.categoryId === p.id).length;
          return (
            <button key={p.id} type="button" aria-label={`Add ${p.label}`} onClick={() => onAdd(p)}
              className={`flex cursor-pointer flex-col overflow-hidden rounded-lg border text-left text-sm font-semibold ${
                n ? "border-ok bg-ok-soft text-ok ring-1 ring-ok" : "border-line bg-surface text-ink hover:border-brand"}`}>
              {/* No cover picture for the customer (owner 2026-11-07): just the name, styles count and "+". */}
              <span className="flex flex-1 items-center justify-between gap-2 px-2.5 py-2">
                {/* How many styles, under the product name (owner 2026-11-03). */}
                <span className="flex min-w-0 flex-col">
                  <span className="truncate">{p.name}</span>
                  {p.styles.length > 0 && (
                    <span className={`truncate text-[11px] font-normal ${n ? "text-ok" : "text-muted"}`} title={p.styles.join(", ")}>
                      {p.styles.length} {p.styles.length === 1 ? "style" : "styles"}
                    </span>
                  )}
                </span>
                <span aria-hidden className={`grid size-6 flex-none place-items-center rounded-full text-sm ${n ? "bg-ok text-surface" : "bg-sunken"}`}>
                  {n ? (n > 1 ? `×${n}` : "✓") : "+"}
                </span>
              </span>
            </button>
          );
        })}
      </div>
      </div>}
    </div>
  );
}
