"use client";

import { useState } from "react";
import { ImageLink } from "./ImageViewer";

type Photo = { id: string; url: string; name: string; mime: string };

/**
 * Pictures one at a time in a fixed box with ‹ › and "1 / 4" (owner 2026-11-07: like the mockup pictures); a click
 * opens it full size. One picture: no arrows.
 */
export function PhotoSlider({ photos, label, className = "h-56 sm:h-64" }: { photos: Photo[]; label: string; className?: string }) {
  const [i, setI] = useState(0);
  if (!photos.length) return null;
  const at = Math.min(i, photos.length - 1);
  const p = photos[at];
  const go = (step: number) => setI((at + step + photos.length) % photos.length);
  // On the box's side edges, half in and half out, so they never cover the picture (same as the mockup arrows).
  const arrow = "absolute top-1/2 z-10 grid size-7 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-ink/55 text-base leading-none text-white hover:bg-ink/80";
  return (
    <div className="relative min-w-0">
      <ImageLink key={p.id} href={p.url} name={p.name} mime={p.mime} className={`block w-full overflow-hidden border border-line bg-white ${className}`}>
        {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URL */}
        <img src={p.url} alt={`${label} ${at + 1}`} className="block size-full object-contain" />
      </ImageLink>
      {photos.length > 1 && (
        <>
          <button type="button" aria-label="Previous picture" onClick={() => go(-1)} className={`${arrow} left-0 -translate-x-1/2`}>‹</button>
          <button type="button" aria-label="Next picture" onClick={() => go(1)} className={`${arrow} right-0 translate-x-1/2`}>›</button>
          <span className="pointer-events-none absolute right-2 bottom-2 rounded-full bg-ink/60 px-2 py-0.5 font-mono text-[11px] text-white tabular-nums">
            {at + 1} / {photos.length}
          </span>
        </>
      )}
    </div>
  );
}
