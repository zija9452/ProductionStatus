"use client";

import { useState, type ReactNode } from "react";
import { SampleOrderDialog } from "@/components/work/SampleDecision";
import { itemTitle } from "@/lib/domain/request";
import { decideChangeRequest, reopenForCustomer, reviewArticles, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { ArticleAnswer, ChangeDecisionBox, ReopenButton, SelectedBar } from "@/components/requests/ArticleDecide";
import { ArticleWork } from "@/components/requests/ArticleRevisions";
import { Button } from "@/components/ui/Button";
import type { ChatFile } from "@/components/requests/chat";
import { Pill } from "@/components/ui/Pill";
import { useToast } from "@/components/ui/Toast";
import { canAssign, passingBack, stageChip } from "@/lib/domain/article-flow";
import { articlePictures, articleVersion } from "@/lib/domain/articles";
import { NET_ERROR } from "@/lib/domain/request";
import { AssignDialog } from "./AssignDialog";
import { OldDesignPictures } from "./OldDesignPictures";
import { SendIcon } from "./QuickForward";
import { PassOnDialog } from "./PassOnDialog";
import { dataOf, kindOf } from "@/lib/domain/history-kind";

type Item = StaffDetail["r"]["items"][number];

/**
 * What this staff member may answer on an article (owner 2026-10-28: each article on its own): the Incharge the
 * articles at "incharge", Admin those at "admin", and Admin the customer's phone answer on those at "client".
 */
export function articleTurn(d: StaffDetail, it: Item) {
  // Only articles the designer has made: the first hand-over (Forward, Assign) is still for the whole request.
  if (d.r.type !== "mockup" || !d.r.articleWise || !articlePictures(d.r.files, it.id, d.r.rev).length) return null;
  // Changes on their way down (owner 2026-10-28): only pass them on; the pictures are the old ones.
  if (passingBack(it) && ((d.role === "incharge" && it.stage === "incharge") || (d.role === "admin" && it.stage === "admin"))) {
    return {
      forCustomer: false, ok: null, many: null, changes: "Send Changes To...",
      hint: "Anything to add for them?",
    };
  }
  // The Filing Incharge answers only the articles sent to them (owner 2026-11-03); the Mockup Incharge all.
  if (d.role === "incharge" && it.stage === "incharge" && (d.dept !== "filing" || it.reviewDept === "filing")) {
    return { forCustomer: false, ok: "✓ Approve → Admin", changes: "↩ Changes", many: "✓ Approve selected → Admin", hint: "What should the designer change?" };
  }
  if (d.role === "admin" && it.stage === "admin") {
    return { forCustomer: false, ok: "Send to customer", changes: "↩ Changes", many: "Send selected to customer", hint: "What should the Incharge change?" };
  }
  // With the customer: nothing in the panel (owner 2026-11-03); Admin records their answer on "Customer approvals".
  return null;
}

/**
 * The Mockup Incharge may give this article to a designer (new) or change its designer (owner 2026-10-28). Admin too
 * (owner 2026-11-03): a new article to the Incharge or straight to a designer.
 */
export const assignable = (d: StaffDetail, it: Item) => (d.role === "incharge" || d.role === "admin") && d.r.type === "mockup" && !!d.r.articleWise
  && (d.designers.length > 0 || d.role === "admin")
  && canAssign({ stage: it.stage, hasPictures: articlePictures(d.r.files, it.id, d.r.rev).length > 0 }, d.role === "admin" ? "admin" : "incharge");

/** The chat message a send-back quotes, so the receiver can jump to the article's pictures. */
function quoteFor(d: StaffDetail, it: Item): string | null {
  const rev = articlePictures(d.r.files, it.id, d.r.rev)[0]?.rev ?? null;
  const h = [...d.r.history].reverse();
  if (d.role === "incharge") {
    const sub = h.find((x) => kindOf(x) === "rev_submitted" && dataOf(x).rev === rev);
    return sub ? `move:${sub.id}:${it.id}` : null;
  }
  const appr = h.find((x) => x.itemId === it.id && kindOf(x) === "approved_by_incharge");
  return appr ? `move:${appr.id}` : null;
}

/** Event the chat panel listens to: open this chat and start a reply to this message. */
export const CHAT_REPLY_EVENT = "staff-chat-reply";
export type ChatReplyAsk = { channel: string; peerId: string | null; msgId: string };

/** Admin's "Send to customer" in the theme colour with the send icon (owner 2026-11-07), like "Assign To...". */
// Theme orange for Admin and the Incharge too (owner 2026-11-13: no green approve buttons).
const sendLook = (d: StaffDetail) => (d.role === "admin" ? { okPrimary: true, okIcon: <SendIcon /> } : { okPrimary: true });

/** Runs ✓ / ↩ on articles, with a toast; refreshes the panel. */
function useAnswer(d: StaffDetail, onDone: () => void) {
  const toast = useToast();
  return async (ids: string[], decision: "ok" | "changes", note: string, forCustomer: boolean, replyTo: string | null = null) => {
    const res = await reviewArticles({ code: d.r.code, itemIds: ids, decision, note, forCustomer, replyTo })
      .catch(() => ({ ok: false as const, error: NET_ERROR }));
    if (res.ok) { toast(ids.length > 1 ? `${ids.length} articles done` : "Done"); onDone(); }
    return res;
  };
}

/**
 * The mockup article by article on the request panel, with this person's ✓ / ↩ on each article waiting for them and
 * "select several → ✓" (owner 2026-10-28).
 */
/**
 * The staff panel's article cards (owner 2026-11-03): each article's designer pictures with ✓ / ↩ go inside its card
 * (`work`), and `bar` answers the ticked ones together.
 */
export function usePanelWork(d: StaffDetail, onDone: () => void) {
  const answer = useAnswer(d, onDone);
  const [picked, setPicked] = useState<string[]>([]);
  const [sampleOrder, setSampleOrder] = useState<Item | null>(null);
  const turn = (it: Item) => articleTurn(d, it);
  const canOk = (it: Item) => !!turn(it)?.ok;
  const chosen = d.r.items.filter((it) => picked.includes(it.id) && canOk(it));
  const first = chosen[0] ? turn(chosen[0]) : null;
  const many = d.r.items.filter(canOk).length > 1;
  const buttons = (it: Item) => {
    // Approved articles (owner 2026-11-05): Admin answers a change request, or reopens the MR (also without one).
    const doReopen = async (note: string) => {
      const res = await reopenForCustomer({ code: d.r.code, itemId: it.id, note }).catch(() => ({ ok: false as const, error: NET_ERROR }));
      if (res.ok) onDone();
      return res;
    };
    if (d.role === "admin" && it.stage === "approved" && it.changeReqRev !== null && it.changeReqKind) {
      const ver = (rev: number | null) => articleVersion(d.r.files, d.r.history, it.id, rev);
      return (
        <ChangeDecisionBox kind={it.changeReqKind} rev={ver(it.changeReqRev)} approved={ver(it.approvedRev)} note={it.changeReqNote}
          ordered={d.r.orderedItems.includes(it.id)} reopen={doReopen}
          run={async (accept, note) => {
            const res = await decideChangeRequest({ code: d.r.code, itemId: it.id, accept, note }).catch(() => ({ ok: false as const, error: NET_ERROR }));
            if (res.ok) onDone();
            return res;
          }} />
      );
    }
    // A sample article approved without its order yet (spec 020): Admin places it.
    if (d.r.sample && d.role === "admin" && it.stage === "approved" && !d.r.orderedItems.includes(it.id)) {
      return (
        <div className="flex justify-end border-t border-line pt-2">
          <Button small variant="primary" onClick={() => setSampleOrder(it)}>Place sample order</Button>
        </div>
      );
    }
    const reopen = d.role === "admin" && it.stage === "approved" && d.r.articleWise
      ? <ReopenButton ordered={d.r.orderedItems.includes(it.id)} run={doReopen} /> : null;
    if (reopen) return reopen;
    const t = turn(it);
    if (t && !t.ok) return <PassOn d={d} it={it} label={t.changes} onDone={onDone} />;
    // ↩ opens a note box right here (owner 2026-11-07); nothing goes until "Send changes". Admin's ↩ opens the
    // "Send changes" pop-up instead, to choose the Incharge or a designer (owner 2026-11-10).
    // A sample (spec 020, owner 2026-12-12): Admin and Super Admin may also approve the design themselves, in the same row.
    // It asks the sample's sizes and fabric first (owner 2026-12-12): the order part is made with the approval.
    const approveSelf = d.r.sample && d.role === "admin" && it.stage === "admin" && t?.ok
      ? { label: "✓ Approve design", onClick: () => setSampleOrder(it) } : undefined;
    return t ? (
      <AdminChanges d={d} it={it} onDone={onDone} replyTo={quoteFor(d, it)}>{(popup) => (
        <ArticleAnswer okLabel={t.ok} changesLabel={t.changes} placeholder={t.hint} {...sendLook(d)} onChanges={popup} alsoOk={approveSelf}
          run={(decision, note) => answer([it.id], decision, note, t.forCustomer, decision === "changes" ? quoteFor(d, it) : null)} />
      )}</AdminChanges>
    ) : null;
  };
  const work = (it: Item) => !articlePictures(d.r.files, it.id, it.stage === "approved" ? it.approvedRev : d.r.rev).length ? null : (
    <ArticleWork r={d.r} it={it} actions={d.r.oldDesign && it.stage === "approved" && ["admin", "incharge", "designer"].includes(d.role)
      ? <>{buttons(it)}<OldDesignPictures d={d} it={it} onDone={onDone} /></> : buttons(it)}
      pick={many && canOk(it) ? { on: picked.includes(it.id), toggle: () => setPicked((x) => (x.includes(it.id) ? x.filter((y) => y !== it.id) : [...x, it.id])) } : undefined} />
  );
  const bar = (
    <SelectedBar count={chosen.length} onClear={() => setPicked([])} primary
      label={first?.many ?? undefined}
      onRun={first ? async () => {
        // One kind at a time (Admin may have articles to send and others to record for the customer).
        const same = chosen.filter((it) => turn(it)!.forCustomer === first.forCustomer).map((it) => it.id);
        const res = await answer(same, "ok", "", first.forCustomer);
        if (res.ok) setPicked([]);
      } : undefined} />
  );
  const dialog = sampleOrder && (
    <SampleOrderDialog code={d.r.code} itemId={sampleOrder.id} article={itemTitle(d.r.items, sampleOrder.id)} approved={sampleOrder.stage === "approved"}
      onClose={() => setSampleOrder(null)} onDone={onDone} />
  );
  return { work, bar: <>{bar}{dialog}</> };
}

/**
 * Under an article's pictures in a staff chat: where the article is now (on its current pictures only), and ✓ / ↩ when
 * it is waiting for this person in this chat (the Incharge in the designer chat, Admin in the Incharge chat).
 */
export function revisionExtra(d: StaffDetail, chat: string, onDone: () => void, onChanges?: (itemId: string) => void) {
  return function Extra(m: { id: string }, files: ChatFile[], reply: () => void): ReactNode {
    const pic = files.find((f) => f.scope === "mockup_rev" && f.itemId);
    const it = pic ? d.r.items.find((i) => i.id === pic.itemId) : undefined;
    if (!it || d.r.type !== "mockup" || !d.r.articleWise) return null;
    const current = articlePictures(d.r.files, it.id, d.r.rev)[0]?.rev === pic!.rev;
    if (!current) return null;
    const chip = stageChip(it.stage, it.designerId, it.designerId ? d.r.team.find((t) => t.id === it.designerId)?.name : null);
    const t = articleTurn(d, it);
    const here = t && !t.forCustomer && ((d.role === "incharge" && chat === "incharge_designer") || (d.role === "admin" && chat === "admin_incharge"));
    return <ChatAnswer key={m.id} d={d} it={it} chip={chip} turn={here ? t : null} onDone={onDone} onBack={reply}
      onChanges={onChanges ? () => { onChanges(it.id); reply(); } : undefined} />;
  };
}

function ChatAnswer({ d, it, chip, turn, onDone, onBack, onChanges }: {
  d: StaffDetail; it: Item; chip: ReturnType<typeof stageChip>; turn: ReturnType<typeof articleTurn>; onDone: () => void;
  /** The message box below replies to this article. */
  onBack: () => void;
  /**
   * ↩ Changes (owner 2026-11-07): nothing goes yet; the message box replies to this article, tagged, and the changes
   * go only when that message is sent.
   */
  onChanges?: () => void;
}) {
  const answer = useAnswer(d, onDone);
  return (
    <div className="flex flex-col gap-1 py-0.5">
      {chip && <span><Pill tone={chip.tone}>{chip.label}</Pill></span>}
      {turn && !turn.ok && <PassOn d={d} it={it} label={turn.changes} onDone={onDone} write={onBack} />}
      {turn?.ok && (
        <AdminChanges d={d} it={it} onDone={onDone} replyTo={quoteFor(d, it)}>{(popup) => (
          <ArticleAnswer okLabel={turn.ok!} changesLabel={turn.changes} placeholder={turn.hint} onChanges={popup ?? onChanges} {...sendLook(d)}
            run={(decision, note) => answer([it.id], decision, note, false, null)} />
        )}</AdminChanges>
      )}
    </div>
  );
}

/**
 * Select bar in a staff chat: ✓ the articles of the selected messages that wait for this person here (the Incharge in
 * the designer chat, Admin in the Incharge chat). Null where nothing can be answered.
 */
export function chatPickAction(d: StaffDetail, chat: string, onDone: () => void) {
  const here = (d.role === "incharge" && chat === "incharge_designer") || (d.role === "admin" && chat === "admin_incharge");
  if (!here || d.r.type !== "mockup" || !d.r.articleWise) return undefined;
  return {
    label: d.role === "admin" ? "Send selected to customer" : "✓ Approve selected → Admin",
    run: async (chosen: { files: ChatFile[] }[]) => {
      const ids = [...new Set(chosen.flatMap((c) => c.files.flatMap((f) => (f.scope === "mockup_rev" && f.itemId ? [f.itemId] : []))))]
        .filter((id) => { const it = d.r.items.find((i) => i.id === id); const t = it && articleTurn(d, it); return !!t?.ok && !t.forCustomer; });
      if (!ids.length) return false;
      const res = await reviewArticles({ code: d.r.code, itemIds: ids, decision: "ok", note: "" }).catch(() => ({ ok: false as const }));
      if (res.ok) onDone();
      return res.ok;
    },
  };
}

/** Articles not given to a designer yet: with the Incharge and no pictures. */
export const unassigned = (d: StaffDetail) => d.r.type === "mockup" && d.r.articleWise
  ? d.r.items.filter((it) => it.stage === "incharge" && !articlePictures(d.r.files, it.id, d.r.rev).length).length : 0;

/** Next to the panel title for the Incharge: "2 articles not assigned"; nothing once all are assigned. */
export function UnassignedBadge({ d }: { d: StaffDetail }) {
  const n = d.role === "incharge" ? unassigned(d) : 0;
  return n ? <Pill tone="bad">{n} article{n > 1 ? "s" : ""} not assigned</Pill> : null;
}

/**
 * The Incharge's "Assign to…" on the article cards, one article at a time (owner 2026-10-28). Articles with a designer
 * show who has them and "↻ Change designer" until their pictures come.
 */
export function useAssignCards(d: StaffDetail, onDone: () => void) {
  const [assigning, setAssigning] = useState<string[] | null>(null);
  const on = d.r.items.some((it) => assignable(d, it));
  const actions = (it: Item) => {
    const who = it.designerId ? d.r.team.find((t) => t.id === it.designerId)?.name : null;
    if (!assignable(d, it)) return who && d.role !== "designer" ? <span className="text-xs text-muted">👤 {who}</span> : null;
    // Owner 2026-12-12: not assigned → "Assign To…" on the bar, "Not assigned yet" here; assigned → "👤 With <name>"
    // on the bar, "↻ Change designer" here.
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-md bg-sunken px-2.5 py-1.5 text-xs">
        {who ? <Button small onClick={() => setAssigning([it.id])}>↻ Change designer</Button>
          : d.role === "admin" ? <span className="text-muted">Goes to the Mockup Incharge, or straight to a designer</span> : <b className="text-bad">Not assigned yet</b>}
      </div>
    );
  };
  const headAction = (it: Item) => {
    if (!assignable(d, it)) return null;
    const who = it.designerId ? d.r.team.find((t) => t.id === it.designerId)?.name : null;
    return who ? <span className="text-xs">👤 With <b>{who}</b></span>
      : <Button small variant="primary" onClick={() => setAssigning([it.id])}><SendIcon /> Assign To...</Button>;
  };
  const extra = assigning && <AssignDialog d={d} itemIds={assigning} onClose={() => setAssigning(null)} onDone={onDone} />;
  return { on, actions, headAction, extra };
}

/**
 * Admin's ↩ Changes on new pictures (owner 2026-11-10): the same "Send changes" pop-up the Incharge gets when changes
 * come down, with To (the Mockup Incharge or any designer) and a note. Others get no pop-up (`popup` undefined).
 */
function AdminChanges({ d, it, onDone, replyTo, children }: {
  d: StaffDetail; it: Item; onDone: () => void; replyTo: string | null; children: (popup: (() => void) | undefined) => ReactNode;
}) {
  const [open, setOpen] = useState(false);
  if (d.role !== "admin") return <>{children(undefined)}</>;
  return (
    <>
      {open && <PassOnDialog d={d} it={it} replyTo={replyTo} fresh onClose={() => setOpen(false)} onDone={onDone} />}
      {children(() => setOpen(true))}
    </>
  );
}

/** "↩ Send changes to …" for changes on their way to the designer: opens the pop-up (owner 2026-10-28). */
function PassOn({ d, it, label, onDone, write }: {
  d: StaffDetail; it: Item; label: string; onDone: () => void;
  /** In a chat: write it in the message box instead, as a reply tagged with the article. */
  write?: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-2">
      {open && <PassOnDialog d={d} it={it} onClose={() => setOpen(false)} onDone={onDone} />}
      {write && <Button small onClick={write}>✍ Write changes</Button>}
      {/* Admin and Incharge (owner 2026-11-07): theme colour and the send icon, like "Assign To...". */}
      <Button small variant="primary" onClick={() => setOpen(true)}><SendIcon /> {label}</Button>
    </div>
  );
}
