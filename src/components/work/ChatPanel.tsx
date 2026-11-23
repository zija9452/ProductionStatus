"use client";

import { useEffect, useRef, useState } from "react";
import type { StaffDetail } from "@/app/(staff)/app/work-actions";
import { buttonMoves } from "@/lib/domain/channels";
import { CHAT_REPLY_EVENT, type ChatReplyAsk } from "./RevisionReview";
import { StaffChat } from "./StaffChat";
import { StaffConversation } from "./StaffConversation";

/**
 * All of the viewer's chats on a request in one panel, one tab per person (owner 2026-10-26):
 * Admin: customer | Incharge | Incharge ↔ designer (read only) | designer; Incharge: Admin | designer; designer: Incharge | Admin.
 * The tab where the next move goes is opened first and carries a dot.
 */
export function ChatPanel({ d, initial = null, onDone }: { d: StaffDetail; initial?: string | null; onDone: () => void }) {
  // A tab asked for by the link (the bell) first, then an unanswered customer message, then where the next move goes.
  // The bell names a channel; with a designer chat per designer the first of them opens.
  const first = (d.channels.find((c) => c.key === initial) ?? d.channels.find((c) => c.channel === initial))?.key
    ?? (d.r.openMessage && d.channels.some((c) => c.key === "customer") ? "customer" : undefined)
    ?? (d.r.inchargeMessage && d.role === "admin" ? "admin_incharge" : undefined)
    // Admin: the chat of the first designer waiting for an answer (owner 2026-11-05).
    ?? (d.role === "admin" ? d.channels.find((c) => c.channel === "admin_designer" && d.r.adminWaiting.includes(c.peerId ?? ""))?.key : undefined)
    // Incharge: the chat of the first one (Admin or a designer) waiting for an answer.
    ?? (d.role === "incharge"
      ? d.channels.find((c) => d.r.designerWaiting.includes(c.channel === "admin_incharge" ? "admin" : c.peerId ?? d.r.designerId ?? ""))?.key
      : undefined)
    ?? d.channels.find((c) => c.actions.length)?.key ?? d.channels[0]?.key;
  const [tab, setTab] = useState(first);
  const box = useRef<HTMLElement>(null);
  const linked = d.channels.some((c) => c.key === initial || c.channel === initial);
  // Opened from the bell: bring the chat into view (it sits below the request details).
  useEffect(() => { if (linked) box.current?.scrollIntoView({ behavior: "smooth", block: "start" }); }, [linked]);
  // ↩ on the request panel: open that chat with its message box replying to the article.
  const [ask, setAsk] = useState<{ key: string; id: string; n: number } | null>(null);
  useEffect(() => {
    const on = (e: Event) => {
      const a = (e as CustomEvent<ChatReplyAsk>).detail;
      const c = d.channels.find((x) => x.channel === a.channel && (!a.peerId || x.peerId === a.peerId));
      if (!c) return;
      setTab(c.key);
      setAsk((x) => ({ key: c.key, id: a.msgId, n: (x?.n ?? 0) + 1 }));
      box.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };
    window.addEventListener(CHAT_REPLY_EVENT, on);
    return () => window.removeEventListener(CHAT_REPLY_EVENT, on);
  }, [d.channels]);
  if (!d.channels.length) return null;
  const active = d.channels.find((c) => c.key === tab) ?? d.channels[0];

  return (
    <section ref={box} aria-label="Chats" className="flex shrink-0 flex-col overflow-hidden rounded-md border border-line bg-surface">
      <div role="tablist" aria-label="Chats" className="keep-round flex gap-1 overflow-x-auto border-b border-line px-2 pt-2">
        {d.channels.map((c) => (
          <button key={c.key} role="tab" type="button" aria-selected={c.key === active.key} title={c.title} onClick={() => setTab(c.key)}
            className={`-mb-px flex cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-t-md border-b-2 px-3 pb-2 pt-1.5 text-[13px] font-semibold ${c.key === active.key ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"}`}>
            💬 {c.tab}
            {c.actions.length > 0 && <span aria-label="Your next step is here" className="size-2 rounded-full bg-brand" />}
          </button>
        ))}
      </div>
      {active.channel === "customer"
        ? <StaffConversation key={active.key} d={d} moves={buttonMoves(d.role, active.actions)} onDone={onDone} />
        : <StaffChat key={active.key} d={d} chat={{ ...active, channel: active.channel }} onDone={onDone}
          replyAsk={ask?.key === active.key ? { id: ask.id, n: ask.n } : null} />}
    </section>
  );
}
