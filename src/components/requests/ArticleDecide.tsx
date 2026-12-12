"use client";

import { use, useState, useTransition, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Textarea } from "@/components/ui/Field";
import { SharePhotos, ShareButton } from "@/components/ui/ShareButton";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR } from "@/lib/domain/request";

type Result = { ok: boolean; error?: string };

/**
 * ✓ / ↩ changes for one article (spec 013, each article on its own): the customer, the Incharge, Admin, or Admin
 * recording a customer's phone answer. ↩ opens a box for what to change.
 */
export function ArticleAnswer({ okLabel, changesLabel, placeholder, run, small = true, quick = false, onSent, rev, confirmOk, onChanges, okPrimary = false, okIcon, alsoOk }: {
  /** Null: only ↩ (changes on their way to the designer). */
  okLabel: string | null; changesLabel: string; placeholder: string;
  run: (decision: "ok" | "changes", note: string) => Promise<Result>;
  small?: boolean;
  /** ↩ sends it back at once, no box (the Incharge / Admin then write in the chat, if they want). */
  quick?: boolean;
  /** After it went (e.g. open the chat's message box as a reply to the article). */
  onSent?: (decision: "ok" | "changes") => void;
  /** The revision being answered (owner 2026-11-03): "Changes on Rev 2" shows while the changes are written. */
  rev?: string | null;
  /** Asked before ✓ goes (e.g. approving an older Rev while newer pictures are being made). */
  confirmOk?: string;
  /** ↩ does this instead (e.g. in a chat: reply to the article in the message box; the changes go with that message). */
  onChanges?: () => void;
  /** ✓ in the theme colour with this icon (Admin's "Send to customer", owner 2026-11-07). */
  okPrimary?: boolean; okIcon?: ReactNode;
  /** One more ✓ in the same row, e.g. a sample's "✓ Approve design" for Admin (spec 020, owner 2026-12-12). */
  alsoOk?: { label: string; onClick: () => void };
}) {
  const toast = useToast();
  // The customer's pictures (owner 2026-12-07): Share on the left of Request changes.
  const photos = use(SharePhotos);
  const [asking, setAsking] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const send = (decision: "ok" | "changes") => {
    if (decision === "ok" && confirmOk && !window.confirm(confirmOk)) return;
    go(decision);
  };
  const go = (decision: "ok" | "changes") => start(async () => {
    setError("");
    const res = await run(decision, decision === "changes" ? note : "").catch(() => ({ ok: false, error: NET_ERROR }));
    if (!res.ok) return setError(res.error ?? "Something went wrong.");
    toast(decision === "ok" ? "Done" : quick ? "Sent back · write what to change below (optional)" : "Changes sent");
    setAsking(false); setNote("");
    onSent?.(decision);
  });
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-2">
      {error && <ErrorBox>{error}</ErrorBox>}
      {asking ? (
        <>
          {rev && <span className="text-xs font-semibold text-muted">Changes on <span className="rounded bg-sunken px-1.5 py-0.5 font-mono text-ink">Rev {rev}</span></span>}
          <Textarea autoFocus rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} placeholder={placeholder} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button small={small} busy={pending} onClick={() => { setAsking(false); setNote(""); }}>Cancel</Button>
            <Button small={small} variant="primary" busy={pending} disabled={!note.trim()} onClick={() => send("changes")}>Send changes</Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          {photos.length > 0 && <ShareButton photos={photos} />}
          <Button small={small} busy={pending} onClick={() => (onChanges ? onChanges() : quick ? send("changes") : setAsking(true))}>{changesLabel}</Button>
          {okLabel && <Button small={small} variant={okPrimary ? "primary" : "ok"} busy={pending} onClick={() => send("ok")}>{okIcon}{okIcon ? " " : ""}{okLabel}</Button>}
          {alsoOk && <Button small={small} variant="primary" busy={pending} onClick={alsoOk.onClick}>{alsoOk.label}</Button>}
        </div>
      )}
    </div>
  );
}

/** "2 selected · ✓ Approve selected · Clear" for answering several articles at once (owner 2026-10-28). */
export function SelectedBar({ count, label, onRun, onClear, extra, primary = false }: {
  count: number; label?: string; onRun?: () => Promise<void>; onClear: () => void;
  /** The run button in the theme colour (Admin's "Send selected to customer"). */
  primary?: boolean;
  /** Another button for the selection, e.g. "Assign selected…". */
  extra?: ReactNode;
}) {
  const [pending, start] = useTransition();
  if (!count) return null;
  return (
    <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-2 rounded-md border border-brand bg-accent-soft px-3 py-2 text-sm shadow-sm">
      <b className="flex-1">{count} selected</b>
      <Button small busy={pending} onClick={onClear}>Clear</Button>
      {extra}
      {label && onRun && <Button small variant={primary ? "primary" : "ok"} busy={pending} onClick={() => start(onRun)}>{label}</Button>}
    </div>
  );
}

/**
 * A change request on an approved article (owner 2026-11-05): "Request a change · Rev N" or "Request approval · Rev N" on a Rev
 * the customer was sent. It warns first that the article is approved (and ordered, if so); the approval stays until
 * J&S decides.
 */
export function ChangeRequestBox({ rev, approved, isApproved, ordered, run }: {
  /** This Rev's number and the approved one's. */
  rev: string | null; approved: string | null; isApproved: boolean;
  /** An order was already placed with this article. */
  ordered: boolean;
  run: (kind: "approve" | "changes", note: string) => Promise<Result>;
}) {
  const toast = useToast();
  const photos = use(SharePhotos);
  const [kind, setKind] = useState<"approve" | "changes" | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const close = () => { setKind(null); setNote(""); setError(""); };
  const send = () => start(async () => {
    setError("");
    const res = await run(kind!, note).catch(() => ({ ok: false, error: NET_ERROR }));
    if (!res.ok) return setError(res.error ?? "Something went wrong.");
    toast("Change request sent to J&S");
    close();
  });
  if (!kind) {
    return (
      <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-2">
        {photos.length > 0 && <ShareButton photos={photos} />}
        <Button small onClick={() => setKind("changes")}>Request a change · Rev {rev}</Button>
        {!isApproved && <Button small onClick={() => setKind("approve")}>Request approval · Rev {rev}</Button>}
      </div>
    );
  }
  return (
    <div className="flex flex-col gap-2 border-t border-line pt-2">
      <div className="rounded-md border border-warn bg-warn-soft px-2.5 py-2 text-xs">
        <b>⚠ Rev {approved} is already approved.</b> Your change request goes to J&amp;S for review. Until they reply, Rev {approved} stays approved.
        {ordered && <><br /><b>⚠ An order is already placed with this design.</b> Changes may delay your order.</>}
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
      <span className="text-xs font-semibold text-muted">
        {kind === "approve" ? <>Request approval of <span className="rounded bg-sunken px-1.5 py-0.5 font-mono text-ink">Rev {rev}</span></> : <>Changes on <span className="rounded bg-sunken px-1.5 py-0.5 font-mono text-ink">Rev {rev}</span></>}
      </span>
      <Textarea autoFocus rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)}
        placeholder={kind === "approve" ? "Anything to add? (optional)" : "What should we change?"} />
      <div className="flex flex-wrap justify-end gap-2">
        <Button small busy={pending} onClick={close}>Cancel</Button>
        <Button small variant="primary" busy={pending} disabled={(kind === "changes" && !note.trim())} onClick={send}>Send request</Button>
      </div>
    </div>
  );
}

/**
 * Admin's answer to a customer's change request on an approved article (owner 2026-11-05): Decline (the reason goes to
 * the customer), ✓ Accept for "approve Rev N instead", or 🔓 Reopen this MR (changes come to Admin to send on; else the
 * article goes back to the customer). Never straight to the Incharge.
 */
export function ChangeDecisionBox({ kind, rev, approved, note, ordered, run, reopen }: {
  kind: "approve" | "changes"; rev: string | null; approved: string | null; note: string; ordered: boolean;
  run: (accept: boolean, note: string) => Promise<Result>;
  reopen: (note: string) => Promise<Result>;
}) {
  const toast = useToast();
  const [mode, setMode] = useState<"decline" | "reopen" | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const go = (what: "accept" | "decline" | "reopen") => start(async () => {
    setError("");
    const res = await (what === "reopen" ? reopen(text) : run(what === "accept", what === "decline" ? text : "")).catch(() => ({ ok: false, error: NET_ERROR }));
    if (!res.ok) return setError(res.error ?? "Something went wrong.");
    toast(what === "accept" ? `Rev ${rev} approved` : what === "decline" ? "Change request declined" : "Reopened");
    setMode(null); setText("");
  });
  return (
    <div className="flex flex-col gap-2 rounded-md border border-bad bg-bad-soft px-2.5 py-2 text-sm max-sm:px-2">
      <b className="text-xs">↩ Approved Rev {approved} · customer asks: {kind === "approve" ? `approve Rev ${rev} instead` : `changes on Rev ${rev}`}</b>
      {note ? <p className="m-0 whitespace-pre-wrap">{note}</p> : <p className="m-0 text-xs text-muted">No note. Call the customer if anything is unclear.</p>}
      {ordered && <span className="text-xs font-semibold text-bad">⚠ An order is already placed with this article. It keeps the old pictures until a new approval.</span>}
      {error && <ErrorBox>{error}</ErrorBox>}
      {mode ? (
        <>
          <span className="text-xs">
            {mode === "decline" ? <b>Decline · why not? The customer sees this.</b>
              : kind === "changes" ? <><b>🔓 Reopen this MR:</b> the approval comes off and the customer&apos;s changes on Rev {rev} come to you, to send on to the Incharge.</>
                : <><b>🔓 Reopen this MR:</b> the approval comes off and the customer chooses again (approve any Rev or ask for changes).</>}
          </span>
          <Textarea autoFocus rows={2} value={text} maxLength={2000} onChange={(e) => setText(e.target.value)}
            placeholder={mode === "decline" ? "e.g. printing has started" : "Message for the customer (optional)"} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button small busy={pending} onClick={() => { setMode(null); setText(""); }}>Cancel</Button>
            <Button small variant="primary" busy={pending} disabled={(mode === "decline" && !text.trim())} onClick={() => go(mode)}>{mode === "decline" ? "Decline" : "🔓 Reopen"}</Button>
          </div>
        </>
      ) : (
        <div className="flex flex-wrap justify-end gap-2">
          <Button small busy={pending} onClick={() => setMode("decline")}>Decline</Button>
          <Button small busy={pending} onClick={() => setMode("reopen")}>🔓 Reopen this MR</Button>
          {kind === "approve" && <Button small variant="ok" busy={pending} onClick={() => go("accept")}>✓ Approve Rev {rev}</Button>}
        </div>
      )}
    </div>
  );
}

/**
 * Admin's "🔓 Reopen this MR" on an approved article without a change request (owner 2026-11-05, e.g. after a phone
 * call): the approval comes off and the customer chooses again (approve any Rev or ask for changes).
 */
export function ReopenButton({ ordered, run }: { ordered: boolean; run: (note: string) => Promise<Result> }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  if (!open) return <div className="flex justify-end"><Button small onClick={() => setOpen(true)}>🔓 Reopen this MR</Button></div>;
  return (
    <div className="flex flex-col gap-2 rounded-md border border-line bg-surface px-2.5 py-2 text-xs max-sm:px-2">
      <span><b>Reopen this article for the customer?</b> The approval comes off; they can approve any Rev they were sent or ask for changes.</span>
      {ordered && <span className="font-semibold text-bad">⚠ An order is already placed with it. The order keeps the old pictures until the new approval.</span>}
      {error && <ErrorBox>{error}</ErrorBox>}
      <Textarea rows={2} value={note} maxLength={2000} onChange={(e) => setNote(e.target.value)} placeholder="Message for the customer (optional)" />
      <div className="flex flex-wrap justify-end gap-2">
        <Button small busy={pending} onClick={() => { setOpen(false); setNote(""); setError(""); }}>Cancel</Button>
        <Button small variant="primary" busy={pending} onClick={() => start(async () => {
          setError("");
          const res = await run(note).catch(() => ({ ok: false, error: NET_ERROR }));
          if (!res.ok) return setError(res.error ?? "Something went wrong.");
          toast("Reopened");
          setOpen(false); setNote("");
        })}>🔓 Reopen</Button>
      </div>
    </div>
  );
}
