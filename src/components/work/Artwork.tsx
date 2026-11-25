"use client";

import { useEffect, useReducer, useRef, useState, type SetStateAction } from "react";
import { loadArtwork, saveArtwork, type ArtworkInstruction, type ArtworkPart, type ArtworkView } from "@/app/(staff)/app/artwork-actions";
import { FiRotateCw } from "react-icons/fi";
import { toBlob } from "html-to-image";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Input, Select } from "@/components/ui/Field";
import { activeInstructions } from "@/app/(staff)/app/administration/instruction-actions";
import { useToast } from "@/components/ui/Toast";
import { SendingOverlay } from "@/components/requests/SendingOverlay";
import { MAX_FILE_BYTES, MSG, NET_ERROR } from "@/lib/domain/request";
import { folderRoot, readShareFiles, requestShareAccess, shareStatus, writeShareFile } from "@/lib/storage/share-client";
import { safeSegment, shareUnc } from "@/lib/storage/share-paths";
import { CONNECT_FIRST } from "./ShareUpload";

/**
 * The job sheet's artwork (owner 2026-11-16): one thin header line (left Date, Customer, Fabric; the J&S logo in the
 * middle; right Order #, Order, Style, Machine), then the parts: Front and Back big, the rest in one row under them
 * (two rows when there are many). Works for any style's parts (hood, pocket, waistband…). Fits half an A4 page.
 */
export function ArtworkSheet({ a, edit }: { a: Pick<ArtworkView, "header" | "parts"> & Partial<Pick<ArtworkView, "instructions" | "notesLayout">>; edit?: SheetEdit }) {
  const h = a.header;
  const root = useRef<HTMLDivElement>(null);
  // Every line the same: the labels in one column as wide as the longest, then the values (owner 2026-11-16: no gap).
  // When editing (owner 2026-11-17) each value is typed right where it prints.
  const item = (k: keyof Header) => {
    const label = HEADER.find(([x]) => x === k)![1];
    return (
      <><span className="whitespace-nowrap font-semibold text-black/80">{label}:</span>
        {edit ? <input aria-label={label} value={h[k]} maxLength={300} onChange={(e) => edit.header(k, e.target.value)}
            // Only as wide as its text (owner 2026-11-17: the line ran up to the logo).
            className={`${INLINE} max-w-full min-w-[3ch] justify-self-start [field-sizing:content]`} />
          : <b className="min-w-0 font-bold break-words text-black">{h[k] || "–"}</b>}</>
    );
  };
  const block = "grid min-w-0 grid-cols-[auto_minmax(0,1fr)] content-start gap-x-1.5 gap-y-0.5";
  const { top, hero, rest } = layout(a.parts);
  // The Front's width on the page: the neck is never wider (owner 2026-11-25: a long thin neck filled the whole width).
  const [heroW, setHeroW] = useState<number>();
  const ins = a.instructions ?? [];
  const spots = a.notesLayout ?? {};
  const depts = (["general", "finishing"] as const).filter((d) => ins.some((x) => x.dept === d));
  const isPlaced = (d: ArtworkInstruction["dept"]) => spots[d]?.x != null && spots[d]?.y != null;
  // Not moved: in the bottom line (General left, Finishing right); moved: where the designer put it.
  const strip: (ArtworkInstruction["dept"] | "")[] = depts.includes("finishing") && !isPlaced("finishing") && (!depts.includes("general") || isPlaced("general"))
    ? ["", "finishing"] : depts.filter((d) => !isPlaced(d));
  const placed = depts.filter(isPlaced);
  const note = (d: ArtworkInstruction["dept"] | "") => !d ? <div key="gap" /> : (
    <NoteBlock key={d} root={root} spot={spots[d]} edit={edit ? (s) => edit.note(d, s) : undefined} className={d === "finishing" ? "justify-self-end" : ""}>
      {d === "general" ? ins.filter((x) => x.dept === "general").map((x, i) => <p key={i} className="m-0">{x.text}</p>) : <>
        <b className="uppercase tracking-[.06em]">Finishing:</b>
        <ul className="m-0 list-disc pl-5">{ins.filter((x) => x.dept === "finishing").map((x, i) => <li key={i}>{x.text}</li>)}</ul>
      </>}
    </NoteBlock>
  );
  return (
    <div ref={root} className="relative flex h-full flex-col gap-2 text-[11px] leading-tight text-black">
      {/* Bigger header text (owner 2026-11-16), the same on screen and on paper. */}
      <div className="grid flex-none grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-4 border-b-2 border-black pb-1.5 text-[13.5px] leading-snug">
        <div className={block}>{item("date")}{item("customer")}{item("fabric")}</div>
        {/* eslint-disable-next-line @next/next/no-img-element -- a small static logo, also printed */}
        <img src="/jns_logo.svg" alt="J&S" className="block h-28 w-auto" />
        {/* Pushed to the right edge (owner 2026-11-16), so the logo sits in the middle of the page. */}
        <div className={`${block} max-w-full justify-self-end`}>{item("orderNo")}{item("orderName")}{item("style")}{item("machine")}</div>
      </div>
      {a.parts.length === 0 ? <div className="grid flex-1 place-items-center text-black/40">No parts</div> : (
        <div className="relative flex min-h-0 flex-1 flex-col gap-1.5">
          {/* A light J&S logo behind the parts, as a watermark (owner 2026-11-16); an <img>, so it prints too. */}
          {/* eslint-disable-next-line @next/next/no-img-element -- a static logo, also printed */}
          <img src="/jns_logo.svg" alt="" aria-hidden className="pointer-events-none absolute top-1/2 left-1/2 h-[80%] w-auto -translate-x-1/2 -translate-y-1/2 opacity-[.07]" />
          {/* The neck above Front and Back, in the middle (owner 2026-11-17), smaller than them. */}
          {top.length > 0 && <Row parts={top} grow={!hero.length ? 1 : rest.length ? 0.8 : 0.45} at={(p) => a.parts.indexOf(p)} edit={edit} maxW={hero.length ? heroW : undefined} />}
          {hero.length > 0 && <Row parts={hero} grow={rest.length ? 2.4 : 1} at={(p) => a.parts.indexOf(p)} edit={edit} onWidth={top.length ? setHeroW : undefined} />}
          {rest.map((row, i) => <Row key={i} parts={row} grow={1} at={(p) => a.parts.indexOf(p)} edit={edit} />)}
        </div>
      )}
      {/* Instructions (owner 2026-11-17): at the very bottom, the general ones on the left, Finishing on the right with
          its points listed under the heading; each block can be dragged anywhere on the page and its text made bigger
          or smaller, and then prints right there. */}
      {strip.length > 0 && <div className="grid flex-none grid-cols-2 items-end gap-x-4">{strip.map(note)}</div>}
      {placed.map(note)}
    </div>
  );
}

/** One instruction block on the artwork: where it sits (moved by the designer) and its text size. */
function NoteBlock({ root, spot, edit, className, children }: { root: React.RefObject<HTMLDivElement | null>; spot?: NoteSpot; edit?: (s: NoteSpot) => void; className?: string; children: React.ReactNode }) {
  const self = useRef<HTMLDivElement>(null);
  const drag = useRef<{ px: number; py: number; x: number; y: number; rw: number; rh: number; bw: number; bh: number } | null>(null);
  const size = spot?.size ?? NOTE_SIZE;
  const at = spot?.x != null && spot?.y != null ? { x: spot.x, y: spot.y } : null;
  const clamp = (v: number, max: number) => Math.min(Math.max(0, v), Math.max(0, max));
  return (
    <div ref={self}
      className={`group/note min-w-0 text-left leading-snug font-semibold ${at ? "absolute z-20 max-w-[60%]" : `relative ${className ?? ""}`} ${edit ? "cursor-move touch-none select-none hover:outline hover:outline-1 hover:outline-brand hover:outline-dashed" : ""}`}
      style={{ fontSize: size, ...(spot?.w ? { width: spot.w, maxWidth: "none" } : {}), ...(at ? { left: `${at.x * 100}%`, top: `${at.y * 100}%` } : {}) }}
      onPointerDown={edit ? (e) => {
        if ((e.target as HTMLElement).closest("button")) return;
        e.preventDefault();
        const r = root.current!.getBoundingClientRect(), b = self.current!.getBoundingClientRect();
        drag.current = { px: e.clientX, py: e.clientY, x: (b.left - r.left) / r.width, y: (b.top - r.top) / r.height, rw: r.width, rh: r.height, bw: b.width / r.width, bh: b.height / r.height };
        e.currentTarget.setPointerCapture(e.pointerId);
      } : undefined}
      onPointerMove={edit ? (e) => {
        const d = drag.current;
        if (!d) return;
        const x = clamp(d.x + (e.clientX - d.px) / d.rw, 1 - d.bw), y = clamp(d.y + (e.clientY - d.py) / d.rh, 1 - d.bh);
        edit({ ...spot, x: Math.round(x * 1000) / 1000, y: Math.round(y * 1000) / 1000 });
      } : undefined}
      onPointerUp={() => { drag.current = null; }}
      onPointerCancel={() => { drag.current = null; }}>
      {children}
      {edit && (
        <div className="absolute top-0 right-0 hidden -translate-y-full gap-0.5 group-hover/note:flex">
          <SheetBtn label="Smaller text" disabled={size <= 8} onClick={() => edit({ ...spot, size: Math.max(8, size - 1) })}>A−</SheetBtn>
          <SheetBtn label="Bigger text" disabled={size >= 32} onClick={() => edit({ ...spot, size: Math.min(32, size + 1) })}>A+</SheetBtn>
          {at && <SheetBtn label="Put it back at the bottom" onClick={() => edit({ size: spot?.size, w: spot?.w })}>↺</SheetBtn>}
        </div>
      )}
      {/* Its right edge (owner 2026-11-17): drag in to make the block narrower, so the text goes on more lines;
          double-click for its own width again. */}
      {edit && <NoteWidth onChange={(w) => edit({ ...spot, w })} />}
    </div>
  );
}

/** The instruction block's width handle: page pixels, 40–700; undefined = as wide as its text. */
function NoteWidth({ onChange }: { onChange: (w: number | undefined) => void }) {
  const start = useRef<{ px: number; w: number; k: number } | null>(null);
  return (
    <span aria-hidden title="Drag to make it narrower or wider · double-click: back to its own width"
      onDoubleClick={() => onChange(undefined)}
      onPointerDown={(e) => {
        e.preventDefault(); e.stopPropagation();
        const block = e.currentTarget.parentElement!;
        start.current = { px: e.clientX, w: block.offsetWidth, k: block.offsetWidth / block.getBoundingClientRect().width || 1 };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (s) onChange(Math.round(Math.min(700, Math.max(40, s.w + (e.clientX - s.px) * s.k))));
      }}
      onPointerUp={() => { start.current = null; }}
      onPointerCancel={() => { start.current = null; }}
      className="absolute top-0 -right-1 hidden h-full w-1.5 cursor-ew-resize touch-none bg-brand group-hover/note:block" />
  );
}

type NoteSpot = NonNullable<ArtworkView["notesLayout"]["general"]>;
const NOTE_SIZE = 13.5;

/**
 * The artwork's half A4 page (owner 2026-11-17): always laid out at its printed size (194 × 136 mm), so pictures and
 * text sit exactly as they print; on screen the whole page is scaled to fit its place, printed it is not scaled.
 */
export function ArtworkPage({ children }: { children: React.ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [k, setK] = useState(1);
  useEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const fit = () => { if (i.offsetWidth) setK(o.clientWidth / i.offsetWidth); };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(o);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="w-full overflow-hidden print:!h-auto print:overflow-visible" style={{ height: `calc(136mm * ${k})` }}>
      <div ref={inner} className="h-[136mm] w-[194mm] origin-top-left overflow-hidden border border-black bg-white p-3 text-black print:!transform-none" style={{ transform: `scale(${k})` }}>
        {children}
      </div>
    </div>
  );
}

/**
 * One row of parts, each with its name under it, no frame (owner 2026-11-16: they sit on the watermark, not in boxes);
 * the row takes `grow` shares of the height. Each part is only as wide as its picture at the row's height (owner
 * 2026-11-17: no empty space around it), the next part right after; a full row shrinks all of them alike.
 */
function Row<P extends { name: string; url: string | null; shareKey?: string | null; shareRoot?: string | null; scale?: number; rotate?: number; x?: number; y?: number }>({ parts, grow, at, edit, maxW, onWidth }: {
  parts: P[]; grow: number; at: (p: P) => number; edit?: SheetEdit;
  /** The widest a part may be (page pixels): the neck row gets the Front's width (owner 2026-11-25). */
  maxW?: number;
  /** Told the first part's width (page pixels) whenever it changes: the Front's, for the neck row. */
  onWidth?: (w: number) => void;
}) {
  const first = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = first.current;
    if (!onWidth || !el) return;
    // offsetWidth: the page's own pixels, not the on-screen scaled ones (the same as maxW is used in).
    const ro = new ResizeObserver(() => onWidth(el.offsetWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, [onWidth]);
  // Each picture's width ÷ height, known once it loads (a square until then, and with no picture).
  const [shape, setShape] = useState<Record<string, number>>({});
  // A picture being moved (owner 2026-11-17: put anywhere): it moves once the pointer goes 5px, so a click still
  // replaces the picture; `k` turns screen pixels into the page's own (the page is scaled on screen).
  const mv = useRef<{ i: number; px: number; py: number; x: number; y: number; k: number; moving: boolean } | null>(null);
  const moved = useRef(false);
  const loaded = (url: string) => (e: React.SyntheticEvent<HTMLImageElement>) => {
    const { naturalWidth: w, naturalHeight: h } = e.currentTarget;
    if (w && h) setShape((s) => (s[url] === w / h ? s : { ...s, [url]: w / h }));
  };
  return (
    // A size container, so a part's width can follow the row's height (100cqh); the name line is 1rem.
    <div className="flex min-h-0 justify-center gap-3 [container-type:size]" style={{ flex: `${grow} 1 0` }}>
      {parts.map((p) => {
        const i = at(p);
        // Its picture's shape, by the picture (a link, or its file on the office server).
        const pic = p.url ?? p.shareKey ?? null;
        const ar = (pic && shape[pic]) || 1;
        // Its own size (owner 2026-11-17): a share of the row's height, the shape kept; the picture sits on its name.
        const sc = p.scale ?? 1;
        // Turned clockwise (owner 2026-11-20), round its middle.
        const turn = p.rotate ?? 0;
        // Moved by the designer: shifted that far (page pixels) from its place in the layout, on top of the others.
        const off = { x: p.x ?? 0, y: p.y ?? 0 };
        const shifted = off.x !== 0 || off.y !== 0;
        return (
          <figure key={i} ref={i === at(parts[0]) ? first : undefined} className={`group relative m-0 flex min-h-0 min-w-0 flex-col ${shifted ? "z-10" : ""}`}
            style={{ flex: "0 1 auto", width: `calc(${ar} * (100cqh - 1rem))`, maxWidth: maxW ? `${maxW}px` : undefined, translate: shifted ? `${off.x}px ${off.y}px` : undefined }}>
            {/* The whole picture, never cut. Editing: drag it anywhere on the page (owner 2026-11-17). */}
            <div className={`relative min-h-0 flex-1 ${edit ? "cursor-move touch-none select-none" : ""}`}
              {...(edit ? {
                onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => {
                  if ((e.target as HTMLElement).closest("[role=slider]")) return;
                  const f = e.currentTarget.closest("figure")!;
                  mv.current = { i, px: e.clientX, py: e.clientY, x: off.x, y: off.y, k: f.offsetWidth / f.getBoundingClientRect().width || 1, moving: false };
                },
                onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => {
                  const m = mv.current;
                  if (!m || m.i !== i) return;
                  const dx = e.clientX - m.px, dy = e.clientY - m.py;
                  if (!m.moving) {
                    if (Math.hypot(dx, dy) < 5) return;
                    m.moving = true;
                    e.currentTarget.setPointerCapture(e.pointerId);
                  }
                  edit.part(i, { x: Math.round(m.x + dx * m.k), y: Math.round(m.y + dy * m.k) });
                },
                onPointerUp: () => { if (mv.current?.moving) moved.current = true; mv.current = null; },
                onPointerCancel: () => { mv.current = null; },
                // A move is not a click on the picture (that would ask for a new picture).
                onClickCapture: (e: React.MouseEvent) => { if (moved.current) { e.preventDefault(); e.stopPropagation(); moved.current = false; } },
              } : {})}>
              {/* Its place in the row stays its full size (owner 2026-11-20: resizing one moved the others); the picture grows or
                  shrinks from the bottom middle of that place, over the others when bigger. */}
              <div className="absolute bottom-0" style={{ height: `${sc * 100}%`, width: `${sc * 100}%`, left: `${(1 - sc) * 50}%`, rotate: turn ? `${turn}deg` : undefined }}>
              <PartSrc url={p.url} shareKey={p.shareKey ?? null} shareRoot={p.shareRoot}>{(src, missing) => edit
                ? <>
                  <PicSlot part={p.name || `Part ${i + 1}`} url={src} missing={missing} onLoad={src && pic ? loaded(pic) : undefined} onPicked={(file, url) => edit.part(i, { pending: file, url, shareKey: null })} />
                  {/* Any picture shown (a link or from the office server) can be resized. */}
                  {src && <ResizeHandle scale={sc} onChange={(scale) => edit.part(i, { scale })} />}
                  {src && <RotateHandle turn={turn} onChange={(rotate) => edit.part(i, { rotate: rotate || undefined })} />}
                </>
                : src ? (
                  // eslint-disable-next-line @next/next/no-img-element -- server / storage pictures
                  <img src={src} alt={p.name} onLoad={loaded(pic ?? src)} ref={(el) => { if (el?.complete && el.naturalWidth) loaded(pic ?? src)({ currentTarget: el } as React.SyntheticEvent<HTMLImageElement>); }} className="absolute inset-0 block h-full w-full object-contain object-bottom" />
                ) : <span className="absolute inset-0 grid place-items-center p-1 text-center text-black/35">{missing ?? "No picture"}</span>}
              </PartSrc>
              </div>
            </div>
            <figcaption className="h-4 flex-none truncate text-center text-[9.5px] leading-4 font-bold tracking-[.08em] uppercase">
              {edit ? <input aria-label="Part name" value={p.name} maxLength={120} placeholder="Part name" onChange={(e) => edit.part(i, { name: e.target.value })}
                className={`${INLINE} w-full min-w-0 text-center tracking-[.08em] uppercase ${p.name.trim() ? "" : "border-bad"}`} /> : p.name}
            </figcaption>
            {/* Put back or take out a part, on hover (owner 2026-11-17: no ← →, parts are dragged). Never printed. */}
            {edit && (
              <div className="absolute top-0 right-0 z-10 hidden gap-0.5 group-focus-within:flex group-hover:flex">
                {shifted && <SheetBtn label="Put it back in its place" onClick={() => edit.part(i, { x: undefined, y: undefined })}>↺</SheetBtn>}
                <SheetBtn label="Take this part out" onClick={() => edit.remove(i)}>✕</SheetBtn>
              </div>
            )}
          </figure>
        );
      })}
    </div>
  );
}

/**
 * The corner handle that makes a picture smaller or bigger, its shape kept (owner 2026-11-17): drag towards the
 * bottom right for bigger, back for smaller; any size (owner 2026-11-20).
 */
function ResizeHandle({ scale, onChange }: { scale: number; onChange: (scale: number) => void }) {
  const start = useRef<{ x: number; y: number; scale: number; w: number; h: number } | null>(null);
  return (
    <span role="slider" aria-label="Picture size" aria-valuenow={Math.round(scale * 100)} tabIndex={0}
      title="Drag to resize"
      onKeyDown={(e) => {
        const by = e.key === "ArrowUp" || e.key === "ArrowRight" ? 0.05 : e.key === "ArrowDown" || e.key === "ArrowLeft" ? -0.05 : 0;
        if (by) { e.preventDefault(); onChange(clampScale(scale + by)); }
      }}
      onPointerDown={(e) => {
        e.preventDefault(); e.stopPropagation();
        // The picture's full-size box on screen (already scaled with the page, like the pointer).
        const box = e.currentTarget.parentElement!.getBoundingClientRect();
        start.current = { x: e.clientX, y: e.clientY, scale, w: box.width / scale, h: box.height / scale };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const s = start.current;
        if (!s) return;
        const grow = ((e.clientX - s.x) / s.w + (e.clientY - s.y) / s.h) / 2;
        onChange(clampScale(s.scale + grow));
      }}
      onPointerUp={() => { start.current = null; }}
      onPointerCancel={() => { start.current = null; }}
      className="absolute right-0 bottom-0 z-10 hidden size-3 translate-x-1/2 translate-y-1/2 cursor-nwse-resize touch-none border border-white bg-brand group-focus-within:block group-hover:block focus:block" />
  );
}

/**
 * The round handle above a picture that turns it (owner 2026-11-20): drag it round; it settles on 0°, 90°, 180° and
 * 270° when within 5° of them. Double-click puts it straight again. Arrow keys turn it 5° (with Shift, 90°).
 */
function RotateHandle({ turn, onChange }: { turn: number; onChange: (deg: number) => void }) {
  const mid = useRef<{ x: number; y: number } | null>(null);
  const norm = (d: number) => Math.round(((d % 360) + 360) % 360) % 360;
  const snap = (d: number) => { const q = Math.round(d / 90) * 90; return norm(Math.abs(d - q) <= 5 ? q : d); };
  return (
    <span role="slider" aria-label="Turn picture" aria-valuemin={0} aria-valuemax={359} aria-valuenow={turn} tabIndex={0}
      title="Drag to rotate · double-click to straighten"
      onKeyDown={(e) => {
        const by = e.key === "ArrowRight" || e.key === "ArrowUp" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowDown" ? -1 : 0;
        if (by) { e.preventDefault(); onChange(norm(turn + by * (e.shiftKey ? 90 : 5))); }
      }}
      onDoubleClick={(e) => { e.stopPropagation(); onChange(0); }}
      onPointerDown={(e) => {
        e.preventDefault(); e.stopPropagation();
        // The picture's middle stays put while it turns (its box on screen is centred on it).
        const box = e.currentTarget.parentElement!.getBoundingClientRect();
        mid.current = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
        e.currentTarget.setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        const m = mid.current;
        if (!m) return;
        // The handle sits straight above the middle, so pointing up is 0°.
        onChange(snap((Math.atan2(e.clientY - m.y, e.clientX - m.x) * 180) / Math.PI + 90));
      }}
      onPointerUp={() => { mid.current = null; }}
      onPointerCancel={() => { mid.current = null; }}
      className="keep-round absolute -top-6 left-1/2 z-10 hidden size-5 -translate-x-1/2 cursor-grab touch-none place-items-center rounded-full border border-white bg-brand text-white group-focus-within:grid group-hover:grid focus:grid active:cursor-grabbing">
      <FiRotateCw aria-hidden className="size-3" />
    </span>
  );
}

// No size limit (owner 2026-11-20); only kept above 0 so the picture (and its handle) never disappears.
const clampScale = (x: number) => Math.max(0.05, Math.round(x * 100) / 100);

/** What the sheet needs to be edited in place. */
type SheetEdit = {
  code: string;
  header: (k: keyof Header, v: string) => void;
  part: (i: number, p: Partial<ArtworkPart>) => void;
  note: (dept: ArtworkInstruction["dept"], spot: NoteSpot) => void;
  remove: (i: number) => void;
};

/** A value typed where it prints: looks like the text, a dashed line under it shows it can be changed. */
const INLINE = "border-0 border-b border-dashed border-black/30 bg-transparent p-0 font-bold text-black outline-none hover:border-brand focus:border-solid focus:border-brand focus:bg-brand/5";

function SheetBtn({ label, disabled, onClick, children }: { label: string; disabled?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick}
      className="grid size-5 cursor-pointer place-items-center bg-black/75 text-[10px] text-white hover:bg-brand disabled:cursor-default disabled:opacity-30">{children}</button>
  );
}

/**
 * A part's picture on the sheet itself: click it to replace it (or to add one). Nothing is written here (owner
 * 2026-11-17): the picture shows from this computer and goes to the office server only with "Save artwork"; Cancel
 * keeps the old one.
 */
function PicSlot({ part, url, missing, onLoad, onPicked }: { part: string; url: string | null; missing?: React.ReactNode; onLoad?: React.ReactEventHandler<HTMLImageElement>; onPicked: (file: File, url: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState("");
  function pick(file: File) {
    setError("");
    if (file.type && !file.type.startsWith("image/")) return setError("Use a picture (JPG or PNG).");
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    onPicked(file, URL.createObjectURL(file));
  }
  return (
    <>
      <button type="button" onClick={() => input.current?.click()} title={url ? "Click to replace the picture" : "Click to add a picture"}
        className={`group/pic absolute inset-0 cursor-pointer ${url ? "hover:outline hover:outline-1 hover:outline-dashed hover:outline-brand" : "outline outline-1 outline-dashed outline-bad"}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
        {url ? <img src={url} alt={part} onLoad={onLoad} draggable={false} className="absolute inset-0 block h-full w-full object-contain object-bottom" />
          : <span className="absolute inset-0 grid place-items-center p-1 text-center text-black/45">{missing ?? "+ Add picture"}</span>}
        {url && <span className="absolute inset-x-0 bottom-0 hidden bg-black/70 py-0.5 text-center text-[10px] font-semibold text-white group-hover/pic:block">Replace picture</span>}
        {error && <span className="absolute inset-x-0 bottom-0 bg-bad/90 px-1 py-0.5 text-center text-[10px] text-white">{error}</span>}
      </button>
      <input ref={input} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) void pick(f); e.target.value = ""; }} />
    </>
  );
}

/**
 * Pictures on the office server (owner 2026-11-17: they are not in the cloud), read from this PC's connected folder;
 * read once per page and kept.
 */
const shareUrls = new Map<string, Promise<string>>();
const SHARE_GRANTED = "jns-share-granted";
type ShareState = { src: string | null; missing?: React.ReactNode };

function useShareSrc(key: string | null, root?: string | null): ShareState {
  const [s, setS] = useState<ShareState>({ src: null });
  const [tries, setTries] = useState(0);
  useEffect(() => {
    const again = () => setTries((n) => n + 1);
    window.addEventListener(SHARE_GRANTED, again);
    return () => window.removeEventListener(SHARE_GRANTED, again);
  }, []);
  useEffect(() => {
    if (!key) return;
    let live = true;
    (async () => {
      const st = await shareStatus();
      // Not connected on this PC (owner 2026-11-17): say so; connected: look for the file where it was saved.
      if (!st.dir) return { src: null, missing: CONNECT_FIRST };
      if (st.permission !== "granted") {
        const dir = st.dir;
        const allow = async () => { if ((await requestShareAccess(dir)) === "granted") window.dispatchEvent(new Event(SHARE_GRANTED)); };
        return { src: null, missing: <button type="button" className="cursor-pointer underline print:hidden" onClick={(e) => { e.stopPropagation(); void allow(); }}>Show the pictures (office folder)</button> };
      }
      let p = shareUrls.get(key);
      if (!p) {
        p = readShareFiles(st.dir, [{ key }], () => {}).then(([f]) => URL.createObjectURL(f.file));
        shareUrls.set(key, p);
        p.catch(() => shareUrls.delete(key));
      }
      return { src: await p };
    })().then((x) => { if (live) setS(x); }).catch(() => {
      if (live) setS({ src: null, missing: <span className="break-all">Not found: {shareUnc(key, root ?? undefined)}</span> });
    });
    return () => { live = false; };
  }, [key, root, tries]);
  return key ? s : { src: null };
}

/** A part's picture: a link (cloud, or a new picture's preview) or a file on the office server. */
function PartSrc({ url, shareKey, shareRoot, children }: { url: string | null; shareKey: string | null; shareRoot?: string | null; children: (src: string | null, missing?: React.ReactNode) => React.ReactNode }) {
  const s = useShareSrc(url ? null : shareKey, shareRoot);
  return <>{url ? children(url) : children(s.src, s.missing)}</>;
}

/**
 * Where the parts go, in the order the designer keeps them (owner 2026-11-17: they can move them): a neck part on top
 * of everything, then the first two big, the others under them, up to 5 in a row, else split in two rows. A new
 * artwork starts with Front and Back first (see buildArtwork).
 */
function layout<P extends { name: string }>(all: P[]): { top: P[]; hero: P[]; rest: P[][] } {
  const top = all.filter((p) => /neck/i.test(p.name));
  const parts = all.filter((p) => !top.includes(p));
  const hero = parts.slice(0, 2);
  const others = parts.slice(2);
  const per = others.length <= 5 ? others.length : Math.ceil(others.length / 2);
  const rest: P[][] = [];
  for (let i = 0; i < others.length; i += per) rest.push(others.slice(i, i + per));
  return { top, hero, rest };
}

const DEPTS: { dept: ArtworkInstruction["dept"]; label: string; hint: string }[] = [
  { dept: "general", label: "General", hint: "no department" },
  { dept: "finishing", label: "Finishing", hint: "checked Y before Packing" },
];

/**
 * The order's instructions (owner 2026-11-16): picked from Admin's list in a dropdown (no typing each time), or
 * written by the designer when Admin has not got it. Only the picked ones print.
 */
function InstructionPicker({ value, onChange }: { value: ArtworkInstruction[]; onChange: (v: ArtworkInstruction[]) => void }) {
  const [options, setOptions] = useState<ArtworkInstruction[]>([]);
  const [own, setOwn] = useState<Record<string, string>>({});
  useEffect(() => { activeInstructions().then(setOptions).catch(() => {}); }, []);
  const has = (x: ArtworkInstruction) => value.some((v) => v.dept === x.dept && v.text === x.text);
  const add = (x: ArtworkInstruction) => { if (x.text.trim() && !has(x)) onChange([...value, { dept: x.dept, text: x.text.trim() }]); };
  return (
    <div className="flex flex-col gap-3">
      <span className="text-sm font-bold">Instructions <span className="ml-1 text-xs font-normal text-muted">only the ones picked here print</span></span>
      {DEPTS.map(({ dept, label, hint }) => {
        const mine = value.filter((v) => v.dept === dept);
        const left = options.filter((o) => o.dept === dept && !has(o));
        return (
          <div key={dept} className="flex flex-col gap-2 border-b border-line pb-3">
            <span className="text-xs font-semibold text-muted">{label} · {hint}</span>
            {mine.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {mine.map((x) => (
                  <span key={x.text} className="inline-flex items-center gap-1.5 border border-line bg-sunken px-2 py-1 text-sm">
                    {x.text}
                    <button type="button" aria-label={`Remove ${x.text}`} className="cursor-pointer text-muted hover:text-bad"
                      onClick={() => onChange(value.filter((v) => !(v.dept === dept && v.text === x.text)))}>✕</button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              <Select aria-label={`Add a ${label} instruction`} value="" className="min-w-52 flex-1"
                onChange={(e) => { const o = left.find((x) => x.text === e.target.value); if (o) add(o); }}>
                <option value="">{left.length ? "Pick from Admin's list…" : "Nothing more in Admin's list"}</option>
                {left.map((o) => <option key={o.text} value={o.text}>{o.text}</option>)}
              </Select>
              <form className="flex min-w-52 flex-1 gap-2" onSubmit={(e) => { e.preventDefault(); add({ dept, text: own[dept] ?? "" }); setOwn({ ...own, [dept]: "" }); }}>
                <Input aria-label={`Write a ${label} instruction`} value={own[dept] ?? ""} maxLength={300} placeholder="Or write your own" className="flex-1"
                  onChange={(e) => setOwn({ ...own, [dept]: e.target.value })} />
                <Button small type="submit" disabled={!(own[dept] ?? "").trim()}>Add</Button>
              </form>
            </div>
          </div>
        );
      })}
    </div>
  );
}

type Header = ArtworkView["header"];
const HEADER: [keyof Header, string][] = [
  ["date", "Date"], ["customer", "Customer"], ["fabric", "Fabric"], ["orderNo", "Order #"], ["orderName", "Order name"], ["style", "Style"], ["machine", "Machine"],
];

/**
 * "Generate artwork" (owner 2026-11-16): everything can be edited before it is saved: the header lines, each part's
 * name and picture, their order, and parts added or taken out, all on the sheet itself (owner 2026-11-17). Saved
 * for the job sheet.
 */
/**
 * The editor's changes with Undo / Redo (owner 2026-11-17). Changes close together (one drag, one word typed) are
 * one step; up to 100 steps back.
 */
type Edits = { a: ArtworkView | null; past: ArtworkView[]; future: ArtworkView[]; at: number };
type EditAction = { type: "load"; a: ArtworkView } | { type: "set"; next: SetStateAction<ArtworkView | null>; at: number } | { type: "undo" } | { type: "redo" };
const STEP_MS = 600;
function edits(s: Edits, e: EditAction): Edits {
  switch (e.type) {
    case "load": return { a: e.a, past: [], future: [], at: 0 };
    case "set": {
      const next = typeof e.next === "function" ? e.next(s.a) : e.next;
      if (!s.a || !next || next === s.a) return { ...s, a: next };
      const join = e.at - s.at < STEP_MS;
      return { a: next, past: join ? s.past : [...s.past.slice(-99), s.a], future: [], at: e.at };
    }
    case "undo": return s.a && s.past.length ? { a: s.past.at(-1)!, past: s.past.slice(0, -1), future: [s.a, ...s.future], at: 0 } : s;
    case "redo": return s.a && s.future.length ? { a: s.future[0], past: [...s.past, s.a], future: s.future.slice(1), at: 0 } : s;
  }
}

/** The saved artwork as one picture in its folder (owner 2026-11-20), replaced on every Save. */
const ARTWORK_PNG = "artwork.png";
/** Print quality: the 194 mm page at about 380 DPI. */
const PNG_RATIO = 4;

/** Waits (up to 10 s) until every part's picture on the page has loaded. */
async function picturesLoaded(node: HTMLElement, count: number) {
  for (let t = 0; t < 100; t++) {
    const imgs = [...node.querySelectorAll("img")];
    if (imgs.length >= count && imgs.every((i) => i.complete && i.naturalWidth > 0)) return;
    await new Promise((r) => setTimeout(r, 100));
  }
}

export function ArtworkEditor({ code, onClose, onSaved }: { code: string; onClose: () => void; onSaved?: () => void }) {
  const toast = useToast();
  const [ed, dispatch] = useReducer(edits, { a: null, past: [], future: [], at: 0 });
  const a = ed.a;
  const setA = (next: SetStateAction<ArtworkView | null>) => dispatch({ type: "set", next, at: Date.now() });
  const undo = () => dispatch({ type: "undo" });
  const redo = () => dispatch({ type: "redo" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  useEffect(() => { loadArtwork(code).then((x) => (x ? dispatch({ type: "load", a: x }) : setError("Order not found."))).catch(() => setError(NET_ERROR)); }, [code]);

  const setPart = (i: number, p: Partial<ArtworkPart>) => setA((x) => x && { ...x, parts: x.parts.map((y, k) => (k === i ? { ...y, ...p } : y)) });
  // Pictures chosen here stay on this computer until Save (owner 2026-11-17), so Cancel leaves nothing behind.
  const close = onClose;
  const [saving, setSaving] = useState("");
  // The artwork as saved, drawn off screen without the editing boxes, for its picture (artwork.png).
  const [snap, setSnap] = useState<ArtworkView | null>(null);
  const snapRef = useRef<HTMLDivElement>(null);
  const snapReady = useRef<(() => void) | null>(null);
  useEffect(() => { if (snap) snapReady.current?.(); }, [snap]);

  /** Draws the saved artwork as a PNG and writes it to the order's artwork folder; false when it could not. */
  async function savePng(view: ArtworkView): Promise<boolean> {
    try {
      const st = await shareStatus();
      if (!st.dir || st.permission !== "granted") return false;
      await new Promise<void>((done) => { snapReady.current = done; setSnap(view); });
      const node = snapRef.current;
      if (!node) return false;
      await picturesLoaded(node, view.parts.length);
      const blob = await toBlob(node, { pixelRatio: PNG_RATIO, backgroundColor: "#ffffff" });
      if (!blob) return false;
      await writeShareFile(st.dir, view.shareDir.split("/"), ARTWORK_PNG, blob);
      return true;
    } catch {
      return false;
    } finally {
      snapReady.current = null;
      setSnap(null);
    }
  }

  async function save() {
    if (!a) return;
    if (a.parts.some((p) => !p.name.trim())) return setError("Every part needs a name.");
    if (a.parts.some((p) => !p.fileId && !p.pending)) return setError("Every part needs its picture.");
    setBusy(true); setError("");
    // The changed pictures are written to the order's artwork folder on the office server (owner 2026-11-17: not the
    // cloud), then the artwork is saved with them.
    const res = await (async () => {
      const todo = a.parts.filter((p) => p.pending);
      let dir: Awaited<ReturnType<typeof shareStatus>>["dir"] = null;
      if (todo.length) {
        const st = await shareStatus();
        if (!st.dir) return { ok: false as const, error: `${CONNECT_FIRST} (the new pictures are kept there).` };
        if (st.permission !== "granted" && (await requestShareAccess(st.dir)) !== "granted") return { ok: false as const, error: "Allow the office folder to save the new pictures." };
        dir = st.dir;
      }
      const parts = [];
      let n = 0;
      // Where this PC's folder is (server, or a USB like E:\), kept with each picture for its path.
      const root = todo.length ? await folderRoot() : null;
      for (const p of a.parts) {
        let upload: ArtworkPart["upload"];
        if (p.pending && dir) {
          setSaving(`Saving picture ${++n} of ${todo.length} to the office folder…`);
          const f = p.pending, name = `${Date.now()}-${safeSegment(f.name)}`;
          await writeShareFile(dir, a.shareDir.split("/"), name, f);
          upload = { provider: "share", key: `${a.shareDir}/${name}`, name: f.name, mime: f.type || "image/jpeg", size: f.size, shareRoot: root };
        }
        parts.push({ name: p.name.trim(), fileId: p.fileId, upload, scale: p.scale, rotate: p.rotate, x: p.x, y: p.y });
      }
      setSaving("Saving…");
      return saveArtwork({ code, header: a.header, instructions: a.instructions, notesLayout: a.notesLayout, parts });
    })().catch(() => ({ ok: false as const, error: "Could not save to the office folder. Check it is connected and try again." }));
    if (!res.ok) { setBusy(false); setSaving(""); return setError(res.error); }
    // Its picture too (owner 2026-11-20): never stops the save; said when it could not be made.
    setSaving("Saving the artwork picture…");
    const png = await savePng(a);
    setBusy(false); setSaving("");
    toast(png ? `${code} · artwork saved` : `${code} · artwork saved · the picture (artwork.png) could not be made, check the office folder`);
    onSaved?.();
    onClose();
  }

  return (
    <Dialog label="Artwork" title={<>Artwork · {code}</>} onClose={close} wide>
      {!a ? (error ? <ErrorBox>{error}</ErrorBox> : <span className="text-sm text-muted">Loading…</span>) : !a.canEdit ? (
        <ErrorBox>Only the designer, the Filing Incharge, the Checker or Admin can change the artwork.</ErrorBox>
      ) : (
        // Ctrl+Z / Ctrl+Y (or Ctrl+Shift+Z) anywhere in the editor.
        <div className="flex flex-col gap-5" onKeyDown={(e) => {
          if (!(e.ctrlKey || e.metaKey)) return;
          const k = e.key.toLowerCase();
          if (k === "z" && !e.shiftKey) { e.preventDefault(); undo(); } else if (k === "y" || (k === "z" && e.shiftKey)) { e.preventDefault(); redo(); }
        }}>
          <div className="flex flex-col gap-2">
            {/* Undo / Redo on top (owner 2026-11-17: no heading or help line). */}
            <div className="flex justify-end">
              <div className="flex flex-none gap-1">
                <Button small onClick={undo} disabled={!ed.past.length} title="Undo (Ctrl+Z)" aria-label="Undo">↶ Undo</Button>
                <Button small onClick={redo} disabled={!ed.future.length} title="Redo (Ctrl+Y)" aria-label="Redo">↷ Redo</Button>
              </div>
            </div>
            {/* The half A4 page as it prints, edited right here (owner 2026-11-17: no separate form). */}
            <ArtworkPage>
              <ArtworkSheet a={a} edit={{
                code,
                header: (k, v) => setA((x) => x && { ...x, header: { ...x.header, [k]: v } }),
                part: setPart,
                note: (d, spot) => setA((x) => x && { ...x, notesLayout: { ...x.notesLayout, [d]: spot } }),
                remove: (i) => setA((x) => x && { ...x, parts: x.parts.filter((_, k) => k !== i) }),
              }} />
            </ArtworkPage>
            <Button small className="self-start" onClick={() => setA({ ...a, parts: [...a.parts, { name: "", fileId: null, url: null, shareKey: null, fileName: null }] })}>+ Add part</Button>
          </div>
          <InstructionPicker value={a.instructions} onChange={(instructions) => setA({ ...a, instructions })} />
          {error && <ErrorBox>{error}</ErrorBox>}
          {saving && <SendingOverlay text={saving} />}
          {/* Off screen, at its printed size, as it prints (no editing boxes): what artwork.png is made from. */}
          {snap && (
            <div aria-hidden className="pointer-events-none fixed top-0 -left-[10000px]">
              <div ref={snapRef} className="h-[136mm] w-[194mm] overflow-hidden border border-black bg-white p-3 text-black">
                <ArtworkSheet a={snap} />
              </div>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <Button onClick={close}>Cancel</Button>
            <Button variant="primary" busy={busy} onClick={() => void save()}>Save artwork</Button>
          </div>
        </div>
      )}
    </Dialog>
  );
}
