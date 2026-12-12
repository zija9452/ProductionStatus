"use client";

import { PendingLink } from "@/components/ui/PendingLink";
import { useState } from "react";
import { askArticleChange, decideArticle } from "@/app/(portal)/portal/[tab]/actions";
import { buttonClass } from "@/components/ui/Button";
import { Gallery } from "@/components/ui/Gallery";
import type { RequestDetail } from "@/lib/requests/queries";
import { ArticleAnswer, ChangeRequestBox, SelectedBar } from "./ArticleDecide";
import { ArticleWork } from "./ArticleRevisions";
import { articleVersion, customerVersion, lastSentRev } from "@/lib/domain/articles";
import { ProductCards } from "./ProductCards";
import type { ItemDocs } from "@/lib/requests/products";
import { Panel } from "./parts";
import { kindOf } from "@/lib/domain/history-kind";

/**
 * Article-wise mockup on the customer's page (spec 013; owner 2026-11-03: like the staff panel): each article card shows
 * its mockup first, with Approve / Request changes, and what the customer sent goes under "Your details & references".
 * Several waiting articles can be ticked and approved together.
 */
export function CustomerArticles({ r, docs }: { r: RequestDetail; docs: ItemDocs }) {
  const [picked, setPicked] = useState<string[]>([]);
  const waiting = r.items.filter((it) => it.stage === "client");
  const chosen = waiting.filter((it) => picked.includes(it.id));
  const answer = (ids: string[], decision: "ok" | "changes", note: string) => decideArticle({ code: r.code, itemIds: ids, decision, note });
  const work = (it: RequestDetail["items"][number]) => (
    <ArticleWork r={r} it={it} customer
      pick={waiting.length > 1 && it.stage === "client" ? { on: picked.includes(it.id), toggle: () => setPicked((x) => (x.includes(it.id) ? x.filter((y) => y !== it.id) : [...x, it.id])) } : undefined}
      actions={it.stage === "client" ? (
        <ArticleAnswer okLabel="✓ Approve" changesLabel="Request changes" placeholder="What should we change on this article?"
          rev={customerVersion(articleVersion(r.files, r.history, it.id, lastSentRev(r.history, it.id) ?? r.rev))}
          run={(decision, note) => answer([it.id], decision, note)} />
      ) : null}
      revActions={it.stage === "approved" ? (rev) => (
        // Approved (owner 2026-11-05): a change request for J&S to decide; the approval stays until then.
        <ChangeRequestBox rev={customerVersion(articleVersion(r.files, r.history, it.id, rev))}
          approved={customerVersion(articleVersion(r.files, r.history, it.id, it.approvedRev))} isApproved={rev === it.approvedRev}
          ordered={r.orderedItems.includes(it.id)}
          run={(kind, note) => askArticleChange({ code: r.code, itemId: it.id, rev, kind, note })} />
      ) : (rev) => {
        // Any Rev they were sent (owner 2026-11-05): ✓ it at any time; changes on it join the round.
        const v = customerVersion(articleVersion(r.files, r.history, it.id, rev));
        return (
          <ArticleAnswer okLabel={`✓ Approve Rev ${v}`} changesLabel={`Changes on Rev ${v}`} placeholder="What should we change?" rev={v}
            confirmOk={it.stage === "client" ? undefined : `Approve Rev ${v}? We stop working on the new mockup for this article.`}
            run={(decision, note) => decideArticle({ code: r.code, itemIds: [it.id], decision, note, rev })} />
        );
      }} />
  );
  return (
    <>
      <ProductCards items={r.items} files={r.files} docs={docs} work={work} detailsLabel="Your details & references"
        submittedOn={r.submittedAt} addedOn={Object.fromEntries(r.history.filter((h) => kindOf(h) === "article_added" && h.itemId).map((h) => [h.itemId!, h.at]))}
        startOpen={waiting.map((it) => it.id)} customerStage started={r.started} />
      <SelectedBar count={chosen.length} label="✓ Approve selected" onClear={() => setPicked([])}
        onRun={async () => { const res = await answer(chosen.map((it) => it.id), "ok", ""); if (res.ok) setPicked([]); }} />
      {/* A sample is not ordered by the customer (spec 020): J&S makes it. */}
      {!r.sample && r.items.some((it) => it.stage === "approved") && (
        <div><PendingLink href={`/portal/order/new?from=${encodeURIComponent(r.code)}`} className={buttonClass("primary")}>Place order with the approved articles</PendingLink></div>
      )}
    </>
  );
}

/** Customer side of the workflow: the mockup to approve (the buttons are in the chat), the approved mockup, and the alert when J&S asked a question. */
export function CustomerActions({ r }: { r: RequestDetail }) {
  const sent = r.files.filter((f) => f.scope === "mockup_rev" && f.rev === r.sentRev);

  if (r.type === "mockup" && r.articleWise) {
    return (
      <>
        {r.at === "client_q" && (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-bad bg-bad-soft px-4 py-3">
            <span className="text-sm"><b>J&S has a question for you.</b> Please answer so we can continue.</span>
            <a href="#conversation" className={buttonClass("primary", true)}>Reply</a>
          </div>
        )}
      </>
    );
  }

  return (
    <>
      {r.type === "mockup" && r.at === "client" && (
        <Panel>
          <h3>Your mockup is ready</h3>
          <Gallery files={sent} share />
          <a href="#conversation" className="w-fit text-sm font-semibold text-accent">Approve or request changes in the chat →</a>
        </Panel>
      )}

      {r.type === "mockup" && r.at === "done" && !r.sample && (
        <Panel sunk>
          <b>Mockup approved</b>
          <Gallery files={sent} share />
          <div><PendingLink href={`/portal/order/new?from=${encodeURIComponent(r.code)}`} className={buttonClass("primary")}>Place order from this mockup</PendingLink></div>
        </Panel>
      )}

      {r.at === "client_q" && (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-bad bg-bad-soft px-4 py-3">
          <span className="text-sm"><b>J&S has a question for you.</b> Please answer so we can continue.</span>
          <a href="#conversation" className={buttonClass("primary", true)}>Reply</a>
        </div>
      )}
    </>
  );
}
