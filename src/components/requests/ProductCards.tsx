"use client";

import { useState } from "react";
import { DocPreview } from "@/components/ui/DocPreview";
import { Pill } from "@/components/ui/Pill";
import { LabelledPattern, PartBadge, SIDE_TONE, SideBadge } from "@/components/ui/SidePattern";
import { SizeCharts } from "@/components/ui/SizeCharts";
import { PART_FIELD, PART_SIDES, SIDE_LABEL } from "@/lib/domain/products";
import { stageChip } from "@/lib/domain/article-flow";
import { ArticleSteps } from "./ArticleSteps";
import { dayLabel, itemTitle } from "@/lib/domain/request";
import type { ItemDocs } from "@/lib/requests/products";
import type { RequestDetail } from "@/lib/requests/queries";
import { FileTile } from "./parts";

type Item = RequestDetail["items"][number];
type File = RequestDetail["files"][number];

const H = ({ children }: { children: React.ReactNode }) => (
  <h4 className="m-0 font-mono text-[11px] font-semibold uppercase tracking-[.08em] text-muted">{children}</h4>
);

const Files = ({ files }: { files: File[] }) => (
  <div className="flex flex-wrap gap-2">
    {files.map((f) => <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} href={f.url} />)}
  </div>
);

/**
 * The products of a mockup request as the customer filled them in (spec 011, PDF Step 1): style, design,
 * descriptions with their files, the mockup pattern and the size chart it was sent with.
 * Owner 2026-11-03: with several articles each is a bar that opens and closes (the first open), and a number bar
 * on top (stays in view while scrolling) jumps to an article and opens it; "Open all" / "Close all".
 */
export function ProductCards({ items, files, docs, actions, headAction, showStage = false, mine, work, names, detailsLabel = "Customer details & references", startOpen, customerStage = false, started = true, addedOn, submittedOn }: {
  items: Item[]; files: File[]; docs: ItemDocs;
  /** A row under the article's name, e.g. the Incharge's "Assign to…" (owner 2026-10-28). */
  actions?: (it: Item) => React.ReactNode;
  /**
   * A button on the article's bar, in place of its stage chip (owner 2026-12-12: "Assign To…" up where "Not assigned
   * yet" was; the status line goes under it, in `actions`).
   */
  headAction?: (it: Item) => React.ReactNode;
  /** Staff: each bar shows where the article is (With designer, Admin review…). */
  showStage?: boolean;
  /**
   * A designer's own articles (owner 2026-11-03): only these start open, and they are marked "Yours". Left out: the
   * first article starts open.
   */
  mine?: string[];
  /**
   * Staff panel (owner 2026-11-03): the designer's pictures of the article (null before the first ones). When there
   * are some they show first, and what the customer sent goes under "Customer details & references".
   */
  work?: (it: Item) => React.ReactNode | null;
  /** Staff names by id, for "✏ With Shahmeer" on the stage chip. */
  names?: Record<string, string>;
  /** The link the customer's own details go under: staff "Customer details…", the customer "Your details…". */
  detailsLabel?: string;
  /** Articles that start open, without the "Yours" mark (the customer's page: the ones waiting for their answer). */
  startOpen?: string[];
  /** The customer's page: each article's own status on its bar (waiting for you / approved / in design). */
  customerStage?: boolean;
  /** The customer's page: J&S has handed the request on (before that every article is only "Submitted"). */
  started?: boolean;
  /** Articles added after the request was submitted, with the day ("Added 15 Nov 2026", owner 2026-11-13). */
  addedOn?: Record<string, string | Date>;
  /** The customer's page: the request's day, on every article not added later. */
  submittedOn?: string | Date;
}) {
  const many = items.length > 1;
  const [open, setOpen] = useState<Set<string>>(() => new Set(mine?.length ? mine : startOpen?.length ? startOpen : items.slice(0, 1).map((i) => i.id)));
  const isMine = (id: string) => !!mine?.includes(id);
  const isOpen = (id: string) => !many || open.has(id);
  const toggle = (id: string) => setOpen((o) => { const n = new Set(o); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const jump = (id: string) => {
    setOpen((o) => new Set(o).add(id));
    requestAnimationFrame(() => document.getElementById(`article-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };
  const allOpen = items.every((i) => open.has(i.id));
  return (
    <div className="flex flex-col gap-3">
      {many && (
        <nav aria-label="Articles" className="sticky top-[var(--sticky-top,0px)] z-10 mx-[calc(var(--sticky-x,0.25rem)*-1)] flex flex-wrap items-center gap-1.5 border-b border-line bg-surface px-[var(--sticky-x,0.25rem)] py-2">
          {items.map((it, i) => (
            <button key={it.id} type="button" onClick={() => jump(it.id)} title={itemTitle(items, it.id)}
              aria-label={`Article ${i + 1}${isMine(it.id) ? ", yours" : ""}`}
              // The designer's own articles: a green ring (no extra mark, so the chip keeps its size).
              className={`grid h-7 min-w-7 cursor-pointer place-items-center rounded-md border px-2 font-mono text-xs font-bold ${
                open.has(it.id) ? "border-brand bg-brand text-brand-ink" : "border-line bg-surface text-ink hover:border-ink/40"}${
                isMine(it.id) ? " ring-2 ring-ok ring-offset-1 ring-offset-surface" : ""}`}>{i + 1}</button>
          ))}
          <button type="button" onClick={() => setOpen(allOpen ? new Set() : new Set(items.map((i) => i.id)))}
            className="ml-auto cursor-pointer rounded-md px-2 py-1 text-xs font-semibold text-accent hover:bg-sunken">{allOpen ? "Close all" : "Open all"}</button>
        </nav>
      )}
      {items.map((it, idx) => {
        const own = files.filter((f) => f.scope === "item" && f.itemId === it.id);
        const d = docs[it.id];
        const texts = [it.notes, ...PART_SIDES.map((s) => it[PART_FIELD[s]]), ...it.parts.map((x) => x.desc)].filter((v) => v.trim());
        return (
          <section key={it.id} id={`article-${it.id}`} aria-label={itemTitle(items, it.id)}
            className="flex scroll-mt-12 flex-col gap-3 rounded-lg border border-line bg-surface p-3.5 max-sm:gap-2 max-sm:p-2">
            {(() => {
              const button = headAction?.(it) ?? null;
              const chip = customerStage || button ? null : showStage ? stageChip(it.stage ?? null, it.designerId ?? null, it.designerId ? names?.[it.designerId] : null, "reviewDept" in it ? (it.reviewDept as string | null) : null) : null;
              const head = (
                <>
                  {many && <span aria-hidden className={`text-xs text-muted transition-transform ${isOpen(it.id) ? "rotate-90" : ""}`}>▶</span>}
                  {many && <span className="grid h-6 min-w-6 flex-none place-items-center rounded-md bg-sunken px-1.5 font-mono text-[11px] font-bold">{idx + 1}</span>}
                  <b className="min-w-0 flex-1 truncate font-display text-lg uppercase tracking-[.02em]">{itemTitle(items, it.id)}</b>
                  <span className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    {/* Every article a date (owner 2026-11-13): the request's day, or the day it was added later. */}
                    {submittedOn && <span>{addedOn?.[it.id] ? `Added ${dayLabel(addedOn[it.id])}` : `Submitted ${dayLabel(submittedOn)}`}</span>}
                    {it.neckStyle && <span className="rounded-full bg-sunken px-2.5 py-1 font-semibold text-ink">{it.neckStyle}</span>}
                    {isMine(it.id) && <Pill tone="ok">👤 Yours</Pill>}
                    {chip && <Pill tone={chip.tone}>{chip.label}</Pill>}
                  </span>
                </>
              );
              return <>
                {/* The bar's button sits beside the open/close button, never inside it. */}
                <div className="flex flex-wrap items-center gap-2">
                  {many
                    ? <button type="button" aria-expanded={isOpen(it.id)} onClick={() => toggle(it.id)}
                        className="-m-1 flex min-w-0 flex-1 cursor-pointer flex-wrap items-center gap-2 rounded-md p-1 text-left hover:bg-sunken/60">{head}</button>
                    : <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">{head}</div>}
                  {button}
                </div>
                {/* The customer's page (owner 2026-11-03): the article's own steps under its name, open or closed. */}
                {/* An article added later (owner 2026-11-06) is only "Submitted" until Admin hands it on, though the MR has started:
                    still with Admin, no designer and no pictures yet. */}
                {customerStage && <ArticleSteps stage={it.stage ?? null}
                  started={started && !(it.stage === "admin" && !it.designerId && !files.some((f) => f.scope === "mockup_rev" && f.itemId === it.id))}
                  changesSent={it.stage === "admin" && it.stageNoteBy === "customer"} />}
              </>;
            })()}
            {isOpen(it.id) && (() => {
            const w = work?.(it) ?? null;
            const theirs = <>
            {d?.pattern?.url && (
              <div className="flex flex-col gap-1.5">
                <H>Mockup pattern</H>
                {d.pattern.mime?.startsWith("image/")
                  ? <LabelledPattern url={d.pattern.url} alt={`${it.categoryName} mockup pattern`} />
                  : <DocPreview url={d.pattern.url} mime={d.pattern.mime} name={d.pattern.name} alt={`${it.categoryName} mockup pattern`} />}
              </div>
            )}
            {(it.notes.trim() || own.some((f) => (f.side ?? "ideal") === "ideal")) && (
              <div className="flex flex-col gap-1.5 rounded-lg bg-sunken p-3 max-sm:p-2">
                <H>Overall look</H>
                {it.notes.trim() && <p className="m-0 text-sm whitespace-pre-wrap">{it.notes}</p>}
                {(() => {
                  const ideal = own.filter((f) => (f.side ?? "ideal") === "ideal");
                  return ideal.length > 0 && <><span className="text-xs text-muted">{SIDE_LABEL.ideal} · {ideal.length}</span><Files files={ideal} /></>;
                })()}
              </div>
            )}
            {PART_SIDES.map((side) => {
              const text = it[PART_FIELD[side]];
              const list = own.filter((f) => f.side === side && !f.part);
              if (!text.trim() && !list.length) return null;
              return (
                <div key={side} className={`flex flex-col gap-1.5 rounded-lg border-2 bg-surface p-3 max-sm:p-2 ${SIDE_TONE[side].border}`}>
                  <div className="flex items-center justify-between gap-2"><SideBadge side={side} />{list.length > 0 && <span className="text-xs text-muted">{SIDE_LABEL[side]} · {list.length}</span>}</div>
                  {text.trim() && <p className="m-0 text-sm whitespace-pre-wrap">{text}</p>}
                  {list.length > 0 && <Files files={list} />}
                </div>
              );
            })}
            {/* Admin-defined parts (owner 2026-10-29). */}
            {it.parts.map((x) => {
              const list = own.filter((f) => f.part === x.name);
              return (
                <div key={x.name} className="flex flex-col gap-1.5 rounded-lg border-2 border-ink bg-surface p-3 max-sm:p-2">
                  <div className="flex items-center justify-between gap-2"><PartBadge name={x.name} />{list.length > 0 && <span className="text-xs text-muted">{x.name} · {list.length}</span>}</div>
                  {x.desc.trim() && <p className="m-0 text-sm whitespace-pre-wrap">{x.desc}</p>}
                  {list.length > 0 && <Files files={list} />}
                </div>
              );
            })}
            {!texts.length && !own.length && !it.sameAs && <span className="text-xs text-muted">No description or files for this article.</span>}
            {!!d?.sizeCharts.length && (
              <details>
                <summary className="cursor-pointer text-[13px] font-semibold text-accent">
                  Size chart{d.sizeCharts.length > 1 ? `s · ${d.sizeCharts.length}` : ` · ${d.sizeCharts[0].name}`}
                </summary>
                <div className="mt-2"><SizeCharts charts={d.sizeCharts} /></div>
              </details>
            )}
            </>;
            return <>
              {it.sameAs && <span className="text-xs text-muted">Same design as {itemTitle(items, it.sameAs)}</span>}
              {actions?.(it)}
              {w}
              {w ? (
                <details className="group rounded-md border border-line">
                  <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-2 text-sm font-semibold text-accent [&::-webkit-details-marker]:hidden">
                    <span aria-hidden className="text-xs transition-transform group-open:rotate-90">▶</span> {detailsLabel}
                  </summary>
                  <div className="flex flex-col gap-3 border-t border-line p-3 max-sm:p-2">{theirs}</div>
                </details>
              ) : theirs}
            </>;
            })()}
          </section>
        );
      })}
    </div>
  );
}
