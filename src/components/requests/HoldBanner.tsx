"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { cancelHeldPart } from "@/app/(staff)/app/work-actions";
import { confirmWithNote } from "@/components/ui/alerts";

type Hold = { mrCode: string; n: number; article: string; with: string };

/**
 * A held order part's banner (014, owner 2026-11-06): why it waits and where its design is, with a link to the MR.
 * Staff: "Open MR →", and for Admin "Cancel this part" (note required). Customer: "Review design →".
 */
export function HoldBanner({ hold, code, staff = false, canCancel = false, onDone }: {
  hold: Hold; code: string; staff?: boolean; canCancel?: boolean; onDone?: () => void;
}) {
  const router = useRouter();
  const mrHref = staff ? `/app/mockups?open=${encodeURIComponent(hold.mrCode)}` : `/portal/mockup/${encodeURIComponent(hold.mrCode)}`;
  const cancel = async () => {
    const ok = await confirmWithNote(`Cancel ${code}?`, "Only this article is cancelled; the order's other articles go on. The customer sees why.", "Yes, cancel it",
      (note) => cancelHeldPart({ code, note }));
    if (ok) { onDone?.(); router.refresh(); }
  };
  return (
    <div role="status" className="flex flex-wrap items-center gap-x-4 gap-y-2 border-l-[3px] border-warn bg-warn-soft px-3 py-2.5 text-sm">
      <span className="min-w-0 flex-1">
        <b>⏳ On hold · the design is not approved yet</b>
        <span className="block text-xs text-muted">{hold.mrCode} · A{hold.n} ({hold.article}) · {hold.with}</span>
      </span>
      <Link href={mrHref} className="text-[13px] font-semibold text-accent">{staff ? `Open ${hold.mrCode} →` : "Review design →"}</Link>
      {canCancel && (
        <button type="button" onClick={cancel} className="cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-bad hover:underline">Cancel this article</button>
      )}
    </div>
  );
}
