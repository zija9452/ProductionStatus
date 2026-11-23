"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Spinner } from "./Loaders";
import { buttonClass } from "./button-class";

/**
 * A PDF shown in the browser's own viewer inside a full-screen pop-up (owner 2026-11-21, like EuropeanSports' report
 * viewer): Print and Download on top. `url` serves the PDF inline; with `&download=1` it downloads.
 */
export function PdfViewer({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const print = () => { try { frame.current?.contentWindow?.print(); } catch { window.open(url, "_blank"); } };

  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[95] flex flex-col bg-black/60 p-3 max-sm:p-0">
      <div className="mx-auto flex h-full w-[min(1200px,100%)] flex-col overflow-hidden rounded-md bg-surface shadow-xl max-sm:rounded-none">
        <div className="flex flex-wrap items-center gap-2 border-b border-line px-4 py-2.5">
          <h2 className="m-0 min-w-0 flex-1 truncate text-base font-bold">{title}</h2>
          <button type="button" onClick={print} disabled={!loaded} className={buttonClass("default", true)}>🖨 Print</button>
          <a href={`${url}&download=1`} className={buttonClass("primary", true, "no-underline")}>⬇ Download PDF</a>
          {/* Phones often show no PDF inside a page: open it on its own. */}
          <a href={url} target="_blank" rel="noopener" className={buttonClass("ghost", true, "sm:hidden")}>Open</a>
          <button type="button" aria-label="Close" onClick={onClose}
            className="keep-round grid size-8 flex-none cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">✕</button>
        </div>
        <div className="relative flex-1 bg-sunken">
          {!loaded && <div className="absolute inset-0 grid place-items-center"><span className="flex flex-col items-center gap-2 text-sm text-muted"><Spinner />Making the PDF…</span></div>}
          <iframe ref={frame} src={url} title={title} onLoad={() => setLoaded(true)} className="size-full border-0" />
        </div>
      </div>
    </div>,
    document.body,
  );
}
