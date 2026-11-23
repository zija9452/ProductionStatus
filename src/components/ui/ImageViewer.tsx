"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";

const MIN = 1;
const MAX = 8;
const STEP = 0.5;
const WHEEL = 1.2;
const clamp = (v: number) => Math.min(MAX, Math.max(MIN, v));

/**
 * Saves the file under its own name. Storage URLs are on another domain, where the `download` attribute is ignored,
 * so the bytes are fetched first; if that is blocked the file opens in a new tab instead.
 */
async function download(src: string, name: string) {
  try {
    const res = await fetch(src);
    if (!res.ok) throw new Error(String(res.status));
    const url = URL.createObjectURL(await res.blob());
    const a = Object.assign(document.createElement("a"), { href: url, download: name });
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    window.open(src, "_blank", "noopener");
  }
}

/**
 * Full-screen image viewer on the same page (same behaviour as the EuropeanSports product preview): zoom with
 * − / + buttons, the mouse wheel or + / − keys, drag to move when zoomed, double-click to toggle fit / 2×, 0 to fit,
 * Download, Esc or the × to close. Several pictures (a chat album): ← / → buttons and keys, "2 / 7" counter.
 * Rendered in a portal so no panel's overflow clips it.
 */
export function ImageViewer({ src, alt = "", images, start: first = 0, onClose }: {
  src?: string; alt?: string; images?: { src: string; name: string }[]; start?: number; onClose: () => void;
}) {
  const list = images?.length ? images : [{ src: src ?? "", name: alt }];
  const [index, setIndex] = useState(Math.min(first, list.length - 1));
  const current = list[index];
  const [scale, setScale] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const start = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const area = useRef<HTMLDivElement>(null);
  const zoom = (next: (s: number) => number) => setScale((s) => {
    const v = clamp(next(s));
    if (v === 1) setPos({ x: 0, y: 0 });
    return v;
  });

  // Next / previous picture of the album, wrapping around; a new picture opens at fit size.
  const go = (step: number) => {
    if (list.length < 2) return;
    setIndex((i) => (i + step + list.length) % list.length);
    setScale(1); setPos({ x: 0, y: 0 });
  };

  // Non-passive wheel listener, so the page behind does not scroll while zooming.
  useEffect(() => {
    const el = area.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => { e.preventDefault(); zoom((s) => (e.deltaY < 0 ? s * WHEEL : s / WHEEL)); };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") go(1);
      else if (e.key === "ArrowLeft") go(-1);
      else if (e.key === "+" || e.key === "=") zoom((s) => s + STEP);
      else if (e.key === "-") zoom((s) => s - STEP);
      else if (e.key === "0") zoom(() => 1);
    };
    window.addEventListener("keydown", onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = overflow; };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `go` only reads the album length, fixed while open
  }, [onClose, list.length]);

  const cursor = scale === 1 ? "cursor-zoom-in" : dragging ? "cursor-grabbing" : "cursor-grab";
  const btn = "grid size-8 cursor-pointer place-items-center rounded-md text-lg hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40";

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={current.name} className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <button type="button" onClick={onClose} title="Close (Esc)" aria-label="Close"
        className="absolute top-4 right-4 z-10 grid size-10 cursor-pointer place-items-center rounded-full text-white hover:bg-white/10">
        <svg aria-hidden viewBox="0 0 24 24" className="size-7 fill-none stroke-current stroke-2" strokeLinecap="round"><path d="M6 18 18 6M6 6l12 12" /></svg>
      </button>
      {list.length > 1 && (
        <>
          <span className="absolute top-5 left-5 z-10 rounded-full bg-ink/70 px-3 py-1 text-sm tabular-nums text-white">{index + 1} / {list.length}</span>
          {([[-1, "Previous (←)", "M15 18l-6-6 6-6", "left-3"], [1, "Next (→)", "M9 18l6-6-6-6", "right-3"]] as const).map(([step, label, d, side]) => (
            <button key={step} type="button" onClick={() => go(step)} title={label} aria-label={label}
              className={`absolute top-1/2 ${side} z-10 grid size-11 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink/60 text-white hover:bg-ink/80`}>
              <svg aria-hidden viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
            </button>
          ))}
        </>
      )}
      <div ref={area} className="flex size-full items-center justify-center overflow-hidden" onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs and local previews */}
        <img src={current.src} alt={current.name} draggable={false}
          onDoubleClick={() => zoom((s) => (s > 1 ? 1 : 2))}
          onPointerDown={(e) => {
            if (scale === 1) return;
            e.currentTarget.setPointerCapture(e.pointerId);
            start.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y };
            setDragging(true);
          }}
          onPointerMove={(e) => { const s = start.current; if (s) setPos({ x: s.px + e.clientX - s.x, y: s.py + e.clientY - s.y }); }}
          onPointerUp={() => { start.current = null; setDragging(false); }}
          onPointerCancel={() => { start.current = null; setDragging(false); }}
          style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})`, transition: dragging ? "none" : "transform .15s ease-out" }}
          className={`max-h-[80vh] max-w-full touch-none select-none rounded-lg object-contain ${cursor}`} />
      </div>
      <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-2">
        <div className="flex items-center gap-1 rounded-lg bg-ink/80 px-2 py-1.5 text-white shadow-lg">
          <button type="button" className={btn} disabled={scale <= MIN} onClick={() => zoom((s) => s - STEP)} title="Zoom out (−)" aria-label="Zoom out">−</button>
          <span className="w-14 text-center text-sm tabular-nums">{Math.round(scale * 100)}%</span>
          <button type="button" className={btn} disabled={scale >= MAX} onClick={() => zoom((s) => s + STEP)} title="Zoom in (+)" aria-label="Zoom in">+</button>
          <button type="button" disabled={scale === 1} onClick={() => zoom(() => 1)} title="Fit to screen (0)"
            className="ml-1 h-8 cursor-pointer rounded-md bg-brand px-3 text-sm font-semibold text-brand-ink hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40">Fit</button>
          <button type="button" onClick={() => void download(current.src, current.name)} title="Download" aria-label="Download"
            className="ml-1 flex h-8 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-semibold hover:bg-white/10">
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" /></svg>
            Download
          </button>
        </div>
        <p className="m-0 text-xs text-white/60">Scroll to zoom · Drag to move · Double-click to fit</p>
      </div>
    </div>,
    document.body,
  );
}

const isImage = (mime: string | null | undefined, name: string) => !!mime?.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(name);

/**
 * Wraps a thumbnail: an image opens in the on-page viewer (zoom, download), any other file in a new tab.
 * Use instead of `<a href target="_blank">` around pictures.
 */
export function ImageLink({ href, name, mime, className, children }: {
  href: string; name: string; mime?: string | null; className?: string; children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (!isImage(mime, name)) return <a href={href} target="_blank" rel="noreferrer" className={className}>{children}</a>;
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`View ${name}`} className={`cursor-zoom-in p-0 text-left ${className ?? ""}`}>{children}</button>
      {open && <ImageViewer src={href} alt={name} onClose={() => setOpen(false)} />}
    </>
  );
}
