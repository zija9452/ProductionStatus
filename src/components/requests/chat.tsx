"use client";

import { ampm } from "@/lib/domain/time";
import { printVersion, testPrintRounds, tpPhotos } from "@/lib/domain/order-flow";
import { Button } from "@/components/ui/Button";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { ErrorBox } from "@/components/ui/Field";
import { articlePictures, articleVersion, customerVersion, isReplaced, nextVersionAfter } from "@/lib/domain/articles";
import { MAX_FILE_BYTES, MSG, NET_ERROR, type DraftFile, itemTitle } from "@/lib/domain/request";
import { moveRev, type Channel } from "@/lib/domain/channels";
import type { RequestDetail } from "@/lib/requests/queries";
import type { UploadTarget } from "@/lib/storage/provider";
import { ImageViewer } from "@/components/ui/ImageViewer";
import { sharePhotos, useShare } from "@/components/ui/ShareButton";
import { FileTile } from "./parts";
import { uploadToTarget } from "./uploads";
import { dropChatUpload } from "@/app/upload-actions";
import { dataOf, kindOf } from "@/lib/domain/history-kind";
import { friendlyError } from "@/lib/domain/errors";

/** Shared conversation pieces (spec: customer and staff conversations look and work the same). */

export type Msg = RequestDetail["messages"][number];
export type ChatFile = RequestDetail["files"][number];
export type SentFile = DraftFile & { provider: UploadTarget["provider"] };
type Up = { tmp: string; name: string; mime: string; progress: number; done?: SentFile; error?: string; file: File; preview: string };
type Target = (f: { fileName: string; mime: string; size: number }) => Promise<{ ok: true; data?: UploadTarget } | { ok: false; error: string }>;

export const MAX_TEXT = 5000;

const day = (d: Date) => {
  const today = new Date();
  const y = new Date(today); y.setDate(today.getDate() - 1);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  return same(d, today) ? "Today" : same(d, y) ? "Yesterday" : d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: d.getFullYear() === today.getFullYear() ? undefined : "numeric" });
};
const time = (d: Date) => ampm(d.toLocaleTimeString("en-GB", { timeZone: "Asia/Karachi", hour: "numeric", minute: "2-digit", hour12: true }));

/** How a message is drawn for the viewer: on their side ("mine"), the other side, or a staff note. */
/** `tone` (spec 016): a confirmation card, yellow while asking, green with an answer; red: the Checker found a mistake. */
export type Look = { mine: boolean; who: string; avatar: string; note?: boolean; tone?: "warn" | "ok" | "bad" };

/**
 * Moves shown in a chat (e.g. "Submitted Rev 2", "Sent to customer") as messages, with the pictures of their revision
 * attached, WhatsApp style. Moves without a note or pictures become a small centred line.
 */
/** "Article 2 · Jersey · Away · Rev 1.2": the caption of an article's revision pictures in chats (013). */
function articleLabel(r: Pick<RequestDetail, "files" | "items" | "history">, f: RequestDetail["files"][number], customer = false): string | undefined {
  const i = f.itemId ? r.items.findIndex((x) => x.id === f.itemId) : -1;
  if (i < 0) return undefined;
  // The customer's chat shows the whole number only; the team's redos (the point) stay inside.
  const v = articleVersion(r.files, r.history, f.itemId!, f.rev) ?? "0";
  const rev = f.scope === "mockup_rev" ? ` · Rev ${customer ? customerVersion(v) : v}` : "";
  return `Article ${i + 1} · ${itemTitle(r.items, f.itemId!)}${rev}`;
}

/** Under a revision whose pictures an internal back replaced (owner 2026-11-12). */
const REPLACED_NOTE = "↩ sent back · pictures replaced by the next ones";

export function movesAsMessages(r: Pick<RequestDetail, "history" | "files" | "type" | "items" | "articleWise">, pick: (h: RequestDetail["history"][number]) => boolean,
  channel: Channel): { messages: Msg[]; files: ChatFile[] } {
  const scope = r.type === "order" ? "print_rev" : "mockup_rev";
  const messages: Msg[] = [];
  const files: ChatFile[] = [];
  const pos = (f: RequestDetail["files"][number]) => (f.itemId ? r.items.findIndex((i) => i.id === f.itemId) : -1);
  for (const h of r.history.filter(pick)) {
    const id = `move:${h.id}`;
    // Typed history (owner 2026-11-17): what the row is, by its kind and data, not its text.
    const k = kindOf(h);
    const d = dataOf(h);
    // One article's step (013: each article moves on its own): its pictures, captioned, and the note.
    if (h.itemId) {
      const at = r.items.findIndex((i) => i.id === h.itemId);
      const title = `Article ${at + 1} · ${itemTitle(r.items, h.itemId)}`;
      // The version the answer was on (customer chat: the whole number only), e.g. "Rev 2".
      // Changes / ✓ on an earlier Rev name that Rev (owner 2026-11-05).
      const v = articleVersion(r.files, r.history, h.itemId, h.baseRev ?? h.rev);
      const revOf = v ? ` · Rev ${channel === "customer" ? customerVersion(v) : v}` : "";
      // The customer's answer on an article (013): ✓ as a small line; changes as their message, replying to the
      // article that was sent (no second copy of the pictures).
      if (k === "customer_approved") {
        messages.push({
          id, from: "system", channel, text: `✓ ${title}${revOf} approved${d.byAdmin ? " (by phone)" : ""}`, createdAt: h.at,
          author: h.fromLabel, authorId: h.actorId, replyTo: null, peerId: h.peerId, confirmationId: null,
        });
        continue;
      }
      // A change request on an approved article and Admin's answer (owner 2026-11-05).
      if (k === "change_requested" || k === "change_accepted" || k === "change_declined" || (k === "reopened" && d.reopenFor === "customer")) {
        const sentMove = [...r.history].reverse().find((x) => x.itemId === h.itemId && kindOf(x) === "sent_to_customer" && x.rev === h.baseRev);
        // "After approval" (owner 2026-11-05): the article was approved; this asks to change that.
        const head = k === "change_requested"
          ? `After approval · ${title}${revOf} · ${d.approve ? "request to approve this Rev" : "change request"}`
          : k === "change_accepted"
            ? `✓ After approval · ${title}${revOf} · change request accepted${d.approved ? ", now approved" : ", new mockup coming"}`
            : k === "reopened"
              ? `🔓 After approval · ${title}${revOf} · open again: approve any Rev or ask for changes`
              : `After approval · ${title}${revOf} · change request declined`;
        const text = h.note ? `${head}:\n${h.note}` : head;
        messages.push({
          id, from: h.fromLabel === "Customer" ? "customer" : "admin", channel, text, createdAt: h.at,
          author: h.fromLabel, authorId: h.actorId, replyTo: k === "change_requested" && sentMove ? `move:${sentMove.id}` : null, peerId: h.peerId, confirmationId: null,
        });
        continue;
      }
      if (h.note && k === "customer_changes") {
        const sentMove = [...r.history].reverse().find((x) => x.itemId === h.itemId && kindOf(x) === "sent_to_customer" && x.at <= h.at);
        messages.push({
          id, from: h.fromLabel === "Customer" ? "customer" : "admin", channel, text: `${title}${revOf} · changes:\n${h.note}`, createdAt: h.at,
          author: h.fromLabel, authorId: h.actorId, replyTo: h.replyTo ?? (sentMove ? `move:${sentMove.id}` : null), peerId: h.peerId, confirmationId: null,
        });
        continue;
      }
      // ↩ without a note (owner 2026-10-28: the note may follow as a chat reply): a small line, no second copy of the pictures.
      if (!h.note && (k === "sent_back" || k === "customer_changes")) {
        messages.push({
          id, from: "system", channel, text: `↩ ${title} · ${h.action} by ${h.fromLabel}`, createdAt: h.at,
          author: h.fromLabel, authorId: h.actorId, replyTo: null, peerId: h.peerId, confirmationId: null,
        });
        continue;
      }
      const all = articlePictures(r.files, h.itemId, h.rev);
      // Pictures an internal back replaced (owner 2026-11-12): the message stays and says so.
      const replaced = !!all.length && all.every(isReplaced);
      const mine = all.filter((f) => !isReplaced(f));
      files.push(...mine.map((f) => ({ ...f, messageId: id })));
      // No pictures yet (the article was just assigned): the article itself is the tag.
      let cap = all[0] ? articleLabel(r, all[0], channel === "customer") : at >= 0 ? title : undefined;
      if (cap && replaced) cap += ` · ${REPLACED_NOTE}`;
      // Changes handed down (Admin → Incharge/designer): the pictures are the old Rev, the work is the next one,
      // e.g. "… · Rev 0 → Rev 1".
      if (cap && mine[0]?.scope === "mockup_rev" && mine[0].rev != null && channel !== "customer" && (k === "sent_back" || k === "forwarded" || k === "assigned")) {
        cap += ` → Rev ${nextVersionAfter(r.files, r.history, h.itemId, mine[0].rev)}`;
      }
      messages.push({
        id, from: "internal", channel, text: [cap, h.note].filter(Boolean).join("\n"), createdAt: h.at,
        author: `${h.fromLabel} · ${h.action}`, authorId: h.actorId, replyTo: h.replyTo ?? null, peerId: h.peerId, confirmationId: null,
      });
      continue;
    }
    // Test print photos (owner 2026-11-06): the TP Rev's photos go with the move, like a mockup revision's pictures.
    if (r.type === "order" && (k === "tp_photos_admin" || k === "tp_sent_to_customer")) {
      const n = r.history.filter((x) => kindOf(x) === "customer_changes" && new Date(x.at) < new Date(h.at)).length + 1;
      const pics = tpPhotos(r.files, n);
      files.push(...pics.map((f) => ({ ...f, messageId: id })));
      messages.push({
        id, from: "internal", channel, text: [`🧪 Test print · ${channel === "customer" ? "" : "TP "}Rev ${n}`, h.note].filter(Boolean).join("\n"), createdAt: h.at,
        author: `${h.fromLabel} · ${h.action}`, authorId: h.actorId, replyTo: h.replyTo ?? null, peerId: h.peerId, confirmationId: null,
      });
      continue;
    }
    const rev = moveRev(h);
    // Every move shows only what changed in that revision (owner 2026-10-27). The request panel shows every article.
    const revFiles = rev ? r.files.filter((f) => f.scope === scope && f.rev === rev) : [];
    // An order's print files on the office server (owner 2026-11-07) are not pictures: one line says how many.
    const onShare = revFiles.filter((f) => f.provider === "share").length;
    const pics = rev ? revFiles.filter((f) => f.provider !== "share")
      // By article, each article's main picture first (owner 2026-11-03).
      .sort((a, b) => pos(a) - pos(b) || Number(!!b.isMain) - Number(!!a.isMain)) : [];
    // Article-wise (013): the request's revision count means nothing to people; each article's caption has its version.
    const author = `${h.fromLabel} · ${r.articleWise && k === "rev_submitted" ? "Submitted"
      // An order (owner 2026-11-20): a test print's file has its TP Rev; the full order's files have no Rev.
      : r.type === "order" && rev && k === "rev_submitted" && d.rev !== undefined
        ? (testPrintRounds(r.history).some((t) => t.fileRev === rev) ? `Submitted TP Rev ${printVersion(r.files, r.history, rev) ?? rev}` : "Submitted print files")
      : h.action}`;
    const byArticle = [...new Set(pics.map((f) => f.itemId ?? ""))];
    if (pics.length && byArticle.every(Boolean)) {
      // Article-wise mockup (013): one message per article, its pictures with the article as caption (WhatsApp style),
      // so each can be forwarded on its own; the note follows as its own message.
      for (const itemId of byArticle) {
        const mid = `${id}:${itemId}`;
        const all = pics.filter((f) => f.itemId === itemId);
        const mine = all.filter((f) => !isReplaced(f));
        files.push(...mine.map((f) => ({ ...f, messageId: mid })));
        const label = articleLabel(r, all[0], channel === "customer") ?? "";
        messages.push({ id: mid, from: "internal", channel, text: mine.length ? label : `${label} · ${REPLACED_NOTE}`, createdAt: h.at, author, authorId: h.actorId, replyTo: null, peerId: h.peerId, confirmationId: null });
      }
      if (h.note) messages.push({ id, from: "internal", channel, text: h.note, createdAt: h.at, author, authorId: h.actorId, replyTo: h.replyTo ?? null, peerId: h.peerId, confirmationId: null });
      continue;
    }
    files.push(...pics.map((f) => ({ ...f, messageId: id })));
    const shareLine = onShare ? `📁 ${onShare} print file${onShare > 1 ? "s" : ""} on the local server` : "";
    const body = [shareLine, h.note].filter(Boolean).join("\n");
    messages.push({
      id, from: body || pics.length ? "internal" : "system", channel, text: body || (pics.length ? "" : h.action), createdAt: h.at,
      author, authorId: h.actorId, replyTo: h.replyTo ?? null, peerId: h.peerId, confirmationId: null,
    });
  }
  return { messages, files };
}

/**
 * Messages and moves, oldest first. A system line saved together with the action that caused it gets the same time
 * (one transaction), e.g. "Every article is approved…" with "✓ Article 1 … approved" (owner 2026-12-07: it showed
 * first). On equal times the saved system line goes after the moves, so the result follows its cause.
 */
export function inTimeOrder(saved: Msg[], moves: Msg[]): Msg[] {
  const after = new Set(saved.filter((m) => m.from === "system").map((m) => m.id));
  return [...saved, ...moves].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    || Number(after.has(a.id)) - Number(after.has(b.id)));
}

const isPicture = (f: ChatFile) => f.mime.startsWith("image/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(f.name);
const sizeText = (b: number) => (b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);
const ALBUM = 4;

/**
 * A picture with its room kept while it downloads (owner 2026-11-21: the text showed first and the bubble jumped when
 * the picture came): a grey pulsing box the size of the picture, then the picture fades in.
 */
function Pic({ src, alt }: { src: string; alt: string }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <span className={`block size-full ${loaded ? "" : "animate-pulse bg-sunken"}`}>
      {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
      <img src={src} alt={alt} onLoad={() => setLoaded(true)} onError={() => setLoaded(true)}
        ref={(el) => { if (el?.complete && !loaded) setLoaded(true); }}
        className={`block size-full object-cover transition-opacity duration-200 ${loaded ? "opacity-100" : "opacity-0"}`} />
    </span>
  );
}

/**
 * Pictures and files inside a message, WhatsApp style: one picture large; 2–4 as a 2×2 album; more than 4 show 4 with
 * "+N" on the last; a click opens the viewer on that picture with ← / → through all of them. Other files are
 * document rows (type, name, size) that open in a new tab.
 */
function Media({ files }: { files: ChatFile[] }) {
  const [open, setOpen] = useState<number | null>(null);
  const pics = files.filter((f) => isPicture(f) && f.url);
  const docs = files.filter((f) => !pics.includes(f));
  const shown = pics.slice(0, ALBUM);
  const more = pics.length - shown.length;
  return (
    <>
      {pics.length === 1 && (
        // A fixed 4:3 frame, so the bubble has its full size before the picture arrives.
        <button type="button" onClick={() => setOpen(0)} aria-label={`View ${pics[0].name}`} className="block aspect-[4/3] w-[min(260px,100%)] cursor-zoom-in overflow-hidden rounded p-0">
          <Pic src={pics[0].url!} alt={pics[0].name} />
        </button>
      )}
      {pics.length > 1 && (
        <div className="grid w-[min(260px,100%)] grid-cols-2 gap-1 overflow-hidden rounded">
          {shown.map((f, i) => (
            <button key={f.id} type="button" onClick={() => setOpen(i)} aria-label={`View ${f.name}`}
              className={`relative block cursor-zoom-in p-0 ${pics.length === 3 && i === 0 ? "col-span-2 aspect-[2/1]" : "aspect-square"}`}>
              <Pic src={f.url!} alt={f.name} />
              {more > 0 && i === ALBUM - 1 && (
                <span className="absolute inset-0 grid place-items-center bg-black/55 font-display text-2xl font-bold text-white">+{more}</span>
              )}
            </button>
          ))}
        </div>
      )}
      {docs.map((f) => (
        <a key={f.id} href={f.url ?? undefined} target="_blank" rel="noreferrer" aria-label={`Open ${f.name}`}
          className="flex w-[min(260px,100%)] items-center gap-2.5 rounded-md border border-line bg-surface/80 px-2.5 py-2 text-ink no-underline hover:bg-surface">
          <span className="grid size-9 flex-none place-items-center rounded-md bg-accent-soft font-mono text-[10px] font-bold text-accent">
            {f.name.split(".").pop()?.toUpperCase().slice(0, 4) ?? "FILE"}
          </span>
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[13px] font-semibold">{f.name}</span>
            <span className="text-[11px] text-muted">{sizeText(f.size)}{f.url ? "" : " · office folder"}</span>
          </span>
        </a>
      ))}
      {open !== null && (
        <ImageViewer images={pics.map((f) => ({ src: f.url!, name: f.name }))} start={open} onClose={() => setOpen(null)} />
      )}
    </>
  );
}

/** While selecting (WhatsApp style): `picked` = this message is ticked; `toggle` ticks / unticks it. */
type Selecting = { picked: boolean; toggle: () => void } | null;

/** The message a reply quotes: who wrote it, its text (or "Photo"), first picture. */
export type Quote = { id: string; who: string; text: string; pic?: string };

/**
 * A quoted message inside a reply or above the message box (WhatsApp style). `full`: a forwarded message shows all of
 * its text in the same three-line height, scrolling (owner 2026-10-28).
 */
export function QuoteBox({ q, onClick, onClose, full = false }: { q: Quote; onClick?: () => void; onClose?: () => void; full?: boolean }) {
  const body = (
    <>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[11px] font-semibold text-accent">{q.who}</span>
        <span className={`${full ? "max-h-12 overflow-y-auto pr-1" : "line-clamp-3"} whitespace-pre-wrap break-words text-xs opacity-80`}>{q.text || "📷 Photo"}</span>
      </span>
      {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URL */}
      {q.pic && <img src={q.pic} alt="" className="size-10 flex-none rounded object-cover" />}
    </>
  );
  const cls = `flex w-full ${full ? "items-start" : "items-center"} gap-2 rounded border-l-4 border-accent bg-black/5 px-2 py-1 text-left`;
  if (onClose) {
    return (
      <div className={cls}>
        {body}
        <button type="button" aria-label="Remove" onClick={onClose} className="grid size-6 flex-none cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">✕</button>
      </div>
    );
  }
  return <button type="button" onClick={onClick} className={`${cls} cursor-pointer hover:bg-black/10`}>{body}</button>;
}

function Bubble({ m, files, look, onForward, onSelect, selecting, quote, onQuote, onReply, lit, extra }: {
  m: Msg; files: ChatFile[]; look: Look; onForward?: (m: Msg, files: ChatFile[]) => void;
  /** ⋯ → Select: starts selecting with this message ticked. */
  onSelect?: () => void;
  selecting: Selecting;
  /** The message this one replies to, and jumping to it. */
  quote?: Quote; onQuote?: (id: string) => void;
  onReply?: () => void;
  /** Briefly highlighted (a reply's quote was clicked). */
  lit?: boolean;
  /** Under the message: a revision's status and the reviewer's buttons (013). */
  extra?: ReactNode;
}) {
  const at = new Date(m.createdAt);
  if (m.from === "system") return <div className="keep-round self-center rounded-full bg-sunken px-3 py-1 text-xs text-muted">{m.text} · {time(at)}</div>;
  const { mine } = look;
  const note = look.note || !!look.tone;
  const tone = look.tone === "ok" ? "border border-ok bg-ok-soft" : look.tone === "bad" ? "border border-bad bg-bad-soft" : note ? "border border-warn bg-warn-soft" : mine ? "bg-brand text-brand-ink" : "border border-line bg-surface";
  const row = (
    <div id={`msg-${m.id}`} className={`group/msg flex max-w-[88%] scroll-my-16 items-end gap-1 rounded-md transition-[background-color,box-shadow] duration-700 ${
      lit ? "bg-accent-soft shadow-[0_0_0_6px_var(--accent-soft)]" : ""} ${mine ? "flex-row-reverse self-end" : "self-start"}`}>
      <span aria-hidden className={`keep-round grid size-8 flex-none place-items-center rounded-full font-display text-[11px] font-bold ${mine ? "bg-brand text-brand-ink" : "bg-ink text-bg"}`}>{look.avatar}</span>
      {/* Tight like WhatsApp: pictures almost edge to edge (p-1), text and labels with a small inset. */}
      {/* WhatsApp-like bubble (owner 2026-11-06): round corners, the corner by the sender's picture square. */}
      <div className={`keep-round flex min-w-0 flex-col gap-1 rounded-md text-sm ${files.length ? "p-1" : "px-2.5 py-1.5"} ${mine ? "rounded-br-none" : "rounded-bl-none"} ${tone}`}>
        <span className={`text-[11px] font-semibold ${files.length ? "px-1.5 pt-0.5" : ""} ${mine && !note ? "opacity-80" : "text-muted"}`}>{look.who}</span>
        {quote && <QuoteBox q={quote} onClick={() => onQuote?.(quote.id)} />}
        {/* Pictures first, the message under them as a caption (WhatsApp style). */}
        {files.length > 0 && <Media files={files} />}
        {m.text && <span className={`whitespace-pre-wrap break-words ${files.length ? "px-1.5" : ""}`}>{m.text}</span>}
        {extra && <div className={files.length ? "px-1.5" : ""}>{extra}</div>}
        <span className={`self-end text-[10px] leading-none ${files.length ? "px-1.5 pb-1" : ""} ${mine && !note ? "opacity-70" : "text-muted"}`}>{time(at)}</span>
      </div>
      {!selecting && <MessageMenu m={m} files={files} onForward={onForward} onSelect={onSelect} onReply={onReply} />}
    </div>
  );
  if (!selecting) return row;
  // Selecting: the whole row ticks the message; pictures don't open meanwhile.
  return (
    <div role="checkbox" aria-checked={selecting.picked} tabIndex={0} onClick={selecting.toggle}
      onKeyDown={(e) => { if (e.key === " " || e.key === "Enter") { e.preventDefault(); selecting.toggle(); } }}
      className={`flex cursor-pointer items-center gap-2 rounded-md px-1 py-0.5 ${selecting.picked ? "bg-accent-soft" : "hover:bg-sunken/60"}`}>
      <span aria-hidden className={`keep-round grid size-5 flex-none place-items-center rounded-full border-2 text-[11px] font-bold ${
        selecting.picked ? "border-brand bg-brand text-brand-ink" : "border-muted"}`}>{selecting.picked ? "✓" : ""}</span>
      <div className="pointer-events-none flex min-w-0 flex-1 flex-col">{row}</div>
    </div>
  );
}

/**
 * WhatsApp-style ⋯ on a message (shown on hover / focus): Copy the text, Share its pictures and text through the
 * phone's share menu (WhatsApp, owner 2026-12-07), and for staff Forward it (text and / or files) to another chat. No edit or delete: the conversation is the record of what was agreed.
 */
function MessageMenu({ m, files, onForward, onSelect, onReply }: {
  m: Msg; files: ChatFile[]; onForward?: (m: Msg, files: ChatFile[]) => void; onSelect?: () => void; onReply?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);
  const canCopy = !!m.text;
  const canForward = !!onForward && (!!m.text || files.length > 0);
  const photos = sharePhotos(files);
  const canShare = !!m.text || photos.length > 0;
  const { share, prepare } = useShare();
  // The pictures are fetched when the menu opens, so Share opens the phone's menu at once.
  useEffect(() => { if (open) prepare(photos); }, [open]); // eslint-disable-line react-hooks/exhaustive-deps -- once per opening
  if (!canCopy && !canForward && !onReply && !canShare) return null;
  const item = "flex w-full cursor-pointer items-center gap-2 px-3 py-1.5 text-left text-[13px] hover:bg-sunken";
  return (
    <div ref={ref} className="relative mb-1 self-center">
      <button type="button" aria-label="Message options" aria-expanded={open} onClick={() => setOpen(!open)} title="More"
        className={`grid size-7 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink focus-visible:opacity-100 ${open ? "opacity-100" : "opacity-0 group-hover/msg:opacity-100"}`}>
        <svg aria-hidden viewBox="0 0 24 24" className="size-4 fill-current"><circle cx="5" cy="12" r="2" /><circle cx="12" cy="12" r="2" /><circle cx="19" cy="12" r="2" /></svg>
      </button>
      {open && (
        <div role="menu" className="absolute bottom-8 left-1/2 z-10 w-36 -translate-x-1/2 overflow-hidden rounded-md border border-line bg-surface py-1 shadow-lg">
          {onReply && (
            <button type="button" role="menuitem" className={item} onClick={() => { setOpen(false); onReply(); }}>↩ Reply</button>
          )}
          {canCopy && (
            <button type="button" role="menuitem" className={item} onClick={() => {
              void navigator.clipboard?.writeText(m.text).then(() => { setCopied(true); setTimeout(() => { setCopied(false); setOpen(false); }, 700); });
            }}>⧉ {copied ? "Copied" : "Copy text"}</button>
          )}
          {canShare && (
            // The ⋯ menu closes first: nothing may re-render while the share menu is open (Windows closes it).
            <button type="button" role="menuitem" className={item} onClick={() => { flushSync(() => setOpen(false)); void share(photos, m.text); }}>
              <svg aria-hidden viewBox="0 0 24 24" className="size-3.5 fill-none stroke-current stroke-2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M8.7 13.3l6.6 3.4M15.3 7.3l-6.6 3.4" /><circle cx="18" cy="5.5" r="2.5" /><circle cx="6" cy="12" r="2.5" /><circle cx="18" cy="18.5" r="2.5" />
              </svg>
              Share
            </button>
          )}
          {canForward && (
            <button type="button" role="menuitem" className={item} onClick={() => { setOpen(false); onForward!(m, files); }}>↪ Forward</button>
          )}
          {canForward && onSelect && (
            <button type="button" role="menuitem" className={item} onClick={() => { setOpen(false); onSelect(); }}>☑ Select</button>
          )}
        </div>
      )}
    </div>
  );
}

/** The thread: messages grouped by day, files inside their message, scrolled to the newest. */
export function Thread({ messages, files, look, empty, onForward, onForwardMany, onReply, extra, pickAction, replyAsk, fill = false }: {
  messages: Msg[]; files: ChatFile[]; look: (m: Msg) => Look; empty: ReactNode;
  /** ⋯ → Reply on a message (the chat's message box then shows it). */
  onReply?: (q: Quote) => void;
  /** Wide screens: take the rest of a fixed-height chat panel instead of a capped height (customer request page). */
  /** true: fills its column on wide screens; "always": fills at every width (the customer's chat drawer). */
  fill?: boolean | "always";
  /** Staff chats: a ↪ button next to messages with pictures or files. */
  onForward?: (m: Msg, files: ChatFile[]) => void;
  /** Several selected messages, forwarded as separate messages in order. */
  onForwardMany?: (items: { m: Msg; files: ChatFile[] }[]) => void;
  /** A second button in the Select bar, e.g. "✓ Approve selected" for several articles at once (013). */
  pickAction?: { label: string; run: (items: { m: Msg; files: ChatFile[] }[]) => Promise<boolean> };
  /** Extra row under a message (a revision's status + review buttons); `reply` starts a reply to it. */
  extra?: (m: Msg, files: ChatFile[], reply: () => void) => ReactNode;
  /** Start a reply to this message (and show it), e.g. after ↩ Changes on the request panel; `n` repeats the ask. */
  replyAsk?: { id: string; n: number } | null;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => { ref.current?.scrollTo({ top: ref.current.scrollHeight }); }, [messages.length]);
  // Replies (owner 2026-10-27): a reply shows the message it answers; clicking it jumps there and lights it up.
  const [lit, setLit] = useState<string | null>(null);
  const quoteOf = (m: Msg): Quote => ({
    id: m.id, who: look(m).who, text: m.text,
    pic: files.find((f) => f.messageId === m.id && f.url && (f.mime.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(f.name)))?.url ?? undefined,
  });
  const jump = (id: string) => {
    document.getElementById(`msg-${id}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    setLit(id);
    setTimeout(() => setLit((x) => (x === id ? null : x)), 1600);
  };
  const asked = useRef(0);
  useEffect(() => {
    if (!replyAsk || replyAsk.n === asked.current) return;
    const m = messages.find((x) => x.id === replyAsk.id);
    if (!m) return;
    asked.current = replyAsk.n;
    onReply?.(quoteOf(m));
    // After this render (the highlight is state).
    setTimeout(() => jump(m.id), 0);
  });
  // WhatsApp-style multi-select (owner 2026-10-27): ⋯ → Select, tick messages, forward them together.
  const [picked, setPicked] = useState<string[] | null>(null);
  const filesOf = (id: string) => files.filter((f) => f.messageId === id);
  const forwardPicked = () => {
    const chosen = messages.filter((m) => picked?.includes(m.id));
    if (!chosen.length) return;
    if (onForwardMany) onForwardMany(chosen.map((m) => ({ m, files: filesOf(m.id) })));
    else onForward?.({ ...chosen[0], text: chosen.map((m) => m.text).filter(Boolean).join("\n") }, chosen.flatMap((m) => filesOf(m.id)));
    setPicked(null);
  };
  const groups: { label: string; items: Msg[] }[] = [];
  for (const m of messages) {
    const label = day(new Date(m.createdAt));
    if (groups.at(-1)?.label === label) groups.at(-1)!.items.push(m);
    else groups.push({ label, items: [m] });
  }
  return (
    <div className={`flex flex-col ${fill === "always" ? "min-h-0 flex-1" : fill ? "min-[1100px]:min-h-0 min-[1100px]:flex-1" : ""}`}>
    {/* The thread scrolls inside a height that keeps the message box on screen. */}
    <div ref={ref} className={`flex max-h-[min(55vh,520px)] min-h-[180px] flex-col gap-3 overflow-y-auto bg-bg px-2 py-3 ${
      fill === "always" ? "max-h-none min-h-0 flex-1" : fill ? "min-[1100px]:max-h-none min-[1100px]:min-h-0 min-[1100px]:flex-1" : ""}`}>
      {messages.length === 0 ? <div className="m-auto flex max-w-sm flex-col items-center gap-2 text-center">{empty}</div> : groups.map((g) => (
        <div key={g.label} className="flex flex-col gap-3">
          <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[.08em] text-muted">
            <span className="h-px flex-1 bg-line" />{g.label}<span className="h-px flex-1 bg-line" />
          </div>
          {g.items.map((m) => {
            const canPick = !!onForward && m.from !== "system" && (!!m.text || filesOf(m.id).length > 0);
            return (
              <Bubble key={m.id} m={m} files={filesOf(m.id)} look={look(m)} onForward={onForward} lit={lit === m.id}
                quote={(() => { const t = m.replyTo ? messages.find((x) => x.id === m.replyTo) : undefined; return t ? quoteOf(t) : undefined; })()}
                onQuote={jump} onReply={onReply && m.from !== "system" ? () => onReply(quoteOf(m)) : undefined}
                extra={extra?.(m, filesOf(m.id), () => onReply?.(quoteOf(m)))}
                onSelect={canPick ? () => setPicked([m.id]) : undefined}
                selecting={picked && canPick ? {
                  picked: picked.includes(m.id),
                  toggle: () => setPicked((x) => (x ?? []).includes(m.id) ? (x ?? []).filter((y) => y !== m.id) : [...(x ?? []), m.id]),
                } : null} />
            );
          })}
        </div>
      ))}
    </div>
    {picked && (
      <div className="flex items-center gap-2 border-t border-line bg-surface px-3 py-2 text-sm">
        <button type="button" aria-label="Cancel selection" onClick={() => setPicked(null)}
          className="grid size-8 cursor-pointer place-items-center rounded-full text-muted hover:bg-sunken hover:text-ink">✕</button>
        <b className="flex-1">{picked.length} selected</b>
        {pickAction && (
          <Button small variant="ok" disabled={!picked.length} onClick={async () => {
            const chosen = messages.filter((m) => picked.includes(m.id)).map((m) => ({ m, files: filesOf(m.id) }));
            if (await pickAction.run(chosen)) setPicked(null);
          }}>{pickAction.label}</Button>
        )}
        <Button small variant="primary" disabled={!picked.length} onClick={forwardPicked}>↪ Forward</Button>
      </div>
    )}
    </div>
  );
}

export const ChatIcon = () => (
  <span aria-hidden className="grid size-10 place-items-center rounded-full bg-sunken">
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 text-muted" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12Z" />
    </svg>
  </span>
);

/**
 * The message box: one line that grows, optional files (when `target` is given), Ctrl+Enter sends as `primary`.
 * `actions` draws the send buttons; each calls `send(kind)` with the text and finished files. `canSend` needs text or a
 * file (no empty message is ever sent); `ready` means nothing is uploading or sending. `actions` sit next to the box;
 * `below` (e.g. ↩ Back to Incharge, Send mockup to customer) sits on the right of the hint row under it.
 */
export function Composer<K extends string>({ label, placeholder, target, actions, primary, onSend, banner, error, setError, tone = "line", text, setText, box, below, allowEmpty, reply, onCancelReply }: {
  label: string; placeholder: string; target?: Target; primary: K;
  actions: (send: (kind: K) => void, canSend: boolean, ready: boolean) => ReactNode;
  onSend: (kind: K, text: string, files: SentFile[]) => Promise<boolean>;
  banner?: ReactNode; error: string; setError: (e: string) => void; tone?: "line" | "bad" | "warn";
  text: string; setText: (t: string) => void; box?: React.RefObject<HTMLTextAreaElement | null>;
  below?: (send: (kind: K) => void, canSend: boolean, ready: boolean) => ReactNode;
  /** Kinds that may go without text (the customer's ✓ Approve); plain messages never go empty. */
  allowEmpty?: (kind: K) => boolean;
  /** The message being replied to (shown above the box), and dropping the reply. */
  reply?: Quote | null; onCancelReply?: () => void;
}) {
  const [ups, setUps] = useState<Up[]>([]);
  const [busy, setBusy] = useState(false);

  async function attach(file: File, tmp = crypto.randomUUID()) {
    if (!target) return;
    if (file.size > MAX_FILE_BYTES) return setError(MSG.fileSize);
    const mime = file.type || "application/octet-stream";
    setUps((u) => [...u.filter((x) => x.tmp !== tmp), { tmp, name: file.name, mime, progress: 0, file, preview: URL.createObjectURL(file) }]);
    const t = await target({ fileName: file.name, mime, size: file.size });
    try {
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data!, file, (progress) => setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, progress } : x))));
      setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, progress: 100, done: { id: tmp, provider: t.data!.provider, key: t.data!.key, name: file.name, mime, size: file.size } } : x)));
    } catch (e) {
      setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, error: friendlyError(e) } : x)));
    }
  }

  const uploading = ups.some((u) => !u.done && !u.error);
  const files = ups.flatMap((u) => (u.done ? [u.done] : []));
  const ready = !busy && !uploading;
  const canSend = ready && (text.trim().length > 0 || files.length > 0);
  const send = async (kind: K) => {
    if (!(canSend || (ready && allowEmpty?.(kind)))) return;
    setBusy(true);
    setError("");
    try {
      const ok = await onSend(kind, text, files);
      if (ok) { setText(""); setUps([]); }
    } catch {
      setError(NET_ERROR);
    } finally {
      setBusy(false);
    }
  };
  const buttons = actions((k) => { void send(k); }, canSend, ready);
  const border = tone === "bad" ? "border-bad bg-bad-soft" : tone === "warn" ? "border-warn bg-warn-soft" : "border-line";

  return (
    <div className={`flex flex-col gap-2 border-t px-4 py-3 ${border}`}>
      {banner}
      {reply && <QuoteBox q={reply} onClose={onCancelReply} />}
      {error && <ErrorBox>{error}</ErrorBox>}
      {ups.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {ups.map((u) => (
            <div key={u.tmp} className="flex flex-col items-center gap-1">
              <FileTile name={u.name} mime={u.mime} url={u.preview} href={u.preview} progress={u.done || u.error ? undefined : u.progress} error={u.error}
                onRemove={() => {
                  URL.revokeObjectURL(u.preview); setUps((x) => x.filter((y) => y.tmp !== u.tmp));
                  // Uploaded but not sent: off the cloud now (owner 2026-11-19), not left for the daily sweep.
                  if (u.done) void dropChatUpload({ provider: u.done.provider, key: u.done.key }).catch(() => undefined);
                }} />
              {u.error && <button type="button" className="cursor-pointer text-[11px] font-semibold text-accent" onClick={() => attach(u.file, u.tmp)}>Retry</button>}
            </div>
          ))}
        </div>
      )}
      {/* A long button (e.g. "Send to Mockup Incharge") wraps to its own line on the right instead of squeezing the box. */}
      <div className="flex flex-wrap items-end justify-end gap-2">
        {target && (
          <label className="relative grid size-10 flex-none cursor-pointer place-items-center rounded-md border border-line bg-surface hover:border-brand" title="Attach files">
            <svg aria-hidden viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-2 text-muted" strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5 12.5 20a5.5 5.5 0 0 1-7.8-7.8l9-9a3.7 3.7 0 0 1 5.2 5.2l-9 9a1.8 1.8 0 0 1-2.6-2.6l8.3-8.3" />
            </svg>
            <span className="sr-only">Attach files</span>
            <input type="file" multiple className="sr-only" onChange={(e) => { [...(e.target.files ?? [])].forEach((f) => attach(f)); e.target.value = ""; }} />
          </label>
        )}
        <textarea ref={box} aria-label={label} rows={1} value={text} maxLength={MAX_TEXT} placeholder={placeholder}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); void send(primary); } }}
          className="max-h-32 min-h-10 min-w-[12rem] flex-[1_1_12rem] resize-none overflow-y-auto rounded-[2px] border border-line bg-surface px-3 py-2 text-sm leading-6 outline-none [field-sizing:content] focus:border-brand" />
        {buttons}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-[11px] text-muted">
          Ctrl + Enter to send{text.length > MAX_TEXT - 500 ? ` · ${MAX_TEXT - text.length} characters left` : ""}{uploading ? " · uploading files…" : ""}
        </span>
        {below?.((k) => { void send(k); }, canSend, ready)}
      </div>
    </div>
  );
}
