/** Round spinner in the theme orange (owner 2026-12-12: round everywhere; keep-round beats the no-rounding rule), no box or text. */
export const Spinner = ({ className = "size-10" }: { className?: string }) => (
  <span role="status" aria-label="Loading" className={`keep-round inline-block animate-spin rounded-full border-4 border-brand/25 border-t-brand ${className}`} />
);

/**
 * A page loading (owner 2026-12-12): the round spinner in the middle of the content area (beside the sidebar, not
 * the whole screen), no text. Fills the page area (main is position: relative).
 */
export const PageSpinner = () => (
  <div className="pointer-events-none absolute inset-0 grid place-items-center"><Spinner /></div>
);

/**
 * A list loading, like the EuropeanSports app (owner 2026-10-29): grey blocks pulsing where the toolbar and the table
 * will be.
 */
export function ListSkeleton({ rows = 8, toolbar = true }: { rows?: number; toolbar?: boolean }) {
  return (
    <div role="status" aria-label="Loading" className="flex animate-pulse flex-col gap-3">
      {toolbar && (
        <div className="flex gap-2.5">
          <div className="h-10 w-28 rounded-md bg-sunken" />
          <div className="h-10 w-24 rounded-md bg-sunken" />
        </div>
      )}
      <div className="overflow-hidden">
        <div className="h-11 border-b border-line bg-sunken" />
        {Array.from({ length: rows }, (_, i) => (
          <div key={i} className="flex items-center gap-4 border-b border-line px-3 py-3.5 last:border-b-0">
            <div className="h-3.5 w-8 rounded bg-sunken" />
            <div className="h-3.5 flex-[2] rounded bg-sunken" />
            <div className="h-3.5 flex-[3] rounded bg-sunken" />
            <div className="h-3.5 w-16 rounded bg-sunken" />
          </div>
        ))}
      </div>
    </div>
  );
}
