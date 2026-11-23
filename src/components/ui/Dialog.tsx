"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { createPortal } from "react-dom";

/**
 * The one pop-up look of the app (owner 2026-11-10: pop-ups looked different). Same width, corners, padding, title and ✕
 * everywhere; ✕, Esc or a click outside closes it; long content scrolls inside. `wide` for a pop-up with a form grid.
 * Buttons go last in the body, in `<div className="flex justify-end gap-2">`.
 */
export function Dialog({ title, label, onClose, children, wide = false }: {
  title: ReactNode;
  /** For screen readers when the title is not plain text. */
  label?: string;
  onClose: () => void;
  children: ReactNode;
  /** true: a form grid; "xl": a roomy step-by-step pop-up (owner 2026-11-21: Generate report). */
  wide?: boolean | "xl";
}) {
  // Closes only when the press also began outside (owner 2026-11-20): selecting text inside and letting go outside
  // made a click on the backdrop and closed it.
  const downOutside = useRef(false);
  useEffect(() => {
    // Esc already used inside (a dropdown closing its list) does not close the pop-up too.
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape" && !e.defaultPrevented) onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={label ?? (typeof title === "string" ? title : undefined)}
      className="fixed inset-0 z-[90] grid place-items-center bg-black/50 p-4"
      onPointerDown={(e) => { downOutside.current = e.target === e.currentTarget; }}
      onClick={(e) => { if (e.target === e.currentTarget && downOutside.current) onClose(); downOutside.current = false; }}>
      <div className={`flex max-h-[90vh] ${wide === "xl" ? "w-[min(880px,100%)] gap-5 px-7 pt-6 max-sm:px-4" : wide ? "w-[min(720px,100%)] gap-3 p-4" : "w-[min(460px,100%)] gap-3 p-4"} flex-col overflow-y-auto rounded-md border border-line bg-surface shadow-xl`}>
        <div className="flex items-start justify-between gap-2">
          <h2 className={`m-0 font-bold ${wide === "xl" ? "text-xl" : "text-base"}`}>{title}</h2>
          <button type="button" aria-label="Close" onClick={onClose}
            className="keep-round -mt-1 -mr-1 grid size-8 flex-none cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">✕</button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
