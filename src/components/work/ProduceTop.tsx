"use client";

import { useState } from "react";
import { staffAction } from "@/lib/offline/actions";
import { type StaffDetail } from "@/app/(staff)/app/work-actions";
import { Button } from "@/components/ui/Button";
import { Field, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { inTestPrint, needsMachine, orderBackLabel, printVersion, type Route } from "@/lib/domain/order-flow";
import { NET_ERROR } from "@/lib/domain/request";
import { SendIcon } from "./QuickForward";
import { FiUpload } from "react-icons/fi";
import { ActionBox } from "./ActionBox";
import { SidePanel } from "./StageTop";
import { BackDesigner, madeBy } from "./AssignDialog";
import { CheckButtons } from "./CheckStep";
import { SendBackPanel } from "./SendBackPanel";

type Go = "produce" | "release";

/**
 * No "Your action" box (owner 2026-11-07, like the test print): the order's file goes to production from a button
 * next to the panel title. Filing Incharge "Send to production", Admin "Release to production". The pop-up has each article's route, a note and "↩ Back".
 */
export function ProduceTop({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const [open, setOpen] = useState<Go | null>(null);
  const has = (a: string) => d.boxActions.includes(a as never);
  return (
    <>
      {/* Orange and the same height as "Send test print" (owner 2026-11-12: one look for every hand-over). */}
      {has("produce") && <Button variant="primary" small className="!py-2 !text-sm" onClick={() => setOpen("produce")}><SendIcon /> Send To Production</Button>}
      {has("release") && <Button variant="primary" small className="!py-2" onClick={() => setOpen("release")}><SendIcon /> Release to production</Button>}
      {open && <ProduceDialog d={d} go={open} onClose={() => setOpen(null)} onDone={onDone} />}
    </>
  );
}

function ProduceDialog({ d, go, onClose, onDone }: { d: StaffDetail; go: Go; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const r = d.r;
  const [routes, setRoutes] = useState<Record<string, Route>>(d.routes);
  const [note, setNote] = useState("");
  const [backing, setBacking] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const canBack = d.actions.includes("back");
  const back = orderBackLabel({ at: r.at, pendingRev: r.pendingRev, designerId: r.designerId, rev: r.rev, kind: r.kind, canReuse: false, testPrint: r.testPrint });
  const toDesigner = /Designer/.test(back);
  const [backTo, setBackTo] = useState(() => madeBy(d));
  // The machine, needed before Printing (owner 2026-11-12): the designer's / Checker's choice, or chosen here.
  const [machine, setMachine] = useState(r.machine ?? "");
  const [noMachine, setNoMachine] = useState(false);
  const askMachine = go !== "release" && needsMachine(go, { routes });

  async function send(action: Go | "back") {
    if (action === "back" && !note.trim()) return setError("Write why you are sending it back.");
    if (action !== "back" && askMachine && !machine) return setNoMachine(true);
    setBusy(true); setError("");
    const res = await staffAction({ code: r.code, action, note, routes: action === "back" ? undefined : routes,
      machine: action !== "back" && askMachine && machine !== r.machine ? machine : undefined,
      designerId: action === "back" && toDesigner ? backTo || null : undefined })
      .catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(action === "back" ? `${r.code} sent back` : `${r.code} sent to ${stage === "cutting" ? "Cutting" : "Printing"}`);
    onClose();
    onDone();
  }

  const title = backing ? back : go === "release" ? "Release to production" : "Send to production";
  // One choice for the part, like the test print (owner 2026-11-12): Printing (default) or straight to Cutting.
  const stage = r.items.length && r.items.every((it) => routes[it.id] === "cutting") ? "cutting" : "printing";
  const setStage = (v: Route) => setRoutes(Object.fromEntries(r.items.map((it) => [it.id, v])));
  // A full order's files have no Rev (owner 2026-11-20); only a test print's do.
  const fileRev = r.pendingRev && inTestPrint(r.testPrint) ? printVersion(r.files, r.history, r.pendingRev) ?? r.pendingRev : null;
  return (
    <SendBackPanel heading={title} code={r.code} titleExtra={fileRev ? ` · Rev ${fileRev}` : null} backLabel={back} canBack={canBack}
      sendLabel={<><SendIcon /> {go === "release" ? "Release" : "Send"} to {stage === "cutting" ? "Cutting" : "Printing"}</>}
      backing={backing} setBacking={setBacking} note={note} setNote={setNote} error={error} setError={setError} busy={busy}
      onClose={onClose} onSend={() => void send(go)} onBack={() => void send("back")}
      backExtra={toDesigner ? <BackDesigner d={d} value={backTo} onChange={setBackTo} /> : null}>
        <div role="radiogroup" aria-label="Send to" className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted">Send to</span>
          {([["printing", "Printing", "Printed, then Transfer and Cutting."], ["cutting", "Cutting", "No printing: straight to Cutting."]] as const).map(([v, label, hint]) => (
            <label key={v} className={`flex cursor-pointer items-start gap-2 border px-3 py-2 text-sm ${stage === v ? "border-brand bg-accent-soft" : "border-line"}`}>
              <input type="radio" name="prod-stage" className="mt-0.5 accent-[var(--brand)]" checked={stage === v} onChange={() => setStage(v)} />
              <span className="flex flex-col"><b className="font-semibold">{label}</b><span className="text-xs text-muted">{hint}</span></span>
            </label>
          ))}
        </div>
        {askMachine && (
          <MachinePick d={d} value={machine} missing={noMachine} onChange={(m) => { setMachine(m); setNoMachine(false); }} />
        )}
    </SendBackPanel>
  );
}

/**
 * The designer's upload + Submit (and any other move left) also from a button at the top (owner 2026-11-07: "sab mein
 * upar"): it opens the side panel. The panel stays mounted while closed so picked pictures are not lost.
 */
export function SubmitTop({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const [open, setOpen] = useState(false);
  // "checked" / "back" have their own buttons (CheckTop, ProduceTop, the test print pop-ups).
  const left = d.boxActions.filter((a) => !["produce", "release", "reuse", "ask", "complete", "checked", "back"].includes(a));
  if (!left.length) return null;
  const label = left.includes("submit") ? "Upload & submit" : "Your action";
  // Spec 016: a whole-order confirmation is open, Submit waits for the answer (the server refuses it too).
  if (d.cfLocked && left.includes("submit")) {
    return <Button variant="primary" small className="!py-2" disabled title="Waiting for a confirmation on the whole order."><FiUpload aria-hidden className="size-4" /> {label}</Button>;
  }
  return (
    <>
      {/* Like the other top buttons (owner 2026-11-12): same height, an icon in front. */}
      <Button variant="primary" small className="!py-2" onClick={() => setOpen(true)}>{left.includes("submit") ? <FiUpload aria-hidden className="size-4" /> : <SendIcon />} {label}</Button>
      <SidePanel label={label} title={`${left.includes("submit") ? "Upload & submit" : "Your action"} · ${d.r.code}`} hidden={!open} onClose={() => setOpen(false)} headSlot>
        <ActionBox plain d={{ ...d, actions: left }} onDone={() => { setOpen(false); onDone(); }} onCancel={() => setOpen(false)} />
      </SidePanel>
    </>
  );
}

/**
 * The Filing Checker (owner 2026-11-07): the designer's files are right → "Send to Incharge" (a note optional), or
 * a mistake → "↩ Back to Designer" (what is wrong, required). Buttons next to the panel title, like the others.
 */
export function CheckTop({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  // Which designer it goes back to (an order's own choice); the buttons and pop-up are the shared CheckButtons.
  const [backTo, setBackTo] = useState(() => madeBy(d));
  if (!d.actions.includes("checked")) return null;
  return (
    <CheckButtons code={d.r.code} designer={d.r.designer} onDone={onDone}
      backExtra={<BackDesigner d={d} value={backTo} onChange={setBackTo} />}
      onSend={(go, note) => staffAction({ code: d.r.code, action: go, note, designerId: go === "back" ? backTo || null : undefined })} />
  );
}

/**
 * The machine box on the Incharge's hand-over to Printing (owner 2026-11-12): the order's machine chosen, every active
 * one listed; a red line when none is chosen.
 */
export function MachinePick({ d, value, missing, onChange }: {
  /** An order's detail, or a shortfall's as `{ r: { machine }, machines }` (owner 2026-11-18: the same box). */
  d: { r: { machine: string | null }; machines: string[] }; value: string; missing: boolean; onChange: (m: string) => void }) {
  const list = [...new Set([...(d.r.machine ? [d.r.machine] : []), ...d.machines])];
  return (
    <Field label="Machine">
      <Select aria-invalid={missing} className={missing ? "!border-bad" : ""} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {list.map((m) => <option key={m}>{m}</option>)}
      </Select>
      {missing && <span data-field-error className="mt-1 block text-xs font-semibold text-bad">Choose the machine.</span>}
    </Field>
  );
}
