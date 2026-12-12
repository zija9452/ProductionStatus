"use client";

import { useState } from "react";
import { staffAction } from "@/lib/offline/actions";
import { assignArticles, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Select, Textarea } from "@/components/ui/Field";
import { QuoteBox } from "@/components/requests/chat";
import { SidePanel } from "./StageTop";
import { MachinePick } from "./ProduceTop";
import { BackDesigner, DesignerOptions, madeBy } from "./AssignDialog";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR } from "@/lib/domain/request";
import { teamTarget } from "@/lib/domain/notifications";
import { ownWords } from "@/lib/domain/note-for-you";
import { printVersion, testPrintRounds } from "@/lib/domain/order-flow";

/**
 * Admin, new mockup request: a green button next to the panel title hands it to the Mockup Incharge (owner
 * 2026-10-28). It opens a pop-up with the customer's message forwarded (✕ to leave out) and an optional note.
 * Owner 2026-11-03: "To" is the Mockup Incharge by default, or any Mockup Designer directly (article-wise mockups).
 */
export function QuickForward({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  // Orders too (owner 2026-11-06): the Filing Incharge by default, or a Filing Designer. The Incharge gives the job
  // to a designer the same way, from this button (not from the chat, which only sends messages).
  const admin = d.role === "admin" && d.actions.includes("forward");
  const incharge = d.role === "incharge" && d.actions.includes("assign");
  if (!admin && !incharge) return null;
  return (
    <>
      <Button variant="primary" small title={incharge ? "Assign to a designer" : `Assign to the ${d.r.type === "order" ? "Filing" : "Mockup"} Incharge or a designer`} onClick={() => setOpen(true)}><SendIcon /> Assign To...</Button>
      {open && <AssignIncharge d={d} onClose={() => setOpen(false)} onDone={onDone} />}
    </>
  );
}

/**
 * Filing Incharge, test print file in (owner 2026-11-06): a button next to the panel title. The pop-up sends the
 * one-size file to Printing (default) or straight to Cutting, or sends it back to the designer with a note.
 */
export function TestPrintSend({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  if (d.role !== "incharge" || !d.actions.includes("test_print")) return null;
  return (
    <>
      <Button variant="primary" small className="!py-2" title="Send the test print file on, or back to the designer" onClick={() => setOpen(true)}><SendIcon /> Send Test Print...</Button>
      {open && <TestPrintDialog d={d} onClose={() => setOpen(false)} onDone={onDone} />}
    </>
  );
}

/** Paper plane "send" icon (owner 2026-11-06, like the app's other Send buttons). */
export const SendIcon = () => (
  <svg viewBox="0 0 24 24" aria-hidden className="inline size-4 align-[-3px]" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
  </svg>
);

function TestPrintDialog({ d, onClose, onDone }: { d: StaffDetail; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [stage, setStage] = useState<"printing" | "cutting">("printing");
  const [backing, setBacking] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const designer = d.r.designer ?? "designer";
  // Back to the designer who made it, or any other one (owner 2026-11-12).
  const [backTo, setBackTo] = useState(() => madeBy(d));
  // The machine before Printing (owner 2026-11-12); not needed straight to Cutting.
  const [machine, setMachine] = useState(d.r.machine ?? "");
  const [noMachine, setNoMachine] = useState(false);
  const backName = d.designers.find((x) => x.id === backTo)?.name.replace(/ \(me\)$/, "") ?? designer;

  async function go(action: "test_print" | "back") {
    if (action === "back" && !note.trim()) return setError("Write what the designer should change.");
    if (action === "test_print" && stage === "printing" && !machine) return setNoMachine(true);
    setBusy(true); setError("");
    const res = await staffAction({ code: d.r.code, action, note, stage: action === "test_print" ? stage : undefined,
      machine: action === "test_print" && stage === "printing" && machine !== d.r.machine ? machine : undefined,
      designerId: action === "back" ? backTo || null : undefined })
      .catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(action === "back" ? `${d.r.code} sent back to ${backName}` : `${d.r.code} test print sent to ${stage === "cutting" ? "Cutting" : "Printing"}`);
    onClose();
    onDone();
  }

  return (
    <SidePanel label="Send test print" title={<>{backing ? "Back to designer" : "Send test print"} · {d.r.code} · TP Rev {printVersion(d.r.files, d.r.history, d.r.pendingRev) ?? testPrintRounds(d.r.history).filter((t) => t.result === "changes").length + 1}</>} onClose={onClose}
      actions={<>
          <Button small className="!py-2 min-w-20 justify-center" onClick={backing ? () => { setBacking(false); setError(""); } : onClose}>{backing ? "← Back" : "Cancel"}</Button>
          {backing
            ? <Button small className="!py-2 min-w-20 justify-center" variant="primary" busy={busy} disabled={!note.trim()} onClick={() => void go("back")}>↩ Back to {backName}</Button>
            : <Button small className="!py-2 min-w-20 justify-center" variant="primary" busy={busy} onClick={() => void go("test_print")}><SendIcon /> Send to {stage === "cutting" ? "Cutting" : "Printing"}</Button>}
      </>}>
      <div className="flex flex-col gap-5">
        {!backing && (
          <div role="radiogroup" aria-label="Send to" className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted">Send to</span>
            {([["printing", "Printing", "Printed, then Transfer and Cutting."], ["cutting", "Cutting", "No printing: straight to Cutting."]] as const).map(([v, label, hint]) => (
              <label key={v} className={`flex cursor-pointer items-start gap-2 border px-3 py-2 text-sm ${stage === v ? "border-brand bg-accent-soft" : "border-line"}`}>
                <input type="radio" name="tp-stage" className="mt-0.5 accent-[var(--brand)]" checked={stage === v} onChange={() => setStage(v)} />
                <span className="flex flex-col"><b className="font-semibold">{label}</b><span className="text-xs text-muted">{hint}</span></span>
              </label>
            ))}
          </div>
        )}
        {backing && <BackDesigner d={d} value={backTo} onChange={setBackTo} />}
        {!backing && stage === "printing" && <MachinePick d={d} value={machine} missing={noMachine} onChange={(m) => { setMachine(m); setNoMachine(false); }} />}
        {/* No note when it goes on to production (owner 2026-11-12); only the back says what to change. */}
        {backing && (
          <Field label="What should change?">
            <Textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder={`Tell ${backName} what to fix.`} />
          </Field>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
        {!backing && (
          <button type="button" onClick={() => setBacking(true)} className="w-fit cursor-pointer self-end text-xs font-semibold text-bad hover:underline">
            ↩ Back to designer
          </button>
        )}
          </div>
    </SidePanel>
  );
}

/** The customer's last chat message (owner: only the last one), else the request's overall notes. */
type Fwd = { id: string; who: string; text: string; by: "Customer" | "Admin" };

function customerWords(d: StaffDetail): Fwd[] {
  const last = [...d.r.messages].reverse().find((m) => m.from === "customer" && m.text.trim());
  if (last) return [{ id: last.id, who: "↪ Customer", text: last.text.trim(), by: "Customer" }];
  return d.r.notes?.trim() ? [{ id: "notes", who: "↪ Customer · Overall notes", text: d.r.notes.trim(), by: "Customer" }] : [];
}

/**
 * Admin's latest note to the Incharge (forward, test print, back…), for the Incharge to pass on to the designer,
 * without the customer's words it quoted: those go as their own line (owner 2026-11-12: nothing twice).
 */
function adminWords(d: StaffDetail, customer: Fwd[]): Fwd[] {
  const h = d.r.history.findLast((x) => x.fromLabel === "Admin" && teamTarget(x.toLabel)?.role === "incharge" && x.note?.trim());
  const text = h ? ownWords(h.note!, [d.r.notes ?? "", ...customer.map((q) => q.text)]) : "";
  return h && text ? [{ id: h.id, who: "↪ Admin", text, by: "Admin" }] : [];
}

function AssignIncharge({ d, onClose, onDone }: { d: StaffDetail; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const byIncharge = d.role === "incharge";
  // The Incharge forwards the customer's words and Admin's own note, each on its own line (owner 2026-11-12).
  const [quotes] = useState(() => { const c = customerWords(d); return byIncharge ? [...c, ...adminWords(d, c)] : c; });
  const [kept, setKept] = useState(() => new Set(quotes.map((q) => q.id)));
  const [note, setNote] = useState("");
  // "incharge" or a designer's id.
  // The designer who made the test print comes first (owner 2026-11-11): for the next TP Rev and for the full order.
  const lastDesigner = d.r.type === "order" ? d.designers.find((x) => x.id === d.r.designerId)?.id : undefined;
  // Admin, an order coming back (e.g. its test print approved, owner 2026-11-13): whoever Admin gave it to last time,
  // the Filing Incharge or a Filing Designer straight; the others stay in the list to change it.
  const adminLast = !byIncharge && d.r.type === "order"
    ? d.r.history.findLast((h) => h.fromLabel === "Admin" && /^Filing (Incharge|Designer)/.test(h.toLabel)) : undefined;
  const adminDefault = adminLast && /^Filing Designer/.test(adminLast.toLabel) && lastDesigner ? lastDesigner : "incharge";
  const [to, setTo] = useState(byIncharge ? lastDesigner ?? d.designers[0]?.id ?? "" : adminDefault);
  const order = d.r.type === "order";
  const designers = d.r.articleWise || order || byIncharge ? d.designers : [];
  const dept = order ? "Filing" : "Mockup";
  const toName = to === "incharge" ? `${dept} Incharge` : designers.find((x) => x.id === to)?.name.replace(/ \(me\)$/, "") ?? "the designer";
  // A new design's first order (owner 2026-11-06): one size printed first for the customer's OK, or all sizes now.
  // A sample is never test printed (spec 020): the sample itself is the test.
  const askPrint = !byIncharge && order && d.r.kind !== "addon" && !d.r.started && !d.r.sample;
  const [test, setTest] = useState(true);
  // Admin's first Assign of an order (owner 2026-11-11): the deadline date, which Printing and the rest see.
  // Also when the approved test print comes back to Admin to send on for all sizes (owner 2026-11-16).
  // A sample has no deadline (owner 2026-12-12): it goes as soon as possible.
  const askDate = !byIncharge && order && !d.r.sample && (!d.r.started || (d.r.at === "admin" && d.r.testPrint === "approved"));
  // Today on this PC, worked out once when the pop-up opens.
  const [today] = useState(() => { const t = new Date(); return new Date(t.getTime() - t.getTimezoneOffset() * 60_000).toISOString().slice(0, 10); });
  // Picked already (owner 2026-11-16): today + 7 days for a Normal order, + 3 days for Rush; Admin can change it.
  const [deadline, setDeadline] = useState(() => {
    if (d.r.neededBy) return d.r.neededBy;
    const t = new Date();
    t.setDate(t.getDate() + (d.r.rush ? 3 : 7));
    return new Date(t.getTime() - t.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // A test print goes now, without a deadline (owner 2026-11-16); Admin sets it with "Set deadline" for the full order.
  const needDate = askDate && !(askPrint && test);

  async function send() {
    if (needDate && !deadline) return setError("Choose the deadline date.");
    setBusy(true); setError("");
    // Nothing kept and no note: only the hand-over, no message.
    const text = [...quotes.filter((q) => kept.has(q.id)).map((q) => `${q.by}: ${q.text}`), note.trim()].filter(Boolean).join("\n\n");
    // A designer: every article still with Admin goes straight to them.
    const itemIds = d.r.items.filter((i) => i.stage === "admin").map((i) => i.id);
    const res = await (byIncharge
      ? staffAction({ code: d.r.code, action: "assign", note: text, designerId: to })
      : order
      ? staffAction({ code: d.r.code, action: "forward", note: text, designerId: to === "incharge" ? null : to, testPrint: askPrint ? test : false, deadline: needDate ? deadline : null })
      : to === "incharge"
      ? staffAction({ code: d.r.code, action: "forward", note: text })
      : assignArticles({ code: d.r.code, itemIds, designerId: to, note: text })).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.r.code} sent to ${toName}`);
    onClose();
    onDone();
  }

  const toggle = (id: string, on: boolean) => setKept((s) => { const n = new Set(s); if (on) n.add(id); else n.delete(id); return n; });

  return (
    <SidePanel label="Assign" title={<>Assign · {d.r.code}</>} onClose={onClose}
      actions={<>
          <Button small className="!py-2 min-w-20 justify-center" onClick={onClose}>Cancel</Button>
          <Button small className="!py-2 min-w-20 justify-center" variant="primary" spinner={false} busy={busy} disabled={!to} onClick={() => void send()}><SendIcon /> Assign to {toName}</Button>
      </>}>
      {/* Bigger text, like Printing's form (owner 2026-11-13). */}
      <div className="flex flex-col gap-5 text-[16px] [&_.text-sm]:text-[15.5px] [&_.text-xs]:text-[14px]">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted">To</span>
          <Select aria-label="Assign to" value={to} onChange={(e) => setTo(e.target.value)}>
            <DesignerOptions list={designers} madeBy={order ? d.r.designerId : null}
              incharge={byIncharge ? undefined : { dept: order ? "filing" : "mockup", name: order ? d.incharges?.filing : d.incharges?.mockup }} />
          </Select>
        </div>
        {askPrint && (
          <div role="radiogroup" aria-label="Print" className="flex flex-col gap-1">
            <span className="text-xs font-semibold text-muted">Print</span>
            {([[true, "Test print first", "One size printed and shown to the customer; all sizes after their OK."],
              [false, "Full order", "All sizes now, no test print."]] as const).map(([v, label, hint]) => (
              <label key={label} className={`flex cursor-pointer items-start gap-2 border px-3 py-2 text-sm ${test === v ? "border-brand bg-accent-soft" : "border-line"}`}>
                <input type="radio" name="print" className="mt-0.5 accent-[var(--brand)]" checked={test === v} onChange={() => setTest(v)} />
                <span className="flex flex-col"><b className="font-semibold">{label}</b><span className="text-xs text-muted">{hint}</span></span>
              </label>
            ))}
          </div>
        )}
        {/* Deadline last (owner 2026-11-16), only for the full order: a test print is wanted now, its deadline comes later. */}
        {needDate && (
          <Field label={d.r.rush ? "Deadline · Rush order" : "Deadline"}>
            <Input type="date" min={today} value={deadline} onChange={(e) => setDeadline(e.target.value)} aria-invalid={!!error && !deadline} />
          </Field>
        )}
        {/* The customer's words go along like a forwarded chat message; ✕ leaves one out. */}
        {quotes.map((q) => kept.has(q.id)
          ? (
            <div key={q.id} className="flex flex-col gap-1">
              <span className="text-xs font-semibold text-muted">↪ Forwarding</span>
              <QuoteBox q={q} onClose={() => toggle(q.id, false)} full />
            </div>
          )
          : (
            <button key={q.id} type="button" onClick={() => toggle(q.id, true)} className="w-fit cursor-pointer text-xs font-semibold text-accent hover:underline">
              {q.by === "Admin" ? "↪ Forward Admin's instructions" : q.id === "notes" ? "↪ Forward the customer's overall notes" : "↪ Forward the customer's message"}
            </button>
          ))}
        <Field label="Note (optional)">
          <Textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder={to === "incharge" ? "Anything for the Incharge?" : "What should the designer do?"} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
          </div>
    </SidePanel>
  );
}
