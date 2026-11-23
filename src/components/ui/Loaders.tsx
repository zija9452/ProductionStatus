/** Square spinner in the theme yellow (owner 2026-11-13: the box-shaped one), no box or text (owner 2026-10-29). */
export const Spinner = ({ className = "size-10" }: { className?: string }) => (
  <span role="status" aria-label="Loading" className={`inline-block animate-spin border-4 border-brand/25 border-t-brand ${className}`} />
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
