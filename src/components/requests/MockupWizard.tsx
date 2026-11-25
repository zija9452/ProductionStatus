"use client";

import Link from "next/link";
import { SendingOverlay } from "./SendingOverlay";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { addMockupArticles, createRequestUpload, submitMockupRequest } from "@/app/(portal)/portal/[tab]/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Note, Select, Textarea } from "@/components/ui/Field";
import { DocPreview } from "@/components/ui/DocPreview";
import { ImageLink } from "@/components/ui/ImageViewer";
import { PartBadge } from "@/components/ui/SidePattern";
import { SizeCharts } from "@/components/ui/SizeCharts";
import { SIDE_LABEL, type FileSide } from "@/lib/domain/products";
import {
  cardError, itemTitle, MAX_FILE_BYTES, MOCKUP_STEPS, MSG, newItem, removeItem, validateMockupStep, type DraftItem, type MockupDraft,
} from "@/lib/domain/request";
import type { CatalogDoc, CatalogProduct } from "@/lib/requests/products";
import { AddFileTile, CatCard, FileTile, LockNote, Panel, Stepper } from "./parts";
import { uploadToTarget } from "./uploads";
import { friendlyError } from "@/lib/domain/errors";

/** Where a file belongs: one side or Admin-defined part of one product card. */
type Owner = { itemId: string; side: FileSide; part?: string };
type Pending = { tmp: string; owner: Owner; name: string; mime: string; progress: number; error?: string; file: File };

/** v3: Admin-defined parts (owner 2026-10-29); drafts saved by older wizards are not loaded. */
const storageKey = (customerId: string) => `jns-mockup-draft:v3:${customerId}`;
/** "+ Add article" keeps its own draft per MR, so a new MR's draft is not touched (owner 2026-11-06). */
const addKey = (customerId: string, code: string) => `jns-mockup-add:v1:${customerId}:${code}`;
/** Adding articles to a submitted MR: its code and team name (fixed). */
export type AddTo = { code: string; title: string; existing: number };
const newDraft = (): MockupDraft => ({ id: crypto.randomUUID(), title: "", notes: "", items: [] });

type Saved = { draft: MockupDraft; step: number };

const isDraft = (d: unknown): d is MockupDraft => {
  const x = d as MockupDraft | null;
  return !!x?.id && Array.isArray(x.items) && x.items.every((i) => typeof i.frontDesc === "string" && Array.isArray(i.files));
};

/** The saved draft and the step the customer was on (this device only). */
function loadSaved(key: string, title = ""): Saved {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const saved = JSON.parse(raw) as Saved;
      if (isDraft(saved.draft)) {
        // Drafts saved before card names existed get an empty name.
        const draft = {
          ...saved.draft,
          items: saved.draft.items.map((i) => ({ ...i, itemName: i.itemName ?? "", parts: i.parts ?? [], open: i.open ?? [] })),
        };
        return { draft, step: Math.min(Math.max(saved.step ?? 0, 0), 1) };
      }
    }
  } catch { /* private mode or bad data: start fresh */ }
  return { draft: { ...newDraft(), title }, step: 0 };
}

const SIDE_HINT: Record<FileSide, string> = {
  ideal: "A picture of a kit you like, or your design",
  front: "Front logo, crest, sponsor",
  back: "Back logo, sponsor, name/number font",
  right: "Logo, flag or number on the right sleeve",
  left: "Logo, flag or number on the left sleeve",
  other: "Collar, cuffs, inside print, anything else",
};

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
function ProductPicker({ catalog, items, onAdd, another = false }: {
  catalog: CatalogProduct[]; items: DraftItem[]; onAdd: (p: CatalogProduct) => void; another?: boolean;
}) {
  const groups = [...new Map(catalog.flatMap((p) => p.groups).map((g) => [g.id, g] as const)).values()].sort((a, b) => a.rank - b.rank);
  const chips = [...groups.map((g) => ({ key: g.id, label: g.name })),
    ...(groups.length && catalog.some((p) => !p.groups.length) ? [{ key: OTHER, label: "Other" }] : [])];
  // Nothing chosen at first (owner 2026-11-07): the products show once a category is tapped.
  const [group, setGroup] = useState("");
  if (!catalog.length) return <Note>No articles yet. Our team will add them soon.</Note>;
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

/** The mockup picture of a style (never another style's). */
function patternFor(p: CatalogProduct, style: string): CatalogDoc | null {
  return p.mockupPatterns[style] ?? null;
}

const THUMB_STEP = 72; // one small picture (64px) + the gap (8px)

/**
 * Small pictures beside the big one (owner 2026-11-03, shop style): from tablet width up a column of 4 with ▲ / ▼ at
 * its ends to see the rest (mouse wheel / finger scroll also work); on phones a wrapping row under the big picture.
 * The picked one is kept in view when ‹ › change it.
 */
function ThumbColumn({ pics, at, onPick }: { pics: CatalogDoc[]; at: number; onPick: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ up: false, down: pics.length > 4 });
  const measure = () => {
    const el = box.current;
    if (!el) return;
    setEdge({ up: el.scrollTop > 2, down: el.scrollTop + el.clientHeight < el.scrollHeight - 2 });
  };
  useEffect(() => {
    const el = box.current;
    if (!el || el.scrollHeight <= el.clientHeight) return;
    const top = at * THUMB_STEP;
    if (top < el.scrollTop) el.scrollTo({ top, behavior: "smooth" });
    else if (top + 64 > el.scrollTop + el.clientHeight) el.scrollTo({ top: top + 64 - el.clientHeight, behavior: "smooth" });
  }, [at]);
  const move = (dir: number) => box.current?.scrollBy({ top: dir * THUMB_STEP, behavior: "smooth" });
  // A soft fade over the cut-off picture with a flat grey bar with a chevron across the column end (owner 2026-11-03).
  const fade = "pointer-events-none absolute left-0 z-10 hidden h-10 w-16 from-surface to-transparent sm:block";
  const btn = "absolute left-0 z-20 hidden h-5 w-16 cursor-pointer place-items-center bg-ink/55 text-white transition hover:bg-ink/80 sm:grid";
  const chevron = (d: string) => (
    <svg aria-hidden viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
  );
  return (
    <div className="relative sm:order-1 sm:h-72 sm:w-16 sm:flex-none">
      <div ref={box} onScroll={measure}
        className="flex flex-wrap gap-2 [scrollbar-width:none] sm:h-full sm:flex-col sm:flex-nowrap sm:overflow-y-auto [&::-webkit-scrollbar]:hidden">
        {pics.map((x, i) => (
          <button key={x.id} type="button" aria-label={`Show picture ${i + 1}`} aria-pressed={i === at} onClick={() => onPick(x.id)}
            className={`size-16 flex-none cursor-pointer overflow-hidden rounded-md border-2 bg-white p-0 ${i === at ? "border-brand" : "border-line hover:border-ink/40"}`}>
            {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URL */}
            <img src={x.url!} alt="" className="block size-full object-contain" />
          </button>
        ))}
      </div>
      {edge.up && (
        <>
          <span aria-hidden className={`${fade} top-0 bg-gradient-to-b`} />
          <button type="button" aria-label="Earlier pictures" title="Earlier pictures" onClick={() => move(-1)} className={`${btn} top-0 rounded-t-md`}>
            {chevron("M6 15l6-6 6 6")}
          </button>
        </>
      )}
      {edge.down && (
        <>
          <span aria-hidden className={`${fade} bottom-0 bg-gradient-to-t`} />
          <button type="button" aria-label="More pictures" title="More pictures" onClick={() => move(1)} className={`${btn} bottom-0 rounded-b-md`}>
            {chevron("M6 9l6 6 6-6")}
          </button>
        </>
      )}
    </div>
  );
}

/** Left side of a product card (PDF Step 1): the blank front/back of the chosen style, then its size charts. */
const isImage = (x: CatalogDoc) => !!x.mime?.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(x.name);

function ProductSide({ product, neck }: { product: CatalogProduct | undefined; neck: string }) {
  const mp = product ? patternFor(product, neck) : null;
  const charts = product?.sizeCharts[neck] ?? [];
  const extras = product?.mockupExtras[neck] ?? [];
  // Gallery (owner 2026-11-03): tabs Mockup | Real piece (the second only when the style has photos), the picture big
  // in a fixed box with ‹ › and "2 / 4", small ones below to pick; tapping the big one zooms.
  const mockPics = [mp, ...extras].filter((x): x is CatalogDoc => !!x?.url && isImage(x));
  const realPics = (product?.piecePhotos?.[neck] ?? []).filter((x) => x.url);
  const [tab, setTab] = useState<"mockup" | "real">("mockup");
  const [shownId, setShownId] = useState("");
  const pics = tab === "real" && realPics.length ? realPics : mockPics;
  const at = Math.max(0, pics.findIndex((x) => x.id === shownId));
  const shown = pics[at];
  const go = (step: number) => setShownId(pics[(at + step + pics.length) % pics.length].id);
  const tabBtn = (key: "mockup" | "real", text: string) => (
    <button type="button" role="tab" aria-selected={tab === key} onClick={() => { setTab(key); setShownId(""); }}
      className={`cursor-pointer rounded-md px-3 py-1.5 text-xs font-bold uppercase tracking-[.06em] ${
        tab === key ? "bg-ink text-surface" : "text-muted hover:bg-sunken hover:text-ink"}`}>{text}</button>
  );
  // On the box's side edges, half in and half out, so they never cover the picture (owner 2026-11-03).
  const arrow = "absolute top-1/2 z-10 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink/55 text-base leading-none text-white hover:bg-ink/80";
  return (
    <div className="flex min-w-0 flex-col gap-6">
      {mp?.url && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            {realPics.length
              ? <div role="tablist" aria-label="Pictures" className="keep-round flex gap-1 rounded-lg border border-line bg-surface p-0.5">
                  {tabBtn("mockup", "Mockup")}{tabBtn("real", "Real piece")}
                </div>
              : <span className="font-display text-base font-bold uppercase tracking-[.06em] text-ink">Mockup</span>}
            {neck && <span className="truncate text-xs text-muted">{neck}</span>}
          </div>
          {/* Small pictures on the left of the big one from tablet width up, all shown (a second column when many);
              below it on phones (owner 2026-11-03). */}
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-6">
          {shown?.url
            // Fixed-height box (shop style): every picture fits inside it, so the page does not jump.
            ? <div className="relative min-w-0 flex-1 sm:order-2">
                <ImageLink key={shown.id} href={shown.url} name={shown.name} mime={shown.mime ?? "image/*"}
                  className="block h-64 w-full overflow-hidden rounded-lg border border-line bg-white sm:h-72">
                  {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URL */}
                  <img src={shown.url} alt={`${product!.label}${neck ? ` ${neck}` : ""} ${tab === "real" ? "real piece" : "mockup"} ${at + 1}`}
                    className="block size-full object-contain" />
                </ImageLink>
                {pics.length > 1 && (
                  <>
                    <button type="button" aria-label="Previous picture" onClick={() => go(-1)} className={`${arrow} left-0 -translate-x-1/2`}>‹</button>
                    <button type="button" aria-label="Next picture" onClick={() => go(1)} className={`${arrow} right-0 translate-x-1/2`}>›</button>
                    <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-ink/60 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums">
                      {at + 1} / {pics.length}
                    </span>
                  </>
                )}
              </div>
            : <div className="min-w-0 flex-1 sm:order-2"><DocPreview key={mp.id} url={mp.url} mime={mp.mime} name={mp.name} alt={`${product!.label} front and back`} /></div>}
          {pics.length > 1 && <ThumbColumn key={`${tab}-${neck}`} pics={pics} at={at} onPick={setShownId} />}
          </div>
          {/* Mockup files that are not pictures (PDF…) stay as file tiles. */}
          {extras.some((x) => x.url && !isImage(x)) && (
            <div className="flex flex-wrap gap-2">
              {extras.map((x) => x.url && !isImage(x) && <FileTile key={x.id} name={x.name} mime={x.mime ?? ""} url={x.url} href={x.url} />)}
            </div>
          )}
        </div>
      )}
      <div className="flex flex-col gap-2 border-t border-line pt-4">
        <span className="font-display text-base font-bold uppercase tracking-[.06em] text-ink">Size chart{charts.length > 1 ? "s" : ""}{neck ? ` · ${neck}` : ""}</span>
        <SizeCharts key={neck} charts={charts} />
      </div>
    </div>
  );
}

/**
 * Mockup wizard (spec 011): 1 Designs & categories (team name, product cards) · 2 Review. Each card has its own
 * "Overall look", so there is no separate request-wide notes box (owner 2026-10-24).
 */
export default function MockupWizard({ customerId, catalog, hasTerms, addTo }: { customerId: string; catalog: CatalogProduct[]; hasTerms: boolean; addTo?: AddTo }) {
  const router = useRouter();
  const key = addTo ? addKey(customerId, addTo.code) : storageKey(customerId);
  const [initial] = useState(() => loadSaved(key, addTo?.title));
  const [d, setD] = useState<MockupDraft>(initial.draft);
  const [step, setStep] = useState(initial.step);
  const [error, setError] = useState("");
  const [tc, setTc] = useState(false);
  const [pending, setPending] = useState<Pending[]>([]);
  const previews = useRef(new Map<string, string>());
  const [submitting, start] = useTransition();

  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify({ draft: d, step } satisfies Saved)); } catch { /* ignore */ }
  }, [key, d, step]);

  const products = new Map(catalog.map((p) => [p.id, p] as const));
  /** A card whose product has styles but none chosen yet. */
  const noStyle = (it: DraftItem) => { const st = products.get(it.categoryId)?.styles ?? []; return st.length > 0 && !st.includes(it.neckStyle); };
  /** The first card that is not ready: no style, or nothing to work from. */
  const firstBadCard = (x: MockupDraft) => {
    const it = x.items.find(noStyle);
    return it ? { id: it.id, message: `${itemTitle(x.items, it.id)}: choose a style.` } : cardError(x);
  };
  /** Team name and "add an article" first, then a card without a style, then the other rules. */
  const mockupError = (v: string) => (v === MSG.title || v === MSG.category ? v : firstBadCard(d)?.message || v);
  const update = (fn: (x: MockupDraft) => MockupDraft) => setD((x) => fn(x));
  /** The card just added: scrolled to and briefly highlighted, so "Jersey 2" is not missed below "Jersey 1" (owner 2026-10-27). */
  const [added, setAdded] = useState<string | null>(null);
  useEffect(() => {
    if (!added) return;
    document.getElementById(`card-${added}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    const t = setTimeout(() => setAdded(null), 1800);
    return () => clearTimeout(t);
  }, [added]);
  const setItem = (id: string, fn: (i: DraftItem) => DraftItem) => update((x) => ({ ...x, items: x.items.map((i) => (i.id === id ? fn(i) : i)) }));

  async function upload(owner: Owner, file: File, tmp = crypto.randomUUID()) {
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    const mime = file.type || "application/octet-stream";
    setPending((p) => [...p.filter((x) => x.tmp !== tmp), { tmp, owner, name: file.name, mime, progress: 0, file }]);
    const t = await createRequestUpload({ requestId: d.id, folder: "items", fileName: file.name, mime, size: file.size });
    try {
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data!, file, (progress) => setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, progress } : x))));
      const id = crypto.randomUUID();
      if (mime.startsWith("image/")) previews.current.set(id, URL.createObjectURL(file));
      setItem(owner.itemId, (i) => ({ ...i, files: [...i.files, {
        id, provider: t.data!.provider, key: t.data!.key, name: file.name, mime, size: file.size, side: owner.side, ...(owner.part ? { part: owner.part } : {}),
      }] }));
      setPending((p) => p.filter((x) => x.tmp !== tmp));
    } catch (e) {
      setPending((p) => p.map((x) => (x.tmp === tmp ? { ...x, error: friendlyError(e) } : x)));
    }
  }

  /** "+ Add another article" under the cards: the article tiles in a pop-up (owner 2026-10-28). */
  const [picking, setPicking] = useState(false);
  function addProduct(p: CatalogProduct) {
    // The customer chooses the style (owner 2026-11-07), unless there is only one.
    const item = { ...newItem(p.id, p.label), neckStyle: p.styles.length === 1 ? p.styles[0] : "" };
    update((x) => ({ ...x, items: [...x.items, item] }));
    setAdded(item.id);
  }

  /** The parts of the card's chosen style (owner 2026-10-29: parts belong to the style). */
  const partsOf = (p: CatalogProduct | undefined, it: DraftItem) => p?.parts[it.neckStyle] ?? [];
  /** The text of an Admin-defined part of a card. */
  const partDesc = (it: DraftItem, name: string) => it.parts.find((x) => x.name === name)?.desc ?? "";
  const setPartDesc = (id: string, name: string, desc: string) => setItem(id, (i) => ({
    ...i, parts: i.parts.some((x) => x.name === name) ? i.parts.map((x) => (x.name === name ? { ...x, desc } : x)) : [...i.parts, { name, desc }],
  }));
  /** A part is open: the article's first part always; the others once opened, or when they already have text or pictures. */
  const isOpen = (it: DraftItem, parts: string[], name: string) => name === parts[0] || !!it.open?.includes(name)
    || !!partDesc(it, name).trim() || it.files.some((f) => f.part === name);
  /** ✕ on a part: closes it; its text and pictures go too (asked first when there is any). */
  function closePart(it: DraftItem, name: string) {
    const filled = !!partDesc(it, name).trim() || it.files.some((f) => f.part === name);
    if (filled && !window.confirm(`Remove ${name}? Its description and pictures will be removed.`)) return;
    setItem(it.id, (i) => ({
      ...i, parts: i.parts.filter((x) => x.name !== name), files: i.files.filter((f) => f.part !== name), open: (i.open ?? []).filter((x) => x !== name),
    }));
  }

  /** Files of the overall look ("ideal") or of one Admin-defined part. */
  const tiles = (it: DraftItem, side: FileSide, part?: string) => (
    <div className="flex flex-wrap gap-2">
      {it.files.filter((f) => (part ? f.part === part : f.side === side && !f.part)).map((f) => (
        <FileTile key={f.id} name={f.name} mime={f.mime} url={previews.current.get(f.id)}
          onRemove={() => setItem(it.id, (i) => ({ ...i, files: i.files.filter((x) => x.id !== f.id) }))} />
      ))}
      {pending.filter((p) => p.owner.itemId === it.id && p.owner.side === side && p.owner.part === part).map((p) => (
        <div key={p.tmp} className="flex flex-col items-center gap-1">
          <FileTile name={p.name} mime={p.mime} progress={p.progress} error={p.error}
            onRemove={() => setPending((x) => x.filter((y) => y.tmp !== p.tmp))} />
          {p.error && <button type="button" className="cursor-pointer text-[11px] font-semibold text-accent" onClick={() => upload(p.owner, p.file, p.tmp)}>Retry</button>}
        </div>
      ))}
      <AddFileTile label="Upload" onPick={(fs) => fs.forEach((f) => upload({ itemId: it.id, side, part }, f))} />
    </div>
  );

  /** The overall look with its uploads (PDF Step 1: Mockup). */
  const describe = (it: DraftItem) => (
    <div className="flex flex-col gap-1.5">
      <Field label="Mockup description" optional>
        <Textarea rows={2} value={it.notes} maxLength={2000} placeholder="Colors, style, anything you have in mind"
          onChange={(e) => setItem(it.id, (i) => ({ ...i, notes: e.target.value }))} />
      </Field>
      <span className="text-xs text-muted">{SIDE_LABEL.ideal} · {SIDE_HINT.ideal}</span>
      {tiles(it, "ideal")}
    </div>
  );

  /** One Admin-defined part with its uploads. */
  const describePart = (it: DraftItem, name: string) => (
    <div className="flex flex-col gap-1.5">
      <Field label={`${name} description`} optional>
        <Textarea rows={2} value={partDesc(it, name)} maxLength={2000} placeholder={`What goes on the ${name.toLowerCase()}`}
          onChange={(e) => setPartDesc(it.id, name, e.target.value)} />
      </Field>
      <span className="text-xs text-muted">{name} files · logos, pictures, anything for this part</span>
      {tiles(it, "other", name)}
    </div>
  );

  /** The card a rule error points at (no name, or nothing to work from): marked red with its message until fixed. */
  const [cardErr, setCardErr] = useState<string | null>(null);
  /** The field a rule error belongs to: the error shows there and the page goes to it (owner 2026-10-27). */
  const [errAt, setErrAt] = useState<"title" | "articles" | "terms" | null>(null);
  const [jump, setJump] = useState(0);
  useEffect(() => {
    if (!errAt || !jump) return;
    const el = document.getElementById(`f-${errAt}`);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (errAt === "title") el?.querySelector("input")?.focus({ preventScroll: true });
  }, [errAt, jump]);

  /**
   * Shows a rule error where it belongs: at the team name, the articles, the terms or the card (scrolled to and
   * marked); errors with no field (uploads, the server) show next to the buttons.
   */
  function showError(e: string) {
    const card = e ? firstBadCard(d) : null;
    const at = e === MSG.title ? "title" : e === MSG.category ? "articles" : e === MSG.terms ? "terms" : null;
    setError(e && !at && !card ? e : "");
    setErrAt(at);
    setCardErr(card?.id ?? null);
    if ((at === "title" || at === "articles" || card) && step !== 0) setStep(0);
    if (at) setJump((n) => n + 1);
    if (card) setAdded(card.id);
  }

  function next() {
    const e = pending.length ? "Wait until all files finish uploading (or remove the failed ones)." : mockupError(validateMockupStep(d, step));
    showError(e);
    if (!e) { setStep(step + 1); window.scrollTo({ top: 0 }); }
  }

  function submit() {
    const e = pending.length ? "Wait until all files finish uploading (or remove the failed ones)." : mockupError(validateMockupStep(d, 1, tc));
    showError(e);
    if (e) return;
    start(async () => {
      const r = addTo ? await addMockupArticles({ ...d, code: addTo.code, termsAccepted: tc }) : await submitMockupRequest({ ...d, termsAccepted: tc });
      if (!r.ok) return setError(r.error);
      // The form empties only after the request's page has opened (see the effect below), so no empty form shows
      // meanwhile; the transition keeps the loader up until then.
      try { localStorage.removeItem(key); } catch { /* ignore */ }
      sent.current = true;
      router.push(`/portal/mockup/${r.data!.code}`);
    });
  }

  // Next keeps this page alive in the background; once the sent request's page replaced it (this effect's cleanup),
  // the form starts over for the next request.
  const sent = useRef(false);
  const reset = useRef(startOver);
  useEffect(() => { reset.current = startOver; });
  useEffect(() => () => { if (sent.current) { sent.current = false; reset.current(); } }, []);

  /**
   * A new empty draft after submit or cancel. Next keeps this page alive in the background (cacheComponents), so its
   * state is reset too, not only the saved copy; otherwise "New request" reopened the sent one (owner 2026-10-27).
   */
  function startOver() {
    try { localStorage.removeItem(key); } catch { /* ignore */ }
    setD({ ...newDraft(), title: addTo?.title ?? "" });
    setStep(0);
    setTc(false);
    setError("");
    setErrAt(null);
    setCardErr(null);
    setPending([]);
  }

  function cancel() {
    startOver();
    router.push(addTo ? `/portal/mockup/${addTo.code}` : "/portal/mockup");
  }

  return (
    <>
      {submitting && <SendingOverlay />}
      {/* No "Draft saved" anywhere (owner 2026-11-06); the draft is still kept on this device. */}
      <h2>{d.title.trim() || "Untitled request"}</h2>
      <Stepper steps={MOCKUP_STEPS} current={step} />

      {step === 0 && (
        <>
          {addTo ? (
            // Adding to a submitted MR: its number and team name are fixed (owner 2026-11-06).
            <p className="m-0 text-sm text-muted">Adding articles to <b className="font-mono text-ink">{addTo.code}</b>. They get the next article numbers; your other articles stay as they are.</p>
          ) : (
          <div id="f-title" className="scroll-mt-24">
            <Panel className={errAt === "title" && !d.title.trim() ? "!border-bad ring-1 ring-bad" : ""}>
              <Field label="Team / request name">
                <Input value={d.title} onChange={(e) => update((x) => ({ ...x, title: e.target.value }))} placeholder="e.g. Bulldogs Home Kit 2026" maxLength={120} />
              </Field>
              {errAt === "title" && !d.title.trim() && <ErrorBox>{MSG.title}</ErrorBox>}
            </Panel>
          </div>
          )}

          {/* Until the customer has chosen a style on a card (owner 2026-11-07); then "+ Add another article" opens it in a pop-up. */}
          {!d.items.some((it) => !noStyle(it)) && (
          <div id="f-articles" className="scroll-mt-24">
          <Panel sunk className={errAt === "articles" && !d.items.length ? "!border-bad ring-1 ring-bad" : ""}>
            {errAt === "articles" && !d.items.length && <ErrorBox>{MSG.category}</ErrorBox>}
            <ProductPicker catalog={catalog} items={d.items} onAdd={addProduct} />
          </Panel>
          </div>
          )}

          {d.items.length === 0 && <Note>No articles added yet.</Note>}
          {picking && (
            <PickerDialog onClose={() => setPicking(false)}>
              <ProductPicker another catalog={catalog} items={d.items} onAdd={(p) => { addProduct(p); setPicking(false); }} />
            </PickerDialog>
          )}
          {d.items.map((it, idx) => {
            const p = products.get(it.categoryId);
            // The card's own problem, live: it goes away as soon as the customer fixes it.
            const problem = cardErr === it.id ? firstBadCard({ ...d, items: [it] })?.message : undefined;
            const empty = !!problem;
            return (
              <div key={it.id} id={`card-${it.id}`}
                className={`scroll-mt-24 rounded-lg transition-shadow duration-500 ${
                  empty ? "ring-2 ring-bad ring-offset-2" : added === it.id ? "ring-2 ring-brand ring-offset-2" : ""}`}>
              <CatCard>
                {problem && <ErrorBox>{problem}</ErrorBox>}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <div className="flex flex-col">
                    {/* Article number, so the customer and J&S can say "article 2" (owner 2026-10-27). */}
                    <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[.1em] text-muted">Article {(addTo?.existing ?? 0) + idx + 1}</span>
                    <b className="font-display text-xl uppercase tracking-[.02em]">{itemTitle(d.items, it.id)}</b>
                  </div>
                  <Button small onClick={() => update((x) => removeItem(x, it.id))}>Remove</Button>
                </div>
                <div className="grid grid-cols-1 gap-4 min-[900px]:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
                  <ProductSide product={p} neck={it.neckStyle} />
                  <div className="flex min-w-0 flex-col gap-3">
                    <div className="grid max-w-xl grid-cols-1 gap-3 min-[520px]:grid-cols-2">
                    {p && (
                        <Field label="Style">
                          <Select value={p.styles.includes(it.neckStyle) ? it.neckStyle : ""} required
                            // Another style has other parts: text and pictures of parts it lacks go.
                            onChange={(e) => {
                              const keep = p.parts[e.target.value] ?? [];
                              setItem(it.id, (i) => ({
                                ...i, neckStyle: e.target.value, parts: i.parts.filter((x) => keep.includes(x.name)),
                                files: i.files.filter((f) => !f.part || keep.includes(f.part)), open: (i.open ?? []).filter((x) => keep.includes(x)),
                              }));
                            }}>
                            {!p.styles.includes(it.neckStyle) && <option value="">Choose a style</option>}
                            {p.styles.map((n) => <option key={n} value={n}>{n}</option>)}
                          </Select>
                        </Field>
                    )}
                    </div>
                    <section aria-label={`${itemTitle(d.items, it.id)} overall look`} className="flex flex-col gap-1 rounded-lg bg-sunken p-3">
                      <span className="text-xs font-bold uppercase tracking-[.08em] text-muted">Overall look</span>
                      {describe(it)}
                    </section>
                    {/* The article's parts from Administration (owner 2026-10-29): the first always open, the others with a button. */}
                    {partsOf(p, it).filter((name) => isOpen(it, partsOf(p, it), name)).map((name) => (
                      <section key={name} aria-label={`${itemTitle(d.items, it.id)} ${name}`}
                        className="flex flex-col gap-2 rounded-lg border-2 border-ink bg-surface p-3">
                        <div className="flex items-center justify-between gap-2">
                          <PartBadge name={name} />
                          {name === partsOf(p, it)[0]
                            ? <span className="text-xs text-muted">What goes on the {name.toLowerCase()}</span>
                            : <button type="button" aria-label={`Close ${name}`} onClick={() => closePart(it, name)}
                              className="grid size-7 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">✕</button>}
                        </div>
                        {describePart(it, name)}
                      </section>
                    ))}
                    {partsOf(p, it).some((name) => !isOpen(it, partsOf(p, it), name)) && (
                      <div className="flex flex-wrap gap-2">
                        {partsOf(p, it).filter((name) => !isOpen(it, partsOf(p, it), name)).map((name) => (
                          <Button key={name} small onClick={() => setItem(it.id, (i) => ({ ...i, open: [...(i.open ?? []), name] }))}>+ {name}</Button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CatCard>
              </div>
            );
          })}
          {d.items.length > 0 && (
            <button type="button" onClick={() => setPicking(true)}
              className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-line bg-surface px-4 py-4 text-sm font-semibold text-ink hover:border-brand">
              <span aria-hidden className="grid size-7 place-items-center rounded-full bg-brand text-brand-ink">+</span> Add another article
            </button>
          )}
        </>
      )}

      {step === 1 && (
        <>
          <Panel>
            <dl className="m-0 grid grid-cols-[160px_1fr] gap-x-3.5 gap-y-1.5 text-sm max-[520px]:grid-cols-1">
              <dt className="text-muted">Team / request name</dt><dd className="m-0">{d.title}</dd>
              <dt className="text-muted">Articles</dt><dd className="m-0">{d.items.length}</dd>
              {d.notes && <><dt className="text-muted">Overall notes</dt><dd className="m-0 whitespace-pre-wrap">{d.notes}</dd></>}
            </dl>
          </Panel>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead><tr>
                {["Article", "Style", "Descriptions", "Files"].map((h) => (
                  <th key={h} className="border-b border-line px-2.5 py-2 text-left text-xs font-bold uppercase tracking-[.06em]">{h}</th>
                ))}
              </tr></thead>
              <tbody>{d.items.map((it, idx) => (
                <tr key={it.id} className="align-top">
                  <td className="border-b border-line p-2.5 font-semibold">
                    <span className="block font-mono text-[10.5px] font-semibold uppercase tracking-[.1em] text-muted">Article {(addTo?.existing ?? 0) + idx + 1}</span>
                    {itemTitle(d.items, it.id)}
                  </td>
                  <td className="border-b border-line p-2.5">{it.neckStyle || "–"}</td>
                  <td className="border-b border-line p-2.5 text-[13px]">
                    {[["Mockup", it.notes], ...it.parts.map((x) => [x.name, x.desc])].filter(([, v]) => v.trim()).map(([k, v]) => (
                      <div key={k}><span className="text-muted">{k}:</span> {v}</div>
                    ))}
                    {![it.notes, ...it.parts.map((x) => x.desc)].some((v) => v.trim()) && <span className="text-muted">–</span>}
                  </td>
                  <td className="border-b border-line p-2.5 tabular-nums">{it.files.length || "–"}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <LockNote>After you submit, this request is locked and can&apos;t be edited.</LockNote>
          <label id="f-terms" className={`flex items-center gap-2 rounded-md text-sm ${errAt === "terms" && !tc ? "p-2 ring-1 ring-bad" : ""}`}>
            <input type="checkbox" checked={tc} onChange={(e) => setTc(e.target.checked)} className="size-4 accent-[var(--brand)]" />
            I accept the <Link href="/portal/terms" target="_blank" className="font-semibold text-accent">Terms &amp; conditions</Link>
            {!hasTerms && <span className="text-xs text-muted">(No terms published yet)</span>}
          </label>
          {errAt === "terms" && !tc && <ErrorBox>{MSG.terms}</ErrorBox>}
        </>
      )}

      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex gap-2.5">
          <Button onClick={cancel}>Cancel</Button>
          {step > 0 && <Button onClick={() => { showError(""); setStep(step - 1); }}>Back</Button>}
        </div>
        {step < 1
          ? <Button variant="primary" onClick={next}>Continue</Button>
          : <Button variant="primary" onClick={submit} spinner={false} busy={submitting}>Submit mockup request</Button>}
      </div>
    </>
  );
}

/** The article tiles in a pop-up, for "+ Add another article". */
function PickerDialog({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  return (
    <Dialog title="Add another article" onClose={onClose} wide>
        {children}
    </Dialog>
  );
}
