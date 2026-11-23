"use client";

import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Field, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR } from "@/lib/domain/request";
import { SendIcon } from "./QuickForward";

type Go = "checked" | "back";

/**
 * The Checker's step (owner 2026-11-07; one component since 2026-11-21 for an order and a shortfall / confirmation
 * entry): the files are right → "Send to Incharge" (a note optional), or a mistake → "↩ Back to Designer" (what is
 * wrong, required). Buttons next to the panel title, a small pop-up for the note.
 */
export function CheckButtons({ code, designer, onSend, onDone, backExtra }: {
  code: string; designer?: string | null;
  /** Does the move; the note is required for "back". */
  onSend: (go: Go, note: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  onDone: () => void;
  /** Above the note when sending back (an order: which designer it goes back to). */
  backExtra?: ReactNode;
}) {
  const [open, setOpen] = useState<Go | null>(null);
  return (
    <>
      <Button variant="primary" small onClick={() => setOpen("checked")}><SendIcon /> Send to Incharge</Button>
      <Button small onClick={() => setOpen("back")}>↩ Back to Designer</Button>
      {open && <CheckDialog code={code} designer={designer} go={open} onSend={onSend} backExtra={backExtra} onClose={() => setOpen(null)} onDone={onDone} />}
    </>
  );
}

function CheckDialog({ code, designer, go, onSend, backExtra, onClose, onDone }: {
  code: string; designer?: string | null; go: Go; onSend: (go: Go, note: string) => Promise<{ ok: true } | { ok: false; error: string }>;
  backExtra?: ReactNode; onClose: () => void; onDone: () => void;
}) {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const back = go === "back";
  async function send() {
    if (back && !note.trim()) return setError("Write what the designer should fix.");
    setBusy(true); setError("");
    const res = await onSend(go, note).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(back ? `${code} sent back to the designer` : `${code} sent to the Filing Incharge`);
    onClose();
    onDone();
  }
  const title = back ? "Back to Designer" : "Send to Filing Incharge";
  return (
    <Dialog label={title} title={<>{title} · {code}{designer ? <span className="font-normal text-muted"> · {designer}</span> : null}</>} onClose={onClose}>
        {back && backExtra}
        <Field label={back ? "What should the designer fix?" : "Note for the Incharge"} optional={!back}>
          <Textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" busy={busy} disabled={(back && !note.trim())} onClick={() => void send()}>
            {back ? "↩ Send back" : <><SendIcon /> Send to Incharge</>}
          </Button>
        </div>
    </Dialog>
  );
}
