"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { forwardToChat, type StaffDetail } from "@/app/(staff)/app/work-actions";
import type { ChatFile } from "@/components/requests/chat";
import { FileTile } from "@/components/requests/parts";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { forwardLock, forwardMoves } from "@/lib/domain/articles";
import { sendsBackToDesigner, type Channel } from "@/lib/domain/channels";
import { NET_ERROR } from "@/lib/domain/request";

/** One message to forward: its pictures / files and text. */
export type ForwardItem = { files: ChatFile[]; text: string };

/**
 * "Forward to…" (WhatsApp style): pick one of your other chats and send the same pictures / files there. One message
 * gets an editable text; several selected messages go as separate messages, in order (owner 2026-10-27). Only chats
 * you may write in are offered (the server checks again).
 */
export function ForwardDialog({ d, from, items, onClose, onDone, initialTo }: {
  d: StaffDetail; from: string; items: ForwardItem[];
  /** The chat picked to begin with (a confirmation's "Ask customer": the customer's chat). */
  initialTo?: string;
  onClose: () => void; onDone: () => void;
}) {
  const files = items.flatMap((i) => i.files);
  const many = items.length > 1;
  const original = many ? "" : items[0]?.text ?? "";
  const toast = useToast();
  const targets = d.channels.filter((c) => c.writable && c.key !== from);
  // Chats are keyed per designer on article-wise mockups ("incharge_designer:<id>"); rules go by the channel.
  const chanOf = (key: string): Channel => d.channels.find((c) => c.key === key)!.channel;
  const lockOf = (key: string) => forwardLock(d.role, chanOf(key), d.r, items.flatMap((i) => i.files));
  const [to, setTo] = useState<string | null>((initialTo && targets.some((t) => t.key === initialTo && !lockOf(t.key)) ? initialTo : null)
    ?? targets.find((t) => !lockOf(t.key))?.key ?? null);
  const [text, setText] = useState(original);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    if (!to) return;
    setBusy(true); setError("");
    // Moving articles on is one step with all their pictures.
    const batches = !many || forwardMoves(d.role, chanOf(to), d.r, files).length ? [{ files, text: many ? "" : text }] : items;
    let res: { ok: boolean; error?: string } = { ok: true };
    for (const b of batches) {
      res = await forwardToChat({ code: d.r.code, channel: chanOf(to), peerId: d.channels.find((c) => c.key === to)?.peerId, fileIds: b.files.map((f) => f.id), text: b.text })
        .catch(() => ({ ok: false as const, error: NET_ERROR }));
      if (!res.ok) break;
    }
    setBusy(false);
    if (!res.ok) return setError(res.error ?? NET_ERROR);
    toast(`Forwarded to ${targets.find((t) => t.key === to)?.tab ?? "chat"}`);
    onClose();
    onDone();
  }

  return (
    <Dialog title={many ? `Forward ${items.length} messages` : files.length ? `Forward ${files.length} file${files.length > 1 ? "s" : ""}` : "Forward message"} onClose={onClose}>
        {many && <p className="m-0 text-xs text-muted">They go as {items.length} separate messages, in this order.</p>}
        {files.length > 0 && <div className="flex flex-wrap gap-2">{files.map((f) => <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} />)}</div>}
        {targets.length === 0 ? <p className="m-0 text-sm text-muted">You have no other chat to forward to.</p> : (
          <>
            <div role="radiogroup" aria-label="Forward to" className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-muted">Forward to</span>
              {targets.map((t) => (
                <label key={t.key} className={`flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${
                  lockOf(t.key) ? "cursor-not-allowed border-line opacity-60" : to === t.key ? "cursor-pointer border-brand bg-accent-soft" : "cursor-pointer border-line"}`}>
                  <input type="radio" name="forward-to" className="accent-[var(--brand)]" checked={to === t.key} disabled={!!lockOf(t.key)} onChange={() => setTo(t.key)} />
                  <span className="flex flex-col">
                    <span>💬 {t.tab}</span>
                    {lockOf(t.key) && <span className="text-xs text-muted">🔒 {lockOf(t.key)}</span>}
                  </span>
                </label>
              ))}
            </div>
            {to && forwardMoves(d.role, chanOf(to), d.r, files).length > 0 && (
              <p className="m-0 rounded-md bg-ok-soft px-2.5 py-1.5 text-xs font-semibold text-ink">
                ✓ This sends {forwardMoves(d.role, chanOf(to), d.r, files).length === 1 ? "this article" : `${forwardMoves(d.role, chanOf(to), d.r, files).length} articles`} on
                {d.role === "admin" ? " to the customer for approval" : " to Admin"}.
              </p>
            )}
            {to && sendsBackToDesigner(d.role, chanOf(to), d.r) && (
              <p className="m-0 rounded-md bg-warn-soft px-2.5 py-1.5 text-xs font-semibold text-ink">
                This sends Rev {d.r.pendingRev} back to the designer for changes (it goes to their My tasks).
              </p>
            )}
            {!many && <Textarea aria-label="Message (optional)" placeholder="Add a message (optional)…" value={text} onChange={(e) => setText(e.target.value)} rows={files.length ? 2 : 3} />}
          </>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          {targets.length > 0 && <Button variant="primary" busy={busy} disabled={!to || (!many && !files.length && !text.trim())} onClick={() => void send()}>↪ Forward</Button>}
        </div>
    </Dialog>
  );
}
