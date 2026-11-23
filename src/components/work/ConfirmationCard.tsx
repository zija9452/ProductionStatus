"use client";

import { useState } from "react";
import { moveConfirmationAction } from "@/app/(staff)/app/confirmation-actions";
import type { StaffDetail } from "@/app/(staff)/app/work-actions";
import type { ChatFile, Msg } from "@/components/requests/chat";
import { ForwardDialog } from "./ForwardDialog";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { CF_MSG, cleanPiece, questionText, type CfAction } from "@/lib/domain/confirmation";
import { NET_ERROR } from "@/lib/domain/request";

type Cf = NonNullable<StaffDetail["confirmations"]>[number];

/** The confirmation a chat message is a step of, and whether that step carries the answer (green) or the question. */
export function cardOf(d: StaffDetail, m: Msg): { cf: Cf; answer: boolean } | null {
  const cf = m.confirmationId ? d.confirmations?.find((c) => c.id === m.confirmationId) : undefined;
  if (!cf) return null;
  // Steps written with or after the answer are answer steps (the answer and its message share one transaction time).
  return { cf, answer: !!cf.answeredAt && new Date(m.createdAt).getTime() >= new Date(cf.answeredAt).getTime() };
}

const LABEL: Record<CfAction, string> = { answer: "✓ Answer", pass_up: "↑ Ask Admin", pass_down: "→ Reply", reask: "＋ Ask Admin again" };

/**
 * Under a confirmation step in the chat (spec 016 US4): what it is, where it waits, and — on its latest card — the
 * holder's buttons. The message itself (question, note or answer) is the bubble's text.
 */
export function ConfirmationCard({ d, m, files, chat, latest, onDone }: {
  d: StaffDetail; m: Msg; latest: boolean; onDone: () => void;
  /** This card's pictures and the chat it is in (for "Ask customer", which forwards them). */
  files: ChatFile[]; chat: string;
}) {
  const [asking, setAsking] = useState(false);
  const toast = useToast();
  const [doing, setDoing] = useState<CfAction | null>(null);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const c = cardOf(d, m);
  if (!c) return null;
  const { cf, answer } = c;
  const scope = cf.scope === "whole" ? "Whole order" : "Some pieces";
  // Each pair answers its own question (owner 2026-11-19): a button only in the chat it belongs to.
  const base = chat.split(":")[0];
  const inChat = (a: CfAction) => a === "pass_up" ? base === "admin_incharge"
    : a === "pass_down" ? base === "incharge_designer"
    : cf.holder === "admin" ? base === "admin_incharge" || base === "admin_designer" : base === "incharge_designer";
  const actions = latest ? cf.actions.filter(inChat) : [];
  // Admin not knowing the answer asks the customer (owner 2026-11-19): the question and its pictures go to the
  // customer's chat as a plain message (Forward); the customer never sees the card. Admin then writes ✓ Answer.
  const askCustomer = latest && d.role === "admin" && cf.status === "open" && cf.holder === "admin" && cf.dir === "ask"
    && d.channels.some((c) => c.channel === "customer" && c.writable);

  async function run(action: CfAction) {
    if (action === "answer" && !note.trim()) return setError(CF_MSG.answer);
    setBusy(true); setError("");
    const res = await moveConfirmationAction({ id: cf.id, action, note }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast("Sent");
    setDoing(null); setNote("");
    onDone();
  }

  return (
    <div className="flex flex-col gap-1.5 text-xs">
      <b className={`font-mono text-[11px] tracking-[.06em] ${answer ? "text-ok" : "text-warn"}`}>
        {answer ? "✓ ANSWER" : `❓ CONFIRMATION · ${scope}`}
      </b>
      {/* Some pieces (owner 2026-11-19): which pieces, at every step. */}
      {!answer && cf.pieces.length > 0 && (
        <span className="flex flex-col"><b>{cf.pieces.length} piece{cf.pieces.length === 1 ? "" : "s"}:</b>{cf.pieces.map((p) => <span key={p} className="font-mono text-[11px]">• {cleanPiece(p)}</span>)}</span>
      )}
      {asking && <ForwardDialog d={d} from={chat} initialTo="customer" items={[{ files, text: questionText(cf.question, cf.pieces.map(cleanPiece)) }]} onClose={() => setAsking(false)} onDone={onDone} />}
      {(actions.length > 0 || askCustomer) && !doing && (
        <div className="flex flex-wrap gap-1.5">
          {/* Admin (owner 2026-11-19): ✓ Answer and ↪ Ask customer side by side; no Cancel. */}
          {actions.map((a) => (
            <Button key={a} small variant="primary" busy={busy && doing === a} onClick={() => { setDoing(a); setNote(a === "pass_up" ? m.text || cf.question : a === "pass_down" ? cf.answer : ""); setError(""); }}>{LABEL[a]}</Button>
          ))}
          {askCustomer && <Button small variant="primary" onClick={() => setAsking(true)}>↪ Ask customer</Button>}
        </div>
      )}
      {doing && (
        <div className="flex flex-col gap-1.5">
          <Textarea rows={2} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} autoFocus
            placeholder={doing === "answer" ? "The answer…" : "A note (optional)…"} />
          <div className="flex gap-1.5">
            <Button small variant="primary" busy={busy} onClick={() => run(doing)}>{LABEL[doing]}</Button>
            <Button small disabled={busy} onClick={() => { setDoing(null); setNote(""); setError(""); }}>Back</Button>
          </div>
        </div>
      )}
      {error && <ErrorBox>{error}</ErrorBox>}
    </div>
  );
}
