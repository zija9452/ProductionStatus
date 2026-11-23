"use client";

import { useState, type ReactNode } from "react";
import { ImageViewer } from "./ImageViewer";
import { ZoomButton } from "./ZoomButton";

type Pic = { url: string; name: string };

/**
 * The square picture of an order card (owner 2026-11-07: an article's approved mockup and a test print look the
 * same): one picture at a time, ‹ › inside the edges, "1 / 4" at the bottom right, zoom at the bottom left (opens
 * the viewer on the shown one). `over`: something on top, e.g. the "on hold" mark.
 */
export function PicBox({ pics, label, over, wide = false }: {
  pics: Pic[]; label: string; over?: ReactNode;
  /**
   * An order article card's picture in the stamped mockup sheet's exact shape (owner 2026-11-13: no empty edges): a 16:9
   * sheet plus the revision band (7% of the width, storage/stamp.ts) = 1.581 : 1.
   */
  wide?: boolean;
}) {
  const [i, setI] = useState(0);
  const [viewing, setViewing] = useState(false);
  const n = pics.length ? Math.min(i, pics.length - 1) : 0;
  const go = (step: number) => setI((n + step + pics.length) % pics.length);
  const arrow = "absolute top-1/2 z-10 grid size-7 -translate-y-1/2 cursor-pointer place-items-center bg-ink/55 text-base leading-none text-white hover:bg-ink/80";
  return (
    <span className={`relative block bg-sunken ${wide ? "z-[1] aspect-[1.581/1] shadow-[4px_0_8px_-5px_rgba(0,0,0,.14)]" : "aspect-square max-sm:aspect-[4/3]"}`}>
      {viewing && <ImageViewer images={pics.map((p) => ({ src: p.url, name: p.name }))} start={n} onClose={() => setViewing(false)} />}
      {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URL */}
      {pics[n] && <img src={pics[n].url} alt={`${label} ${n + 1}`} className="block size-full object-contain" />}
      {!pics[0] && <span className="absolute inset-x-0 bottom-2 text-center text-xs text-muted">No picture</span>}
      {over}
      {pics[0] && <ZoomButton label={`View picture of ${label}`} onClick={() => setViewing(true)} />}
      {pics.length > 1 && (
        <>
          <button type="button" aria-label="Previous picture" onClick={() => go(-1)} className={`${arrow} -left-3.5`}>‹</button>
          <button type="button" aria-label="Next picture" onClick={() => go(1)} className={`${arrow} -right-3.5`}>›</button>
          <span className="pointer-events-none absolute right-1.5 bottom-1.5 z-[2] bg-ink/60 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums">{n + 1} / {pics.length}</span>
        </>
      )}
    </span>
  );
}
