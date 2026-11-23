/** Zoom-in on a small dark glass chip at a picture's bottom left, clear on any picture (owner 2026-11-06). */
export function ZoomButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" aria-label={label} title="View picture" onClick={onClick}
      className="absolute bottom-1.5 left-1.5 z-[2] grid size-7 cursor-pointer place-items-center border-0 bg-black/55 p-0 text-white backdrop-blur-sm hover:bg-black/75">
      <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
        <path d="M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-4.35-4.35M11 8v6M8 11h6" />
      </svg>
    </button>
  );
}
