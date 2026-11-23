"use client";

import { useEffect, useRef } from "react";

/** The side panels' widths as CSS variables on the page, so the list beside a panel follows it. */
export type PanelVar = "--panel-w" | "--panel-wide-w";

const KEY = (v: PanelVar) => `panel-width:${v}`;
/** At least 40% of the screen (and 360px), at most 65% (owner 2026-11-17); it starts at 40%. */
const MIN = 0.4;
const MAX = 0.65;
const least = () => Math.max(360, Math.round(window.innerWidth * MIN));

function apply(v: PanelVar, px: number | null) {
  if (px === null) document.documentElement.style.removeProperty(v);
  else document.documentElement.style.setProperty(v, `${px}px`);
}

/**
 * A side panel's left edge (owner 2026-11-17, whole app): no icon of its own, only the browser's <||> resize cursor on
 * hover; drag to make the panel wider or narrower;
 * the width is kept for next time (this browser only). Double-click puts it back. Wide screens only.
 */
export function PanelResizer({ cssVar = "--panel-w" }: { cssVar?: PanelVar }) {
  const drag = useRef(false);
  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem(KEY(cssVar)));
      if (saved > 0) apply(cssVar, Math.max(least(), Math.min(saved, Math.round(window.innerWidth * MAX))));
    } catch { /* no storage: the usual width */ }
  }, [cssVar]);

  const save = (px: number | null) => {
    try { if (px === null) localStorage.removeItem(KEY(cssVar)); else localStorage.setItem(KEY(cssVar), String(px)); } catch { /* not kept */ }
  };
  const widthAt = (x: number) => Math.round(Math.max(least(), Math.min(window.innerWidth - x, window.innerWidth * MAX)));

  return (
    <div
      role="separator" aria-orientation="vertical" aria-label="Drag to resize the panel" title="Drag to resize · double-click to reset"
      className="absolute top-0 bottom-0 -left-2 z-10 hidden w-4 cursor-col-resize touch-none min-[1001px]:block"
      onPointerDown={(e) => { drag.current = true; e.currentTarget.setPointerCapture(e.pointerId); document.body.style.userSelect = "none"; }}
      onPointerMove={(e) => { if (drag.current) apply(cssVar, widthAt(e.clientX)); }}
      onPointerUp={(e) => { if (!drag.current) return; drag.current = false; document.body.style.userSelect = ""; save(widthAt(e.clientX)); }}
      onDoubleClick={() => { apply(cssVar, null); save(null); }}
    />
  );
}
