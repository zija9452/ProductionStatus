"use client";

import { type StaffDetail } from "@/app/(staff)/app/work-actions";
import { staffAction } from "@/lib/offline/actions";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR } from "@/lib/domain/request";
import { ACTION_LABEL, backLabel, type MockupAction } from "@/lib/domain/mockup-flow";
import { ORDER_ACTION_LABEL, orderBackLabel, type OrderAction } from "@/lib/domain/order-flow";

export type Move = MockupAction | OrderAction;

/** Button text for a move made from a chat tab ("Send to Mockup Incharge", "Assign", "↩ Back to Designer"…). */
export function moveLabel(d: StaffDetail, a: Move): string {
  const { r } = d;
  if (a === "back") {
    return r.type === "order"
      ? orderBackLabel({ at: r.at, pendingRev: r.pendingRev, designerId: r.designerId, rev: r.rev, kind: r.kind, canReuse: false, testPrint: r.testPrint })
      : backLabel({ at: r.at, pendingRev: r.pendingRev, designerId: r.designerId });
  }
  return r.type === "order" ? ORDER_ACTION_LABEL[a as OrderAction] : ACTION_LABEL[a as MockupAction];
}

/** Toast after a move (same wording as the action box). */
function doneText(d: StaffDetail, a: Move): string {
  const { code, type, rev } = d.r;
  const inch = type === "order" ? "Filing Incharge" : "Mockup Incharge";
  switch (a) {
    case "forward": return `${code} sent to ${inch}`;
    case "send": return `${code} mockup sent to customer`;
    case "admin_approve": return `${code} approved for the customer`;
    case "test_print": return `${code} test print sent to Printing`;
    case "assign": return `${code} assigned`;
    case "approve": return `${code} Rev ${rev} sent to Admin`;
    case "back": return `${code} sent back`;
    default: return `${code} · ${moveLabel(d, a)}`;
  }
}

/** Runs a move with the composer text as its note (the note then shows in that chat). */
export function useRunMove(d: StaffDetail, onDone: () => void, setError: (e: string) => void) {
  const toast = useToast();
  return async (a: Move, text: string, files: unknown[], designerId?: string, testPrint?: boolean, replyTo?: string | null): Promise<boolean> => {
    if (files.length) { setError("Send the files with Send first, then use this button."); return false; }
    const res = await staffAction({ code: d.r.code, action: a, note: text, designerId: a === "assign" ? designerId ?? null : null, testPrint, replyTo: replyTo ?? null })
      .catch(() => ({ ok: false as const, error: NET_ERROR }));
    if (!res.ok) { setError(res.error); return false; }
    toast(doneText(d, a));
    onDone();
    return true;
  };
}

/** The move buttons next to Send in a chat tab. */
export function MoveButtons({ d, moves, send, canSend, ready, disabled = false, secondary = false }: {
  d: StaffDetail; moves: Move[]; send: (k: Move) => void; canSend: boolean; ready: boolean; disabled?: boolean;
  /** Next to Send: drawn as plain buttons so Send stays the main one. */
  secondary?: boolean;
}) {
  return moves.map((a) => (
    // Every move carries a message, except recording the customer's approval (their OK is already in the chat).
    <Button key={a} variant={secondary ? "default" : a === "admin_approve" ? "ok" : "primary"}
      disabled={disabled || !ready || (!canSend && a !== "admin_approve")}
      title={canSend || a === "admin_approve" ? undefined : a === "back" ? "Write the reason first" : "Write a message first"} onClick={() => send(a)}>
      {moveLabel(d, a)}
    </Button>
  ));
}
