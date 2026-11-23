"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/Dialog";
import { reviewArticles, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { Button } from "@/components/ui/Button";
import { SendIcon } from "./QuickForward";
import { ErrorBox, Field, Select, Textarea } from "@/components/ui/Field";
import { QuoteBox } from "@/components/requests/chat";
import { DesignerOptions } from "./AssignDialog";
import { useToast } from "@/components/ui/Toast";
import { articlePictures } from "@/lib/domain/articles";
import { itemTitle, NET_ERROR } from "@/lib/domain/request";

type Item = StaffDetail["r"]["items"][number];

const WHO = { customer: "Customer", admin: "Admin", incharge: "Incharge" } as const;

/**
 * "↩ Send changes to …" (owner 2026-10-28): a pop-up with who it goes to (the Incharge for Admin, the article's
 * designer for the Incharge), the changes asked (forwarded with it, ticked by default) and an optional note.
 */
export function PassOnDialog({ d, it, onClose, onDone, replyTo = null, fresh = false }: {
  d: StaffDetail; it: Item; onClose: () => void; onDone: () => void;
  /** The pictures this answers (shown quoted with the changes in the chat). */
  replyTo?: string | null;
  /** Admin's own changes on new pictures (owner 2026-11-10): the note is what to change, so it is required. */
  fresh?: boolean;
}) {
  const toast = useToast();
  // Admin (owner 2026-11-03): to anyone; by default whoever Admin gave this article to last time (the Mockup Incharge
  // after a Forward, or the designer Admin assigned directly). Who made it is shown under the list.
  const admin = d.role === "admin";
  const made = admin && it.designerId && d.designers.some((x) => x.id === it.designerId) ? it.designerId : null;
  const lastGiven = [...d.r.history].reverse()
    .find((h) => h.fromLabel === "Admin" && (!h.itemId || h.itemId === it.id) && /^(Mockup|Filing) (Incharge|Designer)/.test(h.toLabel));
  const given = lastGiven && / Designer/.test(lastGiven.toLabel) && d.designers.some((x) => x.id === lastGiven.peerId) ? lastGiven.peerId! : "incharge";
  // Incharge (owner 2026-11-04): any designer too (the maker may be busy or away); by default who made it.
  const pick = !admin && d.designers.length > 0;
  const maker = it.designerId && d.designers.some((x) => x.id === it.designerId) ? it.designerId : null;
  const [toId, setToId] = useState(admin ? given : maker ?? "");
  const nameOf = (id: string) => d.designers.find((x) => x.id === id)?.name.replace(/ \(me\)$/, "");
  const to = admin
    ? (toId === "incharge" ? "Mockup Incharge" : nameOf(toId) ?? "the designer")
    : pick ? nameOf(toId) ?? "the designer"
    : d.r.team.find((t) => t.id === it.designerId)?.name ?? d.r.designer ?? "the designer";
  const asked = fresh ? "" : it.stageNote.trim();
  const by = WHO[(it.stageNoteBy ?? "customer") as keyof typeof WHO] ?? "Customer";
  const [forward, setForward] = useState(!!asked);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function send() {
    if (pick && !toId) return setError("Choose a designer.");
    if (fresh && !note.trim()) return setError("Write what to change.");
    setBusy(true); setError("");
    // What goes with it: the changes asked (forwarded) and / or the note.
    const text = [forward && asked ? `${by}: ${asked}` : "", note.trim()].filter(Boolean).join("\n\n");
    const res = await reviewArticles({ code: d.r.code, itemIds: [it.id], decision: "changes", note: text, replyTo, toDesigner: (admin || pick) && toId && toId !== "incharge" ? toId : null })
      .catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`Changes sent to ${to}`);
    onClose();
    onDone();
  }

  return (
    <Dialog title="Send changes" onClose={onClose}>
        <p className="m-0 rounded-md bg-sunken px-2.5 py-1.5 text-sm">
          <b>Article {d.r.items.indexOf(it) + 1}</b> · {itemTitle(d.r.items, it.id)}
        </p>
        {admin ? (
          <Field label="To">
            <Select value={toId} onChange={(e) => setToId(e.target.value)}>
              <DesignerOptions list={d.designers} incharge={{ dept: "mockup", name: d.incharges?.mockup }} madeBy={made} />
            </Select>
            {made && <span className="text-xs font-normal text-muted">{d.designers.find((x) => x.id === made)?.name.replace(/ \(me\)$/, "")} made this article.</span>}
          </Field>
        ) : pick ? (
          <Field label="To">
            <Select value={toId} onChange={(e) => setToId(e.target.value)}>
              {!maker && <option value="">Choose a designer…</option>}
              <DesignerOptions list={d.designers} madeBy={maker} />
            </Select>
            {maker && toId !== maker && <span className="text-xs font-normal text-muted">{nameOf(maker)} made this article; it moves to {to}.</span>}
          </Field>
        ) : (
          <div className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted">To</span>
            <label className="flex items-center gap-2 rounded-md border border-brand bg-accent-soft px-3 py-2 text-sm">
              <input type="radio" checked readOnly className="accent-[var(--brand)]" /> 💬 {to}
            </label>
          </div>
        )}
        {/* The changes asked go along like a forwarded chat message; ✕ leaves them out. */}
        {asked && (forward
          ? (
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-muted">↪ Forwarding</span>
              <QuoteBox q={{ id: it.id, who: `↪ ${by}`, text: asked, pic: articlePictures(d.r.files, it.id, d.r.rev)[0]?.url ?? undefined }} onClose={() => setForward(false)} full />
            </div>
          )
          : <button type="button" onClick={() => setForward(true)} className="w-fit cursor-pointer text-xs font-semibold text-accent hover:underline">↪ Forward the {by.toLowerCase()}&apos;s message</button>)}
        <Field label={fresh ? "What to change" : "Note (optional)"}>
          <Textarea autoFocus={fresh} rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder={fresh ? "What should be changed?" : "Anything to add?"} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" busy={busy} onClick={() => void send()}><SendIcon /> Send changes to {to}</Button>
        </div>
    </Dialog>
  );
}
