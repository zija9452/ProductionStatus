"use client";

import { useState } from "react";
import { createStaffMessageUpload, markHandled, sendCustomerMessage, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { ChatIcon, Composer, movesAsMessages, Thread, type Quote, type Look, type Msg } from "@/components/requests/chat";
import { inCustomerChat } from "@/lib/domain/channels";
import { ForwardDialog, type ForwardItem } from "./ForwardDialog";
import { revisionExtra } from "./RevisionReview";
import { Button } from "@/components/ui/Button";
import { Pill } from "@/components/ui/Pill";
import { useToast } from "@/components/ui/Toast";
import { MoveButtons, useRunMove, type Move } from "./ChatMoves";

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

/**
 * Staff side of the conversation (spec: one thread, real-world support style).
 * Admin only (only Admin talks to the customer): the thread with the customer; "Send" keeps the request where it is,
 * "Mark as handled" closes a message that needs no reply. Incharge and designers talk to Admin through the action box notes.
 */
export function StaffConversation({ d, moves = [], onDone }: { d: StaffDetail; moves?: Move[]; onDone: () => void }) {
  const { r } = d;
  const toast = useToast();
  // The mockup Admin sent shows in the chat with Admin's message, as the customer sees it.
  const sent = movesAsMessages(r, inCustomerChat, "customer");
  const customerMsgs = [...r.messages.filter((m) => m.channel === "customer" && m.from !== "internal"), ...sent.messages]
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
  const [forwarding, setForwarding] = useState<ForwardItem[] | null>(null);
  const [text, setText] = useState("");
  const [reply, setReply] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const runMove = useRunMove(d, onDone, setError);
  const waiting = r.at === "client_q";

  const lookCustomer = (m: Msg): Look => m.from === "customer"
    ? { mine: false, who: r.customerName, avatar: initials(r.customerName) }
    : { mine: true, who: `J&S${m.author ? ` · ${m.author}` : ""}`, avatar: "J&S" };

  const status = waiting ? <Pill tone="prog">Waiting for the customer</Pill> : null;

  return (
    <section aria-label="Conversation" className="flex flex-col">
      {status && <div className="flex justify-end border-b border-line px-4 py-2">{status}</div>}
      {forwarding && <ForwardDialog d={d} from="customer" items={forwarding} onClose={() => setForwarding(null)} onDone={onDone} />}
      <Thread onReply={setReply} extra={revisionExtra(d, "customer", onDone)} messages={customerMsgs} files={[...r.files, ...sent.files]} look={lookCustomer} onForward={(m, f) => setForwarding([{ files: f, text: m.text }])}
        onForwardMany={(list) => setForwarding(list.map((x) => ({ files: x.files, text: x.m.text })))} empty={<>
        <ChatIcon /><b className="text-sm">No messages with the customer yet</b>
      </>} />
      <Composer<"send" | Move>
        label="Message to customer" placeholder={`Write to ${r.customerName}…`}
        text={text} setText={setText} reply={reply} onCancelReply={() => setReply(null)} error={error} setError={setError} primary="send"
        tone={r.openMessage ? "bad" : "line"}
        banner={r.openMessage
          ? <span className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-xs font-semibold text-bad">The customer asked something above. Reply here, or mark it handled if no reply is needed.</span>
              <button type="button" className="cursor-pointer text-xs font-semibold text-accent hover:underline" onClick={async () => {
                const res = await markHandled(r.code);
                if (!res.ok) { setError(res.error); return; }
                toast("Marked as handled");
                onDone();
              }}>✓ Mark as handled</button>
            </span>
          : waiting ? <span className="text-xs text-muted">The request is with the customer until they answer.</span> : null}
        target={(f) => createStaffMessageUpload({ code: r.code, ...f })}
        onSend={async (kind, t, files) => {
          if (kind !== "send") return runMove(kind, t, files);
          const res = await sendCustomerMessage({ code: r.code, text: t, files, wait: false, replyTo: reply?.id ?? null });
          if (res.ok) setReply(null);
          if (!res.ok) { setError(res.error); return false; }
          toast("Message sent to customer");
          onDone();
          return true;
        }}
        // Send next to the box; "Send mockup to customer" (when due) on the right under it.
        actions={(send, can) => <Button variant="primary" disabled={!can} onClick={() => send("send")}>Send</Button>}
        allowEmpty={(k) => k === "admin_approve"}
        below={moves.length ? (send, can, ready) => <MoveButtons d={d} moves={moves} send={send} canSend={can} ready={ready} /> : undefined}
      />
    </section>
  );
}
