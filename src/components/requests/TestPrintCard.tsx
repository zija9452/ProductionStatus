"use client";

import { customerAction } from "@/app/(portal)/portal/[tab]/actions";
import { ArticleAnswer } from "@/components/requests/ArticleDecide";
import { Gallery } from "@/components/ui/Gallery";
import { Pill } from "@/components/ui/Pill";
import { SharePhotos, sharePhotos } from "@/components/ui/ShareButton";
import { testPrintRounds, tpApproved, tpChangePending, tpPhotos, type TestPrintRound } from "@/lib/domain/order-flow";
import { NET_ERROR } from "@/lib/domain/request";
import type { RequestDetail } from "@/lib/requests/queries";

const day = (d: Date | string) => new Date(d).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short" });

/**
 * The customer's test print in its own section under the article's card (owner 2026-11-06 / 2026-11-13: like "Your mockup" — the same block,
 * gallery, Rev chip, ✓ Approve / Request changes, and "Earlier revisions" with each TP Rev's photos and answer).
 * Shows only TP Revs J&S sent them. Only the newest Rev is answered (✓ Approve / Request changes); the revisions
 * are only to look at (owner 2026-11-16).
 */
export function TestPrintWork({ r }: { r: RequestDetail }) {
  const rounds = testPrintRounds(r.history).filter((t) => t.toCustomerAt && tpPhotos(r.files, t.n).length);
  const approvedRound = tpApproved(rounds);
  const cur = approvedRound ?? rounds.at(-1);
  if (!cur) return null;
  // Changes asked on the newest (owner 2026-11-11: plain "Rev 2" read like the order's): say they are test prints.
  if (cur.result === "changes") {
    return (
      <section aria-label="Your test print" className="flex flex-col gap-2">
        <h3 className="m-0 font-display text-lg uppercase tracking-[.02em]">Your test print</h3>
        <div className="border border-line bg-surface p-3"><EarlierRevisions r={r} list={[...rounds].reverse()} /></div>
      </section>
    );
  }
  const approved = cur.result === "approved";
  const deciding = r.at === "client" && r.testPrint === "customer" && !cur.result;
  const pending = approved ? tpChangePending(r.history) : null;
  const files = tpPhotos(r.files, cur.n);
  // Approved: every Rev stays in the list, the approved one too, green with ✓ Approved (like a mockup).
  const earlier = (approved ? [...rounds] : rounds.filter((t) => t.n !== cur.n)).reverse();
  const say = deciding ? "We printed one size as a sample. Check the photos, then approve it and we print all sizes, or ask for changes."
    : approved ? "Approved. All sizes go to production."
    : "J&S is working on it.";
  // The same block as an approved mockup's "Your mockup" (owner 2026-11-13): small heading with the Rev chip, the
  // pictures as a gallery, light green once approved; the answer and the revisions under it.
  return (
    <section aria-label="Your test print" className={`flex flex-col gap-2 rounded-lg border p-2.5 max-sm:p-1.5 ${approved ? "border-ok bg-ok-soft/40" : deciding ? "border-brand ring-1 ring-brand" : "border-line bg-sunken/40"}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <b className="font-mono text-[11px] uppercase tracking-[.08em] text-muted">Your test print</b>
        <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-muted">Rev {cur.n}</span>
        {approved && <Pill tone="ok">✓ Approved{cur.by === "Admin" ? " by phone" : ""}</Pill>}
        {deciding && <Pill tone="new">Waiting for your approval</Pill>}
      </div>
      {/* A change asked after approval waits for J&S (like a mockup's); the approval stays until then. */}
      {pending && (
        <p className="m-0 rounded-md bg-warn-soft px-2.5 py-1.5 text-xs">
          <b>Change requested</b> · {pending.kind === "approve" ? "approve" : "changes on"} Rev {pending.n ?? cur.n} · waiting for J&amp;S{pending.note ? ` · ${pending.note}` : ""}
        </p>
      )}
      {deciding && <p className="m-0 text-sm">{say}</p>}
      {/* Share on the left of Request changes while they decide (owner 2026-12-07); under the pictures otherwise. */}
      <Gallery files={files} share={!deciding} />
      {deciding && (
        <SharePhotos value={sharePhotos(files)}>
        <ArticleAnswer okLabel="✓ Approve" changesLabel="Request changes" placeholder="What should we change on the test print?" rev={String(cur.n)}
          run={(decision, note) => customerAction({ code: r.code, action: decision === "ok" ? "c_approve" : "c_changes", note })
            .catch(() => ({ ok: false as const, error: NET_ERROR }))} />
        </SharePhotos>
      )}
      {/* The revisions are only to look at (owner 2026-11-16): no approve or changes there; only the newest Rev is answered. */}
      {earlier.length > 0 && <EarlierRevisions r={r} list={earlier} />}
    </section>
  );
}

/** "Earlier revisions (n)", as on a mockup article: each TP Rev opens with its date, photos, outcome and their words. */
function EarlierRevisions({ r, list }: { r: RequestDetail; list: TestPrintRound[] }) {
  return (
    <details className="group rounded-md border border-line bg-surface">
      <summary className="cursor-pointer list-none px-2.5 py-1.5 text-xs font-semibold text-muted max-sm:px-2">
        <span className="group-open:hidden">▶</span><span className="hidden group-open:inline">▼</span> Test print revisions ({list.length})
      </summary>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-2.5 pt-0 max-sm:p-1.5 max-sm:pt-0">
        {list.map((t) => (
          <li key={t.n}>
            <details className={`group/rev rounded-md border ${t.result === "approved" ? "border-ok bg-ok-soft" : "border-line bg-sunken/40"}`}>
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-2.5 py-1.5 text-xs max-sm:gap-1.5 max-sm:px-2">
                <span className="text-muted"><span className="group-open/rev:hidden">▶</span><span className="hidden group-open/rev:inline">▼</span></span>
                <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold">Rev {t.n}</span>
                <span className="text-muted">{day(t.toCustomerAt!)}</span>
                <span className="ml-auto"><Pill tone={t.result === "changes" ? "bad" : t.result === "approved" ? "ok" : "new"}>
                  {t.result === "changes" ? "↩ Changes asked" : t.result === "approved" ? "✓ Approved" : "Sent to you"}</Pill></span>
              </summary>
              <div className="flex flex-col gap-1.5 px-2.5 pb-2.5 max-sm:px-1.5 max-sm:pb-1.5">
                {/* The same as a mockup's earlier revision (owner 2026-11-13): the pictures as a gallery. */}
                <Gallery files={tpPhotos(r.files, t.n)} share />
                {t.note && <p className="m-0 rounded-md bg-bad-soft px-2.5 py-1.5 text-xs whitespace-pre-wrap"><b>↩ You:</b> {t.note}</p>}
              </div>
            </details>
          </li>
        ))}
      </ol>
    </details>
  );
}
