"use client";

import type { ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Textarea } from "@/components/ui/Field";
import { SidePanel } from "./StageTop";

/**
 * A hand-over side panel with a way back (owner 2026-11-12; one component since 2026-11-21 for an order and a
 * shortfall / confirmation entry): Cancel and the Send button in the head bar; the red "↩ Back" link at the bottom
 * turns it into the back form (why, required), with "← Back" and the Back button in the head bar instead.
 * The parent keeps the state (backing, note, error, busy) and does the moves.
 */
export function SendBackPanel({ heading, code, titleExtra, sendLabel, backLabel, canBack, backing, setBacking, note, setNote, error, setError, busy,
  onClose, onSend, onBack, children, backExtra }: {
  /** "Send to production", "Release to production"… (the back label replaces it while backing). */
  heading: string; code: string; titleExtra?: ReactNode;
  sendLabel: ReactNode; backLabel: string; canBack: boolean;
  backing: boolean; setBacking: (b: boolean) => void; note: string; setNote: (n: string) => void;
  error: string; setError: (e: string) => void; busy: boolean;
  onClose: () => void; onSend: () => void; onBack: () => void;
  /** The form while sending on (route, machine…). */
  children?: ReactNode;
  /** Above the why while backing (an order: which designer it goes back to). */
  backExtra?: ReactNode;
}) {
  const title = backing ? backLabel : heading;
  return (
    <SidePanel label={title} title={<>{title} · {code}{!backing ? titleExtra : null}</>} onClose={busy ? () => {} : onClose} actions={<>
      <Button small className="!py-2 min-w-20 justify-center" disabled={busy} onClick={backing ? () => { setBacking(false); setError(""); } : onClose}>{backing ? "← Back" : "Cancel"}</Button>
      {backing
        ? <Button small className="!py-2 min-w-20 justify-center" variant="primary" busy={busy} disabled={!note.trim()} onClick={onBack}>{backLabel}</Button>
        : <Button small className="!py-2 min-w-20 justify-center" variant="primary" busy={busy} onClick={onSend}>{sendLabel}</Button>}
    </>}>
      <div className="flex flex-col gap-5">
        {!backing && children}
        {backing && backExtra}
        {/* No note when it goes on (owner 2026-11-12, like the test print); the back says why. */}
        {backing && (
          <Field label="Why are you sending it back?">
            <Textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
          </Field>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
        {!backing && canBack && (
          <button type="button" onClick={() => setBacking(true)} className="w-fit cursor-pointer self-end text-xs font-semibold text-bad hover:underline">{backLabel}</button>
        )}
      </div>
    </SidePanel>
  );
}
