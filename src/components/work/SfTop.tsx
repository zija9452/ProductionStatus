"use client";

import { useState, useTransition } from "react";
import { FiUpload } from "react-icons/fi";
import { Dialog } from "@/components/ui/Dialog";
import { moveShortfallAction, type ShortfallDetail } from "@/app/(staff)/app/shortfall-actions";
import { shortfallNextOrQueue } from "@/lib/offline/actions";
import type { DraftFile } from "@/lib/domain/request";
import { ShareUpload } from "./ShareUpload";
import { PRINT_FORM, PrintRunForm, Warn } from "./PrintRunForm";
import { TRANSFER_FORM, TransferRunForm } from "./TransferRunForm";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Select, Textarea } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { ShortfallForm } from "@/components/work/ShortfallForm";
import type { Stage } from "@/lib/domain/roles";
import type { SfAction } from "@/lib/domain/shortfall";
import { DesignerOptions } from "./AssignDialog";
import { MachinePick } from "./ProduceTop";
import { NET_ERROR } from "@/lib/domain/request";
import { SendIcon } from "./QuickForward";
import { SendToSelect, sendToName } from "./SendToSelect";
import { CheckButtons } from "./CheckStep";
import { SendBackPanel } from "./SendBackPanel";
import { SidePanel } from "./StageTop";

const short = (l: string) => { const x = l.replace(/^Complete · /, ""); return x.charAt(0).toUpperCase() + x.slice(1); };

/**
 * A shortfall's moves next to its panel title (owner 2026-11-06: no "Your action" box, like an order): one click for
 * Send to … / File fixed / Approve; a small pop-up for Assign, Back and Cancel (a note); ⚠ Shortfall opens its panel.
 */
export function SfTop({ d, onDone }: { d: ShortfallDetail; onDone: () => void }) {
  const { sf, actions } = d;
  const toast = useToast();
  const [open, setOpen] = useState<"assign" | "back" | "cancel" | "report" | "fix" | "run" | "approve" | null>(null);
  const [saving, setSaving] = useState(false);
  const [pending, start] = useTransition();
  const has = (a: SfAction) => actions.includes(a);
  if (!actions.length && !d.canReport) return null;
  const now = (action: SfAction, ok: string) => start(async () => {
    // Spec 019: "next" at a stage also works with no internet (pending list); other moves stay online.
    const res = action === "next" ? await shortfallNextOrQueue(sf) : await moveShortfallAction({ code: sf.code, action, note: "", designerId: null });
    if (!res.ok) { toast(res.error); return; }
    toast("queued" in res && res.queued ? `${ok} · will send when online` : ok);
    onDone();
  });
  return (
    <>
      {/* Printing and Transfer fill in their form first (owner 2026-11-18), as for an order; others one click. The
          same buttons as the order's (StageTop): the same height, "Send To Transfer..." for a panel. */}
      {has("next") && d.nextLabel && (d.printLists || d.transferLists
        ? <Button variant="primary" small className="!py-2" onClick={() => setOpen("run")}><SendIcon /> {short(d.nextLabel).replace(/\b\w/g, (c) => c.toUpperCase())}...</Button>
        : <Button variant="primary" small className="!py-2" busy={pending} onClick={() => now("next", `${sf.code} · ${short(d.nextLabel!)}`)}><SendIcon /> {short(d.nextLabel)}</Button>)}
      {open === "run" && d.nextLabel && (
        <SidePanel label={short(d.nextLabel)} title={`${short(d.nextLabel)} · ${sf.code}`} onClose={() => !saving && setOpen(null)} actions={<>
          <Button small className="!py-2 w-20 justify-center" busy={saving} onClick={() => setOpen(null)}>Cancel</Button>
          <Button variant="primary" small className="!py-2 w-20 justify-center" type="submit" form={d.printLists ? PRINT_FORM : TRANSFER_FORM} busy={saving}>Save</Button>
        </>}>
          {(() => {
            const target = { r: { code: sf.code, machine: sf.machine, testPrint: "none", sample: sf.sample }, runRef: d.runRef };
            const submit = (run: unknown) => shortfallNextOrQueue(sf, run);
            const done = () => { setOpen(null); onDone(); };
            return d.printLists
              ? <PrintRunForm d={target} lists={d.printLists} label={short(d.nextLabel!)} onBusy={setSaving} onDone={done} submit={submit} />
              : <TransferRunForm d={target} lists={d.transferLists!} label={short(d.nextLabel!)} onBusy={setSaving} onDone={done} submit={submit} />;
          })()}
        </SidePanel>
      )}
      {/* The same button as an order's (owner 2026-11-18): "Upload & submit" with the upload icon. */}
      {has("fix") && <Button variant="primary" small className="!py-2" onClick={() => setOpen("fix")}><FiUpload aria-hidden className="size-4" /> Upload &amp; submit</Button>}
      {/* The order's Incharge step (owner 2026-11-18: the same screen): "Send To Production" opens a side bar with
          the machine (required) and "↩ Back to Designer" inside it. */}
      {has("approve") && <Button variant="primary" small className="!py-2 !text-sm" onClick={() => setOpen("approve")}><SendIcon /> Send To Production</Button>}
      {open === "approve" && <ProducePanel d={d} onClose={() => setOpen(null)} onDone={onDone} />}
      {/* The Checker (or a designer picked to check), owner 2026-11-21: right → Incharge, a mistake → designer. */}
      {has("checked") && (
        <CheckButtons code={sf.code} designer={sf.designer} onDone={onDone}
          onSend={(go, note) => moveShortfallAction({ code: sf.code, action: go, note, designerId: null })} />
      )}
      {/* "Assign To..." in a side bar, as the order's (owner 2026-11-18). */}
      {has("assign") && <Button variant="primary" small className="!py-2" onClick={() => setOpen("assign")}><SendIcon /> Assign To...</Button>}
      {open === "assign" && <AssignPanel d={d} onClose={() => setOpen(null)} onDone={onDone} />}
      {d.canReport && <Button small className="!py-2" onClick={() => setOpen("report")}>⚠ Shortfall</Button>}
      {has("cancel") && <Button small onClick={() => setOpen("cancel")}>Cancel shortfall</Button>}
      {open === "report" && (
        <SidePanel label="Report shortfall" title={`Report shortfall · ${d.sf.code}`} onClose={() => setOpen(null)}>
          <ShortfallForm inPanel code={sf.orderCode} current={sf.at as Stage} parentCode={sf.code} onClose={() => { setOpen(null); onDone(); }} />
        </SidePanel>
      )}
      {open === "cancel" && <NoteDialog d={d} action="cancel" onClose={() => setOpen(null)} onDone={onDone} />}
      {open === "fix" && <FixPanel d={d} onClose={() => setOpen(null)} onDone={onDone} />}
    </>
  );
}

/**
 * "File fixed" (owner 2026-11-18): the same upload box as an order's print files. The designer saves the fixed files
 * (a folder or some files) to the office server, in the order's folder under shortfalls\<code>; they go to the
 * Incharge, then Printing downloads them to redo.
 */
function FixPanel({ d, onClose, onDone }: { d: ShortfallDetail; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [files, setFiles] = useState<DraftFile[]>(d.fixFiles);
  // The order's machine to start with (owner 2026-11-18: the same field as on the order).
  const [machine, setMachine] = useState(d.sf.machine && d.machines.includes(d.sf.machine) ? d.sf.machine : "");
  // Send to (owner 2026-11-21: as on an order's submit): the Checker first, then the Incharge or a designer to check.
  const [checkTo, setCheckTo] = useState("checker");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  if (!d.share) return null;
  const toName = sendToName(d.checkTeam, checkTo);
  const send = () => start(async () => {
    setError("");
    const res = await moveShortfallAction({
      code: d.sf.code, action: "fix", note: "", designerId: null, machine: machine || null, files: files.map((f) => ({ ...f, provider: "share" as const })),
      checkTo: checkTo === "checker" || checkTo === "incharge" ? checkTo : { id: checkTo },
    });
    if (!res.ok) return setError(res.error);
    toast(`${d.sf.code} sent to ${toName}`);
    onClose();
    onDone();
  });
  return (
    // Cancel and Send in the head bar (owner 2026-11-18), as on an order's Upload & submit.
    <SidePanel label="File fixed" title={`Upload & submit · ${d.sf.code}`} onClose={pending ? () => {} : onClose} actions={<>
      <Button small className="!py-2 w-20 justify-center" disabled={pending} onClick={onClose}>Cancel</Button>
      <Button variant="primary" small className="!py-2" spinner busy={pending} disabled={!files.length} onClick={send}><SendIcon /> Send to {toName}</Button>
    </>}>
      <div className="flex flex-col gap-5">
        <ShareUpload req={d.share.req} folder={d.share.folder} title="Fixed files" files={files} onChange={setFiles} disabled={pending} />
        {/* Machine and Send to, as on an order's submit (owner 2026-11-18). */}
        <div className="grid w-fit grid-cols-[auto_auto] items-center gap-x-4 gap-y-3.5 text-xs font-semibold text-muted">
          <label htmlFor="sf-machine">Machine <span className="font-normal italic">(Optional)</span></label>
          <Select id="sf-machine" value={machine} disabled={pending} onChange={(e) => setMachine(e.target.value)} className="w-auto!">
            <option value="">Not chosen</option>
            {d.machines.map((m) => <option key={m}>{m}</option>)}
          </Select>
          {/* Another machine than the order printed on (owner 2026-11-18): said under it, never blocks. */}
          {d.orderMachineUsed && machine !== d.orderMachineUsed && <><span /><Warn className="-mt-2" label="Order" value={d.orderMachineUsed} /></>}
          <label htmlFor="sf-send-to">Send to</label>
          {/* The same list as an order's submit (owner 2026-11-21): one shared component. */}
          <SendToSelect id="sf-send-to" team={d.checkTeam} value={checkTo} disabled={pending} onChange={setCheckTo} inchargeName={d.inchargeName} className="w-auto!" />
        </div>
        {error && <ErrorBox>{error}</ErrorBox>}
      </div>
    </SidePanel>
  );
}

/**
 * The Incharge's hand-over to Printing (owner 2026-11-18: the same screen as the order's "Send To Production",
 * ProduceTop): the machine required, warned when it is not the order's; "↩ Back to Designer" inside with why.
 */
function ProducePanel({ d, onClose, onDone }: { d: ShortfallDetail; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [machine, setMachine] = useState(d.sf.machine && d.machines.includes(d.sf.machine) ? d.sf.machine : "");
  const [noMachine, setNoMachine] = useState(false);
  const [backing, setBacking] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  // The order's own route (owner 2026-11-18: taken from the order, not chosen); Cutting needs no machine.
  const stage = d.route;
  const back = "↩ Back to Designer";
  async function send(action: "approve" | "back") {
    if (action === "back" && !note.trim()) return setError("Write why you are sending it back.");
    if (action === "approve" && stage === "printing" && !machine) return setNoMachine(true);
    setBusy(true); setError("");
    const res = await moveShortfallAction({ code: d.sf.code, action, note: action === "back" ? note : "", designerId: null,
      ...(action === "approve" ? (stage === "printing" ? { machine } : {}) : {}) }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(action === "back" ? `${d.sf.code} sent back` : `${d.sf.code} sent to ${stage === "cutting" ? "Cutting" : "Printing"}`);
    onClose();
    onDone();
  }
  // The same panel as the order's "Send to production" (owner 2026-11-21: one component).
  return (
    <SendBackPanel heading="Send to production" code={d.sf.code} backLabel={back} canBack={d.actions.includes("back")}
      sendLabel={<><SendIcon /> Send to {stage === "cutting" ? "Cutting" : "Printing"}</>}
      backing={backing} setBacking={setBacking} note={note} setNote={setNote} error={error} setError={setError} busy={busy}
      onClose={onClose} onSend={() => void send("approve")} onBack={() => void send("back")}>
      {/* Where it goes, from the order (owner 2026-11-18): not chosen here. */}
      <p className="m-0 text-sm text-muted">Goes to <b className="text-ink">{stage === "cutting" ? "Cutting" : "Printing"}</b>, as the order did.</p>
      {stage === "printing" && (
        <div className="flex flex-col gap-1">
          <MachinePick d={{ r: { machine: d.sf.machine }, machines: d.machines }} value={machine} missing={noMachine}
            onChange={(m) => { setMachine(m); setNoMachine(false); }} />
          {d.orderMachineUsed && machine && machine !== d.orderMachineUsed && <Warn label="Order" value={d.orderMachineUsed} />}
        </div>
      )}
    </SendBackPanel>
  );
}

/** The Incharge's Assign (owner 2026-11-18): a side bar like the order's "Assign To..." (QuickForward). */
function AssignPanel({ d, onClose, onDone }: { d: ShortfallDetail; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [to, setTo] = useState(d.designers[0]?.id ?? "");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const toName = d.designers.find((x) => x.id === to)?.name.replace(/ \(me\)$/, "") ?? "";
  async function send() {
    setBusy(true); setError("");
    const res = await moveShortfallAction({ code: d.sf.code, action: "assign", note, designerId: to }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.sf.code} sent to ${toName}`);
    onClose();
    onDone();
  }
  return (
    <SidePanel label="Assign" title={`Assign · ${d.sf.code}`} onClose={busy ? () => {} : onClose} actions={<>
      <Button small className="!py-2 min-w-20 justify-center" disabled={busy} onClick={onClose}>Cancel</Button>
      <Button small className="!py-2 min-w-20 justify-center" variant="primary" spinner={false} busy={busy} disabled={!to} onClick={() => void send()}><SendIcon /> Assign to {toName}</Button>
    </>}>
      <div className="flex flex-col gap-5 text-[16px] [&_.text-sm]:text-[15.5px] [&_.text-xs]:text-[14px]">
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-muted">To</span>
          <Select aria-label="Assign to" value={to} onChange={(e) => setTo(e.target.value)}>
            <DesignerOptions list={d.designers} />
          </Select>
        </div>
        <Field label="Note (optional)">
          <Textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="What should the designer do?" />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
      </div>
    </SidePanel>
  );
}

/** Admin's Cancel shortfall (no order step like it): a small pop-up with why. */
function NoteDialog({ d, onClose, onDone }: { d: ShortfallDetail; action: "cancel"; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const title = "Cancel shortfall";
  return (
    <Dialog label={title} title={<>{title} · {d.sf.code}</>} onClose={onClose}>
        <Field label="Why cancel this shortfall?">
          <Textarea rows={3} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={onClose}>Close</Button>
          <Button variant="primary" spinner busy={pending} disabled={!note.trim()} onClick={() => start(async () => {
            setError("");
            const res = await moveShortfallAction({ code: d.sf.code, action: "cancel", note, designerId: null });
            if (!res.ok) return setError(res.error);
            toast(`${d.sf.code} cancelled`);
            onClose();
            onDone();
          })}>{title}</Button>
        </div>
    </Dialog>
  );
}
