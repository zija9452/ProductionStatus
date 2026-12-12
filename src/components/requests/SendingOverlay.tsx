/** Covers a wizard while its request is sent and the request's page opens (owner 2026-10-27: no empty form flash). */
export function SendingOverlay({ text = "Sending your request…" }: { text?: string }) {
  return (
    <div role="status" aria-live="polite" className="fixed inset-0 z-[80] grid place-items-center bg-bg/70 backdrop-blur-[2px]">
      <div className="flex items-center gap-3 rounded-md border border-line bg-surface px-5 py-4 shadow-lg">
        <span aria-hidden className="keep-round size-5 animate-spin rounded-full border-2 border-line border-t-brand" />
        <b className="text-sm">{text}</b>
      </div>
    </div>
  );
}
