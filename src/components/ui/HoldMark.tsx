/**
 * A big watermark over an article's picture while its design is not approved (014, owner 2026-11-06): the order part
 * waits on hold, so the picture must never be taken for the final design. Put inside a `relative` picture box.
 */
export function HoldMark({ small = false }: { small?: boolean }) {
  return (
    <span aria-label="On hold, mockup not approved yet"
      className="pointer-events-none absolute inset-0 z-[1] grid place-items-center overflow-hidden bg-surface/35">
      <span className={`-rotate-[24deg] border-2 border-warn bg-surface/80 text-center font-display font-extrabold uppercase leading-tight tracking-[.06em] text-warn ${small ? "px-1 py-0.5 text-[9px]" : "px-3 py-1.5 text-lg"}`}>
        On hold<br /><span className={small ? "text-[7px]" : "text-[11px]"}>Mockup not approved yet</span>
      </span>
    </span>
  );
}
