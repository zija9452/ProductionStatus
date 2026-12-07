"use client";

import type { ReactNode } from "react";
import { Gallery } from "@/components/ui/Gallery";
import { Pill } from "@/components/ui/Pill";
import { SharePhotos, sharePhotos } from "@/components/ui/ShareButton";
import { stageChip } from "@/lib/domain/article-flow";
import { articlePictures, articleVersion, customerVersion, isReplaced, lastSentRev } from "@/lib/domain/articles";
import { itemTitle } from "@/lib/domain/request";
import type { RequestDetail } from "@/lib/requests/queries";
import { kindOf } from "@/lib/domain/history-kind";

type Item = RequestDetail["items"][number];

/** Where an article is, as the customer sees it: waiting for them, approved, or still being designed. */
const CUSTOMER_CHIP = {
  client: { label: "Waiting for your answer", tone: "new" as const },
  approved: { label: "✓ Approved", tone: "ok" as const },
};

/**
 * One article's designer pictures inside its card (owner 2026-11-03: in the staff panel the designer's work shows
 * first on each article; the customer's details go under a link): Rev, designer, the last change asked, the pictures
 * (main first) and the buttons. Null before the designer's first pictures.
 */
export function ArticleWork({ r, it, actions, pick, customer = false, revActions }: {
  r: RequestDetail; it: Item; actions?: ReactNode;
  /** Buttons inside each revision of "Earlier revisions" (the customer: ✓ / changes on that Rev). */
  revActions?: (rev: number) => ReactNode;
  /** A tick box when several articles can be answered together. */
  pick?: { on: boolean; toggle: () => void };
  /** The customer's page (owner 2026-11-03): only articles J&S sent them, whole Rev numbers, no team names or notes. */
  customer?: boolean;
}) {
  const shown = !customer || it.stage === "client" || it.stage === "approved";
  // The customer sees what they were sent (owner 2026-11-05: after a reopen, newer pictures may not be sent).
  const upto = it.stage === "approved" ? it.approvedRev : customer ? lastSentRev(r.history, it.id) ?? r.rev : r.rev;
  const files = shown ? articlePictures(r.files, it.id, upto) : [];
  // Back in design after the customer's changes: the mockups they were sent stay in their history (owner 2026-11-05).
  if (customer && !shown) return <ArticleHistory r={r} it={it} customer except={null} revActions={revActions} />;
  if (!files.length) return null;
  const v = articleVersion(r.files, r.history, it.id, upto);
  const own = customer ? customerVersion(v) : v;
  const designer = !customer && it.designerId ? r.team.find((t) => t.id === it.designerId)?.name : null;
  // Changes on an earlier Rev than the latest (owner 2026-11-04).
  const base = !customer && it.baseRev ? articleVersion(r.files, r.history, it.id, it.baseRev) : null;
  // The customer's status is on the article's bar (ProductCards); here only "by phone" on an approval Admin recorded.
  const chip = customer && it.stage === "approved" && it.approvedBy === "admin" ? { label: "Approved by phone", tone: "ok" as const } : null;
  return (
    <div className={`flex flex-col gap-2 rounded-lg border p-2.5 max-sm:p-1.5 ${it.stage === "approved" ? "border-ok bg-ok-soft/40" : pick?.on ? "border-brand ring-1 ring-brand" : "border-line bg-sunken/40"}`}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {pick && (
          <input type="checkbox" aria-label={`Select ${itemTitle(r.items, it.id)}`} checked={pick.on} onChange={pick.toggle} className="size-4 accent-[var(--brand)]" />
        )}
        <b className="font-mono text-[11px] uppercase tracking-[.08em] text-muted">{customer ? "Your mockup" : "Designer's mockup"}</b>
        {own && <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold text-muted">Rev {own}</span>}
        {designer && <span className="text-muted">👤 {designer}</span>}
        {chip && <Pill tone={chip.tone}>{chip.label}</Pill>}
      </div>
      {!customer && it.stageNoteBy && (
        <p className="m-0 rounded-md bg-bad-soft px-2.5 py-1.5 text-sm whitespace-pre-wrap">
          <b className="text-xs">↩ {it.stageNoteBy === "customer" ? "Customer" : it.stageNoteBy === "admin" ? "Admin" : "Incharge"} asked for changes{base ?? own ? ` on Rev ${base ?? own}` : ""}{it.stageNote ? ":" : ""}</b> {it.stageNote}
        </p>
      )}
      {/* A change request waits for J&S (owner 2026-11-05); the approval stays until then. */}
      {customer && it.stage === "approved" && it.changeReqRev !== null && (
        <p className="m-0 rounded-md bg-warn-soft px-2.5 py-1.5 text-xs">
          <b>Change requested</b> · {it.changeReqKind === "approve" ? "approve" : "changes on"} Rev {customerVersion(articleVersion(r.files, r.history, it.id, it.changeReqRev))} · waiting for J&amp;S
        </p>
      )}
      {/* The customer's Share sits in the answer row, left of Request changes (owner 2026-12-07); under the pictures when there is none. */}
      <Gallery files={files} share={customer && !actions} />
      {customer ? <SharePhotos value={sharePhotos(files)}>{actions}</SharePhotos> : actions}
      {/* Approved: every revision stays in the sequence, the approved one too (owner 2026-11-05). */}
      <ArticleHistory r={r} it={it} customer={customer} except={it.stage === "approved" ? null : files[0]?.rev ?? null} revActions={revActions} />
    </div>
  );
}

const WHO_ASKED = (a: string, from: string) => (a.startsWith("Customer requested changes") ? "Customer" : from);
const day = (d: Date | string) => new Date(d).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short" });

/**
 * "Revision history" under an article's mockup (owner 2026-11-04): every earlier revision with its pictures, who made it
 * and when, the changes it was made for, and what happened to it. The customer sees only the revisions sent to them
 * (whole numbers) and their own words. Closed by default; hidden with one revision. Opened, each revision is its own
 * group to open (owner 2026-11-05: tabs get crowded at 8-10 revisions), newest first, all closed.
 */
export function ArticleHistory({ r, it, customer = false, except, revActions }: {
  r: RequestDetail; it: Item; customer?: boolean;
  /** The revision shown above as the current mockup (left out here); null = list them all. */
  except: number | null;
  revActions?: (rev: number) => ReactNode;
}) {
  // Pictures an internal back replaced are gone (owner 2026-11-12): only the Revs that still have them.
  const revs = [...new Set(r.files.filter((f) => f.scope === "mockup_rev" && f.itemId === it.id && f.rev !== null && f.rev <= r.rev && !isReplaced(f))
    .map((f) => f.rev!))].sort((a, b) => b - a);
  const rows = r.history.filter((h) => h.itemId === it.id);
  const sent = (rev: number) => rows.some((h) => h.rev === rev && kindOf(h) === "sent_to_customer");
  // Newer revisions stay listed after an older one was approved (owner 2026-11-05).
  const list = (customer ? revs.filter(sent) : revs).filter((rev) => rev !== except);
  if (!list.length) return null;
  return (
    <details className="group rounded-md border border-line bg-surface">
      <summary className="cursor-pointer list-none px-2.5 py-1.5 text-xs font-semibold text-muted max-sm:px-2">
        <span className="group-open:hidden">▶</span><span className="hidden group-open:inline">▼</span> Earlier revisions ({list.length})
      </summary>
      <ol className="m-0 flex list-none flex-col gap-1.5 p-2.5 pt-0 max-sm:p-1.5 max-sm:pt-0">
        {list.map((rev) => {
          const pics = articlePictures(r.files, it.id, rev).filter((f) => f.rev === rev);
          const v = articleVersion(r.files, r.history, it.id, rev);
          const own = customer ? customerVersion(v) : v;
          const fresh = pics.find((f) => f.uploadedBy) ?? pics[0];
          const by = !customer && fresh?.uploadedBy ? r.team.find((t) => t.id === fresh.uploadedBy)?.name : null;
          // What became of it: the last answer on these pictures.
          // Changes on an earlier Rev than the one current then belong to that Rev (owner 2026-11-04).
          const after = rows.filter((h) => (h.baseRev ?? h.rev) === rev);
          const changes = after.filter((h) => h.note && (kindOf(h) === "customer_changes" || (!customer && kindOf(h) === "sent_back")));
          // Only one Rev is approved at a time (owner 2026-11-05): the current approval, not an older "Approved" row.
          const approvedHere = it.stage === "approved" && it.approvedRev === rev;
          const ok = approvedHere;
          const outcome = ok ? "✓ Approved" : changes.length ? "↩ Changes asked" : after.some((h) => kindOf(h) === "sent_to_customer") ? "Sent to customer" : null;
          return (
            <li key={rev}>
              {/* The approved one: light green with "✓ Approved" on the right (owner 2026-11-05). */}
              <details className={`group/rev rounded-md border ${approvedHere ? "border-ok bg-ok-soft" : "border-line bg-sunken/40"}`}>
              <summary className="flex cursor-pointer list-none flex-wrap items-center gap-2 px-2.5 py-1.5 text-xs max-sm:gap-1.5 max-sm:px-2">
                <span className="text-muted"><span className="group-open/rev:hidden">▶</span><span className="hidden group-open/rev:inline">▼</span></span>
                <span className="rounded bg-surface px-2 py-0.5 font-mono text-[11px] font-semibold">Rev {own}</span>
                {fresh && <span className="text-muted">{day(fresh.createdAt)}{by ? ` · ${by}` : ""}</span>}
                {outcome && <span className="ml-auto"><Pill tone={ok ? "ok" : changes.length ? "bad" : "new"}>{outcome}</Pill></span>}
              </summary>
              <div className="flex flex-col gap-1.5 px-2.5 pb-2.5 max-sm:px-1.5 max-sm:pb-1.5">
              <Gallery files={pics} share={customer && !revActions} />
              {(customer ? changes.filter((h) => kindOf(h) === "customer_changes") : changes).map((h) => (
                <p key={h.id} className="m-0 rounded-md bg-bad-soft px-2.5 py-1.5 text-xs whitespace-pre-wrap">
                  <b>↩ {customer ? "You" : WHO_ASKED(h.action, h.fromLabel)}:</b> {h.note}
                </p>
              ))}
              {customer ? <SharePhotos value={sharePhotos(pics)}>{revActions?.(rev)}</SharePhotos> : revActions?.(rev)}
              </div>
              </details>
            </li>
          );
        })}
      </ol>
    </details>
  );
}

/**
 * A mockup article by article (spec 013, each article on its own): its current pictures under "Article N · Jersey ·
 * Home", its own Rev, where it is now and the last change asked. Customers only see articles J&S has sent them.
 * `select` adds a tick box to articles that can be answered together; `actions` adds per-article buttons.
 */
export function ArticleRevisions({ r, customer = false, select, actions }: {
  r: RequestDetail; customer?: boolean;
  select?: { picked: string[]; toggle: (id: string) => void; can: (it: Item) => boolean };
  actions?: (it: Item) => ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      {r.items.map((it, idx) => {
        const st = it.stage;
        const shown = !customer || st === "client" || st === "approved";
        const upto = st === "approved" ? it.approvedRev : r.rev;
        const files = shown ? articlePictures(r.files, it.id, upto) : [];
        // One number per customer round (owner 2026-11-12: no 1.1 / 1.2 for the team's redos).
        const own = customer ? customerVersion(articleVersion(r.files, r.history, it.id, upto)) : articleVersion(r.files, r.history, it.id, upto);
        // With the Incharge before any picture = not given to a designer yet (owner 2026-10-28).
        const waiting = st === "incharge" && !articlePictures(r.files, it.id, r.rev).length;
        const chip = customer ? (st === "client" || st === "approved" ? CUSTOMER_CHIP[st] : { label: "In design", tone: "prog" as const })
          : waiting ? { label: "Not assigned yet", tone: "bad" as const } : stageChip(st);
        const designer = !customer && it.designerId ? r.team.find((t) => t.id === it.designerId)?.name : null;
        const canPick = !!select?.can(it);
        return (
          <section key={it.id} aria-label={itemTitle(r.items, it.id)}
            className={`flex flex-col gap-2 rounded-lg border p-3 ${st === "approved" ? "border-ok bg-ok-soft/40" : select?.picked.includes(it.id) ? "border-brand ring-1 ring-brand" : "border-line"}`}>
            <div className="flex flex-wrap items-start justify-between gap-2">
              <label className={`flex items-start gap-2 ${canPick ? "cursor-pointer" : ""}`}>
                {canPick && (
                  <input type="checkbox" aria-label={`Select ${itemTitle(r.items, it.id)}`} checked={select!.picked.includes(it.id)}
                    onChange={() => select!.toggle(it.id)} className="mt-1 size-4 accent-[var(--brand)]" />
                )}
                <span className="flex flex-col">
                  <span className="font-mono text-[10.5px] font-semibold uppercase tracking-[.1em] text-muted">Article {idx + 1}</span>
                  <b className="font-display text-lg uppercase tracking-[.02em]">{itemTitle(r.items, it.id)}</b>
                  {it.neckStyle && <span className="text-xs text-muted">{it.neckStyle}</span>}
                  {designer && <span className="text-xs text-muted">👤 {designer}</span>}
                </span>
              </label>
              <span className="flex flex-wrap items-center gap-1.5">
                {own && shown && <span className="rounded bg-sunken px-2 py-0.5 font-mono text-[11px] font-semibold text-muted">Rev {own}</span>}
                {chip && <Pill tone={chip.tone}>{chip.label}{st === "approved" && it.approvedBy === "admin" ? " · by phone" : ""}</Pill>}
              </span>
            </div>
            {!customer && it.stageNoteBy && (
              <p className="m-0 rounded-md bg-bad-soft px-2.5 py-1.5 text-sm whitespace-pre-wrap">
                <b className="text-xs">↩ {it.stageNoteBy === "customer" ? "Customer" : it.stageNoteBy === "admin" ? "Admin" : "Incharge"} asked for changes{own ? ` on Rev ${own}` : ""}{it.stageNote ? ":" : ""}</b> {it.stageNote}
              </p>
            )}
            {shown
              ? (files.length ? <Gallery files={files} share={customer} /> : <p className="m-0 text-xs text-muted">No picture yet.</p>)
              : <p className="m-0 text-xs text-muted">We are working on this article. You will see it here when it is ready.</p>}
            {actions?.(it)}
          </section>
        );
      })}
    </div>
  );
}
