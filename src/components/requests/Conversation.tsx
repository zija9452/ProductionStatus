"use client";

import { testPrintRounds } from "@/lib/domain/order-flow";
import { useEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";
import { createReplyUpload, customerAction, decideArticle, messageAdmin } from "@/app/(portal)/portal/[tab]/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import { useToast } from "@/components/ui/Toast";
import type { RequestDetail } from "@/lib/requests/queries";
import { inCustomerChat } from "@/lib/domain/channels";
import { articlePictures } from "@/lib/domain/articles";
import { itemTitle, NET_ERROR } from "@/lib/domain/request";
import { ChatIcon, Composer, movesAsMessages, Thread, type Quote, type Look, type Msg } from "./chat";

/** Starters for an empty conversation (they only fill the box; the customer edits before sending). */
const QUICK = [
  ["Change a color", "Please change the color of "],
  ["Add or move a logo", "Please add / move the logo "],
  ["Question about sizes", "I have a question about the sizes: "],
  ["Deadline", "We need this by "],
] as const;

/** The customer sees their own messages on the right and the J&S team (never staff names) on the left. */
const look = (m: Msg): Look => (m.from === "customer" ? { mine: true, who: "You", avatar: "You" } : { mine: false, who: "J&S team", avatar: "J&S" });

/**
 * The customer's conversation with J&S about one request (support-chat style): one thread for questions, answers and
 * files. When J&S asked a question (client_q) the box sends the answer and the request goes back to J&S.
 */
/**
 * When the customer last had this chat open (this browser only; owner 2026-11-10), so the chat button counts only
 * J&S messages after that. No storage (private window) → every J&S message counts, as before.
 */
const seenKey = (code: string) => `chat-seen:${code}`;
const seenSubs = new Set<() => void>();
const seenStore = {
  subscribe: (fn: () => void) => { seenSubs.add(fn); window.addEventListener("storage", fn); return () => { seenSubs.delete(fn); window.removeEventListener("storage", fn); }; },
  get: (code: string) => { try { return localStorage.getItem(seenKey(code)) ?? ""; } catch { return ""; } },
  set: (code: string, at: string) => { try { localStorage.setItem(seenKey(code), at); } catch { /* no storage */ } seenSubs.forEach((fn) => fn()); },
};

/** `changing` on the test print rather than an article. */
const TP = "test-print";

export function Conversation({ r }: { r: RequestDetail }) {
  const toast = useToast();
  const [text, setText] = useState("");
  const [reply, setReply] = useState<Quote | null>(null);
  const [error, setError] = useState("");
  const box = useRef<HTMLTextAreaElement>(null);
  const answering = r.at === "client_q";
  // The mockup waits for the customer: only two buttons (owner 2026-10-26). Approve is done at once; Request changes
  // sends it back to J&S and the normal chat box comes back for the details.
  // Article-wise mockups (013) are decided article by article above the chat, so the chat stays a chat.
  // A test print is decided on its card above (owner 2026-11-06).
  const deciding = r.at === "client" && r.type === "mockup" && !r.articleWise;
  const what = r.type === "mockup" ? "mockup" : "test print";
  const [pending, start] = useTransition();
  const decide = (action: "c_approve" | "c_changes") => start(async () => {
    setError("");
    const res = await customerAction({ code: r.code, action, note: "" }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    if (!res.ok) return setError(res.error ?? "Something went wrong.");
    toast(action === "c_approve"
      ? (r.type === "mockup" ? `${r.code} approved · you can place your order now` : `${r.code} test print approved · we start all sizes`)
      : "Tell us below what to change");
    if (action === "c_changes") setTimeout(() => box.current?.focus(), 300);
  });
  // Article-wise (owner 2026-10-28): Approve / Request changes under each article J&S sent. Changes are written in the
  // message box as a reply to the article.
  const [changing, setChanging] = useState<{ itemId: string; msgId: string } | null>(null);
  const answerOn = (m: Msg, files: RequestDetail["files"]) => {
    const pic = files.find((f) => f.scope === "mockup_rev" && f.itemId);
    const it = pic && r.articleWise ? r.items.find((i) => i.id === pic.itemId) : undefined;
    if (!it || it.stage !== "client" || articlePictures(r.files, it.id, r.rev)[0]?.rev !== pic!.rev) return undefined;
    return it;
  };
  // Test print (owner 2026-11-06): ✓ Approve / Request changes under the TP Rev J&S sent, like a mockup article.
  const tpNow = r.type === "order" && r.at === "client" && r.testPrint === "customer"
    ? testPrintRounds(r.history).filter((t) => !t.result).at(-1)?.n ?? null : null;
  const tpOn = (files: RequestDetail["files"]) => tpNow !== null && files.some((f) => f.scope === "tp_photo" && f.rev === tpNow);
  const approveTp = () => start(async () => {
    setError("");
    const res = await customerAction({ code: r.code, action: "c_approve", note: "" }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    if (!res.ok) return setError(res.error ?? "Something went wrong.");
    toast("Test print approved");
  });
  const approve = (itemId: string) => start(async () => {
    setError("");
    const res = await decideArticle({ code: r.code, itemIds: [itemId], decision: "ok", note: "" }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    if (!res.ok) return setError(res.error ?? "Something went wrong.");
    toast(`${itemTitle(r.items, itemId)} approved`);
  });
  const changingTitle = changing?.itemId === TP ? `the test print (Rev ${tpNow})`
    : changing ? `Article ${r.items.findIndex((i) => i.id === changing.itemId) + 1} · ${itemTitle(r.items, changing.itemId)}` : "";
  // The mockup Admin sent shows in the chat with Admin's message, like a WhatsApp picture.
  const sent = movesAsMessages(r, inCustomerChat, "customer");
  const thread = {
    messages: [...r.messages, ...sent.messages].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()),
    files: [...r.files, ...sent.files],
  };
  // No "waiting for reply" label (owner 2026-10-26); only a question from J&S is flagged.
  const status = answering ? <Pill tone="bad">J&S needs your answer</Pill> : null;
  // The chat is a drawer behind a floating chat button so the page gets the full width (owner 2026-11-10). It opens
  // by itself when J&S waits for the customer (question, mockup / article / test print to decide), and for every
  // "#conversation" link (Reply, Message the J&S team, notifications). It stays mounted, so a half-written draft stays.
  const waiting = answering || deciding || tpNow !== null || (r.articleWise && r.items.some((i) => i.stage === "client"));
  const [open, setOpen] = useState(waiting);
  const [wasWaiting, setWasWaiting] = useState(waiting);
  if (waiting !== wasWaiting) { setWasWaiting(waiting); if (waiting) setOpen(true); }
  useEffect(() => {
    const fromHash = () => { if (location.hash === "#conversation") { setOpen(true); history.replaceState(null, "", location.pathname + location.search); } };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);
  // Server render: null → no badge until the browser knows what was seen.
  const seen = useSyncExternalStore(seenStore.subscribe, () => seenStore.get(r.code), () => null);
  const fromJsAll = thread.messages.filter((m) => m.from !== "customer");
  const lastJs = fromJsAll.reduce((t, m) => (new Date(m.createdAt).toISOString() > t ? new Date(m.createdAt).toISOString() : t), "");
  useEffect(() => { if (open && lastJs && lastJs > seenStore.get(r.code)) seenStore.set(r.code, lastJs); }, [open, lastJs, r.code]);
  const fromJs = seen === null || open ? 0 : fromJsAll.filter((m) => new Date(m.createdAt).toISOString() > seen).length;

  return (<>
    {!open && (
      <button type="button" onClick={() => setOpen(true)} aria-label="Open conversation with J&S"
        className="keep-round fixed right-5 bottom-5 z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-brand text-brand-ink shadow-lg hover:brightness-95">
        <svg aria-hidden viewBox="0 0 24 24" className="size-6 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
        </svg>
        {waiting ? <span className="keep-round absolute -top-0.5 -right-0.5 size-4 rounded-full border-2 border-surface bg-bad" />
          : fromJs > 0 && <span className="keep-round absolute -top-1 -right-1 grid min-w-5 place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-surface">{fromJs}</span>}
      </button>
    )}
    <section id="conversation" aria-label="Conversation with J&S" hidden={!open}
      className="fixed inset-y-0 right-0 z-50 flex w-full flex-col overflow-hidden border-l border-line bg-surface shadow-2xl sm:w-[420px]">
      <header className="flex items-center justify-between gap-2 border-b border-line px-4 py-3">
        <div>
          <h3 className="m-0">Conversation</h3>
          <span className="text-xs text-muted">With the J&S team about {r.code}</span>
        </div>
        <span className="flex items-center gap-2">
          {status}
          <button type="button" onClick={() => setOpen(false)} aria-label="Close conversation"
            className="keep-round grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">
            <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-2" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </span>
      </header>
      <Thread onReply={(q) => { setReply(q); setChanging(null); }} fill="always" messages={thread.messages}
        extra={(m, files, reply) => {
          if (tpOn(files)) return (
            <div className="flex flex-wrap justify-end gap-2 py-0.5">
              <Button small busy={pending} onClick={() => { reply(); setChanging({ itemId: TP, msgId: m.id }); setTimeout(() => box.current?.focus(), 50); }}>Request changes</Button>
              <Button small variant="ok" busy={pending} onClick={approveTp}>✓ Approve</Button>
            </div>
          );
          const it = answerOn(m, files);
          return it ? (
            <div className="flex flex-wrap justify-end gap-2 py-0.5">
              <Button small busy={pending} onClick={() => { reply(); setChanging({ itemId: it.id, msgId: m.id }); setTimeout(() => box.current?.focus(), 50); }}>Request changes</Button>
              <Button small variant="ok" busy={pending} onClick={() => approve(it.id)}>✓ Approve</Button>
            </div>
          ) : null;
        }} files={thread.files} look={look} empty={<>
        <ChatIcon />
        <b className="text-sm">No messages yet</b>
        <span className="text-xs text-muted">Ask about colors, logos, sizes or your deadline. Our team will reply here.</span>
        <div className="mt-1 flex flex-wrap justify-center gap-1.5">
          {QUICK.map(([label, start]) => (
            <button key={label} type="button" onClick={() => { setText(start); box.current?.focus(); }}
              className="cursor-pointer rounded-full border border-line bg-surface px-3 py-1 text-xs font-medium hover:border-brand">{label}</button>
          ))}
        </div>
      </>} />
      {deciding ? (
        <div className="flex flex-col gap-2 border-t border-line px-4 py-3">
          {error && <ErrorBox>{error}</ErrorBox>}
          <span className="text-xs text-muted">Your {what} is ready. Happy with it, or would you like changes?</span>
          <div className="flex flex-wrap justify-end gap-2">
            <Button busy={pending} onClick={() => decide("c_changes")}>Request changes</Button>
            <Button variant="ok" busy={pending} onClick={() => decide("c_approve")}>✓ Approve {what}</Button>
          </div>
        </div>
      ) : <Composer<"send">
        label={answering ? "Your answer" : "Message"}
        placeholder={answering ? "Write your answer…" : "Write a message to J&S…"}
        text={text} setText={setText} reply={reply} onCancelReply={() => { setReply(null); setChanging(null); }} box={box} error={error} setError={setError}
        tone={answering || changing ? "bad" : "line"} primary="send"
        banner={answering ? <span className="text-xs font-semibold text-bad">J&S asked you a question above. Your answer goes back to them.</span>
          : changing ? <span className="text-xs font-semibold text-bad">Write what to change on {changingTitle}.</span> : null}
        target={(f) => createReplyUpload({ code: r.code, ...f })}
        onSend={async (_, t, files) => {
          if (changing?.itemId === TP) {
            if (!t.trim()) { setError("Write what to change."); return false; }
            const res = await customerAction({ code: r.code, action: "c_changes", note: t }).catch(() => ({ ok: false as const, error: NET_ERROR }));
            if (!res.ok) { setError(res.error ?? "Something went wrong."); return false; }
            setReply(null); setChanging(null);
            toast("Changes sent to J&S");
            return true;
          }
          if (changing) {
            if (!t.trim()) { setError("Write what to change."); return false; }
            const res = await decideArticle({ code: r.code, itemIds: [changing.itemId], decision: "changes", note: t, replyTo: changing.msgId })
              .catch(() => ({ ok: false as const, error: NET_ERROR }));
            if (!res.ok) { setError(res.error ?? "Something went wrong."); return false; }
            setReply(null); setChanging(null);
            toast("Changes sent to J&S");
            return true;
          }
          const res = answering ? await customerAction({ code: r.code, action: "c_reply", note: t, files }) : await messageAdmin({ code: r.code, text: t, files, replyTo: reply?.id ?? null });
          if (res.ok) setReply(null);
          if (!res.ok) { setError(res.error ?? "Something went wrong."); return false; }
          toast(answering ? "Answer sent to J&S" : "Message sent to J&S");
          return true;
        }}
        actions={(send, can) => <Button variant="primary" disabled={!can} onClick={() => send("send")}>{answering ? "Send answer" : changing ? "Send changes" : "Send"}</Button>}
      />}
    </section>
  </>);
}
