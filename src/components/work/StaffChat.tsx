"use client";

import { useState } from "react";
import { createStaffMessageUpload, markAdminDesignerHandled, markDesignerMessageHandled, markHandled, reviewArticles, sendStaffMessage, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { ChatIcon, Composer, movesAsMessages, QuoteBox, Thread, type Quote, type Look, type Msg } from "@/components/requests/chat";
import { Button } from "@/components/ui/Button";
import { Field, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { buttonMoves, inChat, moveChannel, sendsBackToDesigner, type Channel } from "@/lib/domain/channels";
import { MoveButtons, useRunMove, type Move } from "./ChatMoves";
import { DesignerOptions } from "./AssignDialog";
import { ForwardDialog, type ForwardItem } from "./ForwardDialog";
import { articleTurn, chatPickAction, revisionExtra } from "./RevisionReview";
import { CHAT_KINDS, kindOf } from "@/lib/domain/history-kind";
import { cardOf, ConfirmationCard } from "./ConfirmationCard";

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

type Tab = StaffDetail["channels"][number] & { channel: Exclude<Channel, "customer"> };

/**
 * One staff chat (Admin ↔ Incharge or Incharge ↔ designer). Moves between the same two people show in the thread
 * with their message. The moves that go to the other person sit next to Send (e.g. the Incharge's designer tab: pick a
 * designer + Assign); every move needs a message, never an empty one. "Forward Admin's instructions" fills the box with
 * the note Admin sent with the job.
 * Customers never see these chats.
 */
export function StaffChat({ d, chat: tab, onDone, replyAsk = null }: {
  d: StaffDetail; chat: Tab; onDone: () => void;
  /** Start a reply to this message (↩ on the request panel). */
  replyAsk?: { id: string; n: number } | null;
}) {
  const { r } = d;
  // Admin's review moves go by message / forward, so Admin's tabs carry no move buttons (only the first hand-over).
  const chat = { ...tab, actions: buttonMoves(d.role, tab.actions) };
  const toast = useToast();
  const [text, setText] = useState("");
  const [reply, setReply] = useState<Quote | null>(null);
  // Forward the changes asked (e.g. the customer's message) with a reply that passes them on; ticked by default.
  const [forwardAsked, setForwardAsked] = useState(true);
  const [error, setError] = useState("");
  const [designer, setDesigner] = useState(d.designers[0]?.id ?? "");
  const runMove = useRunMove(d, onDone, setError);

  // Moves between these two people, with the revision pictures they carry (e.g. "Submitted Rev 2" + its mockups).
  // Designer chats are per designer on article-wise mockups: only that designer's moves and messages.
  // A confirmation's steps are its cards (spec 016), so their history rows are not shown again as moves.
  const moved = movesAsMessages(r, (h) => !CHAT_KINDS.includes(kindOf(h)) && !kindOf(h).startsWith("confirmation_") && moveChannel(h.fromLabel, h.toLabel) === chat.channel
    && inChat(chat, h, r.designerId), chat.channel);
  const moves = moved.messages;
  const [forwarding, setForwarding] = useState<ForwardItem[] | null>(null);
  // Admin doesn't read every request: the Incharge can pass on what Admin wrote with "Forwarded" (one click fills the box).
  const adminNote = chat.channel === "incharge_designer" && d.role === "incharge"
    ? r.history.filter((h) => kindOf(h) === "forwarded" && h.note).at(-1)?.note ?? ""
    : "";
  // A reply to an article whose changes are on their way down (owner 2026-10-28): sending it passes them on, tagged.
  const replyItem = reply ? [...r.files, ...moved.files].find((f) => f.messageId === reply.id && f.itemId)?.itemId : undefined;
  const passIt = replyItem ? r.items.find((i) => i.id === replyItem) : undefined;
  // ↩ Changes on an article in this chat (owner 2026-11-07): the reply to it carries the changes; nothing went yet.
  const [changing, setChanging] = useState<string | null>(null);
  const reviewing = !!passIt && changing === passIt.id && !!articleTurn(d, passIt)?.ok;
  const passing = passIt && (articleTurn(d, passIt)?.ok === null || reviewing)
    && ((d.role === "admin" && chat.channel === "admin_incharge") || (d.role === "incharge" && chat.channel === "incharge_designer" && chat.peerId === passIt.designerId))
    ? passIt : undefined;
  const askedBy = passing ? ({ customer: "customer", admin: "Admin", incharge: "Incharge" } as Record<string, string>)[passing.stageNoteBy ?? "customer"] ?? "customer" : "";
  const messages = [...r.messages.filter((m) => m.channel === chat.channel && inChat(chat, m, r.designerId)), ...moves]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  const look = (m: Msg): Look => {
    const who = m.author ?? "Staff";
    // A confirmation step (spec 016): yellow while asking, green with the answer.
    const card = cardOf(d, m);
    // The Checker's moves (owner 2026-11-20): on to the Incharge = checked, OK (green); back to the designer = a mistake (red).
    const h = m.id.startsWith("move:") ? r.history.find((x) => x.id === m.id.slice(5).split(":")[0]) : undefined;
    const checker = h && /^Filing Checker( · |$)/.test(h.fromLabel) ? (kindOf(h) === "checked" ? "ok" as const : kindOf(h) === "sent_back" ? "bad" as const : null) : null;
    return { mine: m.authorId === d.meId, who, avatar: initials(who), note: m.id.startsWith("move:"),
      ...(card ? { tone: card.answer ? "ok" as const : "warn" as const } : checker ? { tone: checker } : {}) };
  };
  // The buttons go on each confirmation's latest card in this chat only.
  const lastCard = new Map(messages.filter((m) => m.confirmationId).map((m) => [m.confirmationId!, m.id]));
  const revExtra = revisionExtra(d, chat.channel, onDone, setChanging);
  const extra = (m: Msg, files: Parameters<typeof revExtra>[1], reply: () => void) => (m.confirmationId
    ? <ConfirmationCard d={d} m={m} files={files} chat={chat.key} latest={lastCard.get(m.confirmationId) === m.id} onDone={onDone} />
    : revExtra(m, files, reply));
  const assigning = chat.actions.includes("assign");
  const handOver = chat.actions.some((a) => a === "assign" || a === "forward");
  const inchargeWaiting = d.role === "admin" && chat.channel === "admin_incharge" && r.inchargeMessage;
  // Admin: this designer wrote in their Admin chat and waits (owner 2026-11-05).
  const adminDesignerWaiting = d.role === "admin" && chat.channel === "admin_designer" && !!chat.peerId && r.adminWaiting.includes(chat.peerId);
  // Incharge: the Admin or this designer wrote and waits for an answer (owner 2026-10-28: in the Incharge's Inbox until then).
  const waitingDesigner = d.role !== "incharge" ? null : chat.channel === "admin_incharge" ? "admin" : chat.peerId ?? r.designerId;
  const designerWaiting = !!waitingDesigner && r.designerWaiting.includes(waitingDesigner);
  // Incharge reviewing: anything sent to the designer sends the job back, so only that button (no plain Send).
  const backOnly = sendsBackToDesigner(d.role, chat.channel, r);
  // One button only: handing the work over, or the Incharge's review in the designer tab.
  const single = handOver || backOnly;

  return (
    <section aria-label={chat.title} className="flex flex-col">
      {forwarding && <ForwardDialog d={d} from={chat.key} items={forwarding} onClose={() => setForwarding(null)} onDone={onDone} />}
      <Thread onReply={setReply} replyAsk={replyAsk} extra={extra} pickAction={chatPickAction(d, chat.channel, onDone)} messages={messages} files={[...r.files, ...moved.files]} look={look} onForward={(m, f) => setForwarding([{ files: f, text: m.text }])}
        onForwardMany={(list) => setForwarding(list.map((x) => ({ files: x.files, text: x.m.text })))} empty={<>
        <ChatIcon /><b className="text-sm">No messages yet</b>
        {assigning && <span className="text-xs text-muted">Pick a designer, write what they should do, then Assign.</span>}
      </>} />
      {chat.writable ? (
        <Composer<"send" | Move>
          label={`Message · ${chat.title}`} placeholder={assigning ? "Message for the designer…" : "Write a message…"}
          text={text} setText={setText} reply={reply} onCancelReply={() => { setReply(null); setChanging(null); }} error={error} setError={setError} primary={single ? chat.actions[0] : "send"} tone="line"
          banner={passing ? (
            <span className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-bad">↩ Sending this passes the changes on this article to {d.role === "admin" ? "the Incharge" : "the designer"}.</span>
              {/* The changes asked go along like a forwarded message; ✕ leaves them out. */}
              {!reviewing && passing.stageNote.trim() && (forwardAsked
                ? <QuoteBox q={{ id: passing.id, who: `↪ Forwarding · ${askedBy}`, text: passing.stageNote }} onClose={() => setForwardAsked(false)} full />
                : <button type="button" onClick={() => setForwardAsked(true)} className="w-fit cursor-pointer text-xs font-semibold text-accent hover:underline">↪ Forward the {askedBy}&apos;s message</button>)}
            </span>
          ) : inchargeWaiting || designerWaiting || adminDesignerWaiting ? (
            <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-xs font-semibold text-bad">The {inchargeWaiting ? "Incharge" : waitingDesigner === "admin" ? "Admin" : "designer"} wrote to you above. Reply here, or mark it handled if no reply is needed.</span>
              <button type="button" className="cursor-pointer text-xs font-semibold text-accent hover:underline" onClick={async () => {
                const res = inchargeWaiting ? await markHandled(r.code, "incharge")
                  : adminDesignerWaiting ? await markAdminDesignerHandled(r.code, chat.peerId!)
                  : await markDesignerMessageHandled(r.code, waitingDesigner!);
                if (!res.ok) { setError(res.error); return; }
                toast("Marked as handled");
                onDone();
              }}>✓ Mark as handled</button>
            </span>
          ) : assigning || adminNote ? (
            <div className="flex flex-col gap-2">
              {assigning && (
                <Field label="Designer">
                  <Select value={designer} onChange={(e) => setDesigner(e.target.value)}>
                    {d.designers.length === 0 && <option value="">No designers yet</option>}
                    <DesignerOptions list={d.designers} />
                  </Select>
                </Field>
              )}
              {adminNote && (
                <button type="button" onClick={() => setText(text.trim() ? `${text.trim()}

Admin: ${adminNote}` : `Admin: ${adminNote}`)}
                  className="w-fit cursor-pointer text-xs font-semibold text-accent hover:underline">↪ Forward Admin&apos;s instructions</button>
              )}
            </div>
          ) : null}
          target={(f) => createStaffMessageUpload({ code: r.code, ...f })}
          onSend={async (kind, t, files) => {
            if (kind === "send" && passing) {
              // Files go first as a message; the text (with the changes asked, if ticked) goes with the article.
              if (files.length) {
                const sent = await sendStaffMessage({ code: r.code, channel: chat.channel, peerId: chat.peerId, text: "", files, replyTo: reply?.id ?? null });
                if (!sent.ok) { setError(sent.error); return false; }
              }
              const asked = !reviewing && forwardAsked && passing.stageNote.trim() ? `${askedBy[0].toUpperCase()}${askedBy.slice(1)}: ${passing.stageNote.trim()}` : "";
              const res = await reviewArticles({
                code: r.code, itemIds: [passing.id], decision: "changes", note: [asked, t.trim()].filter(Boolean).join("\n\n"), replyTo: reply?.id ?? null,
              }).catch(() => ({ ok: false as const, error: "Connection problem. Check the internet and try again." }));
              if (!res.ok) { setError(res.error); return false; }
              setReply(null); setForwardAsked(true); setChanging(null);
              toast(`Changes sent to ${d.role === "admin" ? "the Incharge" : "the designer"}`);
              onDone();
              return true;
            }
            if (kind !== "send") {
              const moved = await runMove(kind, t, files, designer, undefined, reply?.id ?? null);
              if (moved) setReply(null);
              return moved;
            }
            const res = await sendStaffMessage({ code: r.code, channel: chat.channel, peerId: chat.peerId, text: t, files, replyTo: reply?.id ?? null });
            if (res.ok) setReply(null);
            if (!res.ok) { setError(res.error); return false; }
            toast("Message sent");
            onDone();
            return true;
          }}
          // Next to the box: the one button of the moment (Assign / Send to Incharge / ↩ Back to Designer while
          // reviewing), else Send. During other reviews Send stays next to the box and the move (Approve, ↩ Back to
          // Incharge) sits on the right under it (owner 2026-10-26).
          actions={(send, can, ready) => (single
            ? <MoveButtons d={d} moves={chat.actions} send={send} canSend={can} ready={ready} disabled={assigning && !designer} />
            : <Button variant="primary" disabled={!can} onClick={() => send("send")}>Send</Button>)}
          below={single || !chat.actions.length ? undefined : (send, can, ready) => (
            <MoveButtons d={d} moves={chat.actions} send={send} canSend={can} ready={ready} />
          )}
        />
      ) : <p className="m-0 border-t border-line px-4 py-3 text-xs text-muted">Read only: the Incharge talks to the designer here.</p>}
    </section>
  );
}
