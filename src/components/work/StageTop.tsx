"use client";

import { PanelResizer } from "@/components/ui/PanelResizer";
import { completeOrQueue, stageOf } from "@/lib/offline/actions";
import { PanelSlot } from "@/components/ui/panel-slot";
import { useEffect, useState, useTransition } from "react";
import { createPortal } from "react-dom";
import { dispatchPacked, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { loadArtwork } from "@/app/(staff)/app/artwork-actions";
import { ErrorBox, Field, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { ShortfallForm } from "@/components/work/ShortfallForm";
import { NET_ERROR } from "@/lib/domain/request";
import type { Stage } from "@/lib/domain/roles";
import { SendIcon } from "./QuickForward";
import { reportsShortfalls } from "@/lib/domain/production";
import { PRINT_FORM, PrintRunForm } from "./PrintRunForm";
import { TRANSFER_FORM, TransferRunForm } from "./TransferRunForm";

/**
 * Production stage (owner 2026-11-06): no "Your action" box; next to the panel title "Send to …" (one click, no note)
 * and "⚠ Shortfall" (the shortfall form in a pop-up).
 */
export function StageTop({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const toast = useToast();
  const [shortfall, setShortfall] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [transfer, setTransfer] = useState(false);
  const [pending, start] = useTransition();
  const [saving, setSaving] = useState(false);
  if (!d.actions.includes("complete") || d.r.packedAt || !d.completeLabel) return null;
  // No "Complete ·" in front (owner 2026-11-06): "Send to Transfer", "Mark dispatched". One click, no note.
  const label = short(d.completeLabel);
  // A button that opens a side panel says so (owner 2026-11-13): "Send To Transfer...", like "Assign To...".
  const panelLabel = `${label.replace(/\b\w/g, (c) => c.toUpperCase())}...`;
  // Printing fills in what it printed on first (owner 2026-11-12): the button opens that form in a side panel.
  const lists = d.printLists;
  // Transfer too (owner 2026-11-12): its form before Cutting.
  const tLists = d.transferLists;
  return (
    <>
      {tLists && (
        <>
          <Button variant="primary" small className="!py-2" onClick={() => setTransfer(true)}><SendIcon /> {panelLabel}</Button>
          {transfer && <SidePanel label={label} title={printTitle(label, d)} onClose={() => setTransfer(false)}
            actions={<>
              <Button small className="!py-2 w-20 justify-center" busy={saving} onClick={() => setTransfer(false)}>Cancel</Button>
              <Button variant="primary" small className="!py-2 w-20 justify-center" type="submit" form={TRANSFER_FORM} busy={saving}>Save</Button>
            </>}>
            <TransferRunForm d={d} lists={tLists} label={label} onBusy={setSaving} onDone={() => { setTransfer(false); onDone(); }}
              submit={(v) => completeOrQueue(stageOf(d), "", v)} />
          </SidePanel>}
        </>
      )}
      {lists && (
        <>
          <Button variant="primary" small className="!py-2" onClick={() => setPrinting(true)}><SendIcon /> {panelLabel}</Button>
          {printing && <SidePanel label={label} title={printTitle(label, d)} onClose={() => setPrinting(false)}
            actions={<>
              <Button small className="!py-2 w-20 justify-center" busy={saving} onClick={() => setPrinting(false)}>Cancel</Button>
              <Button variant="primary" small className="!py-2 w-20 justify-center" type="submit" form={PRINT_FORM} busy={saving}>Save</Button>
            </>}>
            <PrintRunForm d={d} lists={lists} label={label} onBusy={setSaving} onDone={() => { setPrinting(false); onDone(); }}
              submit={(run) => completeOrQueue(stageOf(d), "", run)} />
          </SidePanel>}
        </>
      )}
      {/* A little taller (owner 2026-11-12), and ⚠ Shortfall beside it the same. */}
      {/* Finishing: its instructions checked Y first (owner 2026-11-16). */}
      {!lists && !tLists && d.role === "finishing" && <FinishingSend d={d} label={label} onDone={onDone} />}
      {!lists && !tLists && d.role !== "finishing" && <Button variant="primary" small className="!py-2" busy={pending} onClick={() => start(async () => {
        // Spec 019: with no internet it goes to the pending list and is sent by itself later.
        const res = await completeOrQueue(stageOf(d), "").catch(() => ({ ok: false as const, error: NET_ERROR }));
        if (!res.ok) { toast(res.error); return; }
        toast(`${d.r.code} · ${label}${"queued" in res && res.queued ? " · will send when online" : ""}`);
        onDone();
      })}><SendIcon /> {label}</Button>}
      {/* Not at Packing or Shipment (owner 2026-11-18). */}
      {reportsShortfalls(d.r.at) && <Button small className="!py-2" onClick={() => setShortfall(true)}>⚠ Shortfall</Button>}
      {shortfall && <SidePanel label="Report shortfall" title={`Report shortfall · ${d.r.code}`} onClose={() => setShortfall(false)}>
        <ShortfallForm inPanel code={d.r.code} current={d.r.at as Stage} onClose={() => { setShortfall(false); onDone(); }} />
      </SidePanel>}
    </>
  );
}

/**
 * Finishing's "Send to Packing" (owner 2026-11-16): with Finishing instructions on the artwork, a side panel lists
 * each one with Y / N; the order goes on only when every one is Y. Without any, one click as before.
 */
function FinishingSend({ d, label, onDone }: { d: StaffDetail; label: string; onDone: () => void }) {
  const toast = useToast();
  const [list, setList] = useState<string[] | null>(null);
  const [marks, setMarks] = useState<Record<string, "Y" | "N">>({});
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    loadArtwork(d.r.code).then((a) => { if (live) setList((a?.instructions ?? []).filter((x) => x.dept === "finishing").map((x) => x.text)); })
      .catch(() => { if (live) setList([]); });
    return () => { live = false; };
  }, [d.r.code]);
  const allYes = !!list && list.every((t) => marks[t] === "Y");
  async function send() {
    setBusy(true); setError("");
    const res = await completeOrQueue(stageOf(d), "", { checks: list ?? [] }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.r.code} · ${label}${"queued" in res && res.queued ? " · will send when online" : ""}`);
    setOpen(false);
    onDone();
  }
  if (list === null) return <Button variant="primary" small className="!py-2" disabled><SendIcon /> {label}</Button>;
  if (!list.length) return <Button variant="primary" small className="!py-2" busy={busy} onClick={() => void send()}><SendIcon /> {label}</Button>;
  return (
    <>
      <Button variant="primary" small className="!py-2" onClick={() => setOpen(true)}><SendIcon /> {label}...</Button>
      {open && <SidePanel label="Finishing check" title={`Finishing check · ${d.r.code}`} onClose={() => setOpen(false)}
        actions={<>
          <Button small className="!py-2 min-w-20 justify-center" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" small className="!py-2 min-w-20 justify-center" busy={busy} disabled={!allYes}
            title={allYes ? undefined : "Every instruction must be Y"} onClick={() => void send()}><SendIcon /> {label}</Button>
        </>}>
        <div className="flex flex-col gap-4">
          <p className="m-0 text-sm text-muted">Check each finishing instruction on the pieces. The order goes to Packing only when all are <b>Y</b>.</p>
          <ul className="m-0 flex list-none flex-col p-0">
            {list.map((t) => (
              <li key={t} className="flex items-center justify-between gap-3 border-b border-line py-3 text-[15px]">
                <span className={marks[t] === "N" ? "text-bad" : ""}>{t}</span>
                <span role="radiogroup" aria-label={t} className="flex flex-none gap-1.5">
                  {(["Y", "N"] as const).map((v) => (
                    <button key={v} type="button" role="radio" aria-checked={marks[t] === v} onClick={() => setMarks({ ...marks, [t]: v })}
                      className={`grid size-10 cursor-pointer place-items-center border-2 text-base font-bold ${marks[t] === v
                        // Y in the theme's orange (owner 2026-11-20), like every other picked option.
                        ? v === "Y" ? "border-brand bg-brand text-brand-ink" : "border-bad bg-bad-soft text-bad" : "border-line bg-surface text-muted hover:border-muted"}`}>{v}</button>
                  ))}
                </span>
              </li>
            ))}
          </ul>
          {list.some((t) => marks[t] === "N") && <p className="m-0 text-sm font-semibold text-bad">An instruction is N: fix it on the pieces, then mark it Y.</p>}
          {error && <ErrorBox>{error}</ErrorBox>}
        </div>
      </SidePanel>}
    </>
  );
}

/**
 * The Printing panel's title (owner 2026-11-12): what is printed, so no mix-up: "Send to Transfer · OR-1001-1 · Lions FC
 * · Jersey Home · Round neck" (order part, team name, article, style).
 */
const printTitle = (label: string, d: StaffDetail) => {
  const it = d.r.items[0];
  const article = it ? [it.categoryName, it.itemName].filter(Boolean).join(" ") : "";
  return [label, d.r.code, d.r.title, article, it?.style].filter(Boolean).join(" · ");
};

const short = (l: string) => { const x = l.replace(/^Complete · /, ""); return x.charAt(0).toUpperCase() + x.slice(1); };

/** The side panel head bar slot (SidePanel headSlot); shared with AdminList panels. */
export { PanelSlot };

export function SidePanel({ label, title, onClose, children, hidden = false, actions, headSlot = false }: {
  label: string; onClose: () => void; children: React.ReactNode; hidden?: boolean;
  /** Buttons in the head bar, before the ✕ (owner 2026-11-12: Cancel and Save at the top, like the old app). */
  actions?: React.ReactNode;
  /** An empty place in the head bar a child fills with its own buttons (PanelSlot + createPortal). */
  headSlot?: boolean;
  /** A head bar like the order's side panel (owner 2026-11-12): the title, ✕, a line under it; only the inside scrolls. */
  title?: React.ReactNode;
}) {
  const [slot, setSlot] = useState<HTMLElement | null>(null);
  // ⤢ / ⤡ like the order's side panel (owner 2026-11-12): over the whole page next to the sidebar (it stays in view),
  // or back to the side. `full` is where the page starts (px from the left), null at the side.
  const [full, setFull] = useState<number | null>(null);
  const toggleFull = () => setFull(full !== null ? null : Math.max(0, document.querySelector("main")?.getBoundingClientRect().left ?? 0));
  useEffect(() => {
    if (hidden) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, hidden]);
  return createPortal(
    // Like the order's panel it opens over (DataTable DetailPanel): the whole screen below 1001 px (tablets, phones),
    // under the 48 px top bar above that. It started at 48 px everywhere, so on a tablet the order's own header showed
    // above it (owner's screenshot 2026-12-02).
    <div role="dialog" aria-modal="true" aria-label={label} className={`fixed inset-0 min-[1001px]:top-12 z-[90] bg-black/30 ${hidden ? "hidden" : ""}`}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      {title ? (
        <div className={`panel-in absolute top-0 right-0 bottom-0 flex ${full !== null ? "" : "w-[var(--panel-w,max(360px,40vw))]"} max-w-full flex-col border-l border-line bg-surface shadow-[-4px_0_14px_rgba(0,0,0,0.06)]`}
          style={full !== null ? { left: full } : undefined}>
          {full === null && <PanelResizer />}
          <div className="flex shrink-0 items-center gap-0.5 border-b border-line py-3 pr-2.5 pl-4">
            <b className="min-w-0 flex-1 truncate text-[17px]" title={typeof title === "string" ? title : undefined}>{title}</b>
            {actions && <span className="mr-1.5 flex shrink-0 items-center gap-2">{actions}</span>}
            {headSlot && <span ref={setSlot} className="mr-1.5 flex shrink-0 items-center gap-2" />}
            <button type="button" title={full !== null ? "Collapse" : "Expand"} aria-label={full !== null ? "Collapse" : "Expand"} onClick={toggleFull}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-lg text-muted hover:bg-sunken hover:text-ink">{full !== null ? "⤡" : "⤢"}</button>
            <button type="button" title="Close" aria-label="Close" onClick={onClose}
              className="inline-flex size-8 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-lg text-muted hover:bg-sunken hover:text-ink">✕</button>
          </div>
          <div className="flex min-h-0 flex-1 flex-col overflow-auto px-7 pt-7 pb-10 text-[15px]"><PanelSlot.Provider value={slot}>{children}</PanelSlot.Provider></div>
        </div>
      ) : (
      <div className="panel-in absolute top-0 right-0 bottom-0 flex w-[min(620px,100%)] flex-col gap-3 overflow-y-auto border-l border-line bg-surface p-5 shadow-[-6px_0_18px_rgba(0,0,0,0.12)]">
        <button type="button" aria-label="Close" onClick={onClose} className="absolute top-3 right-3 cursor-pointer border-0 bg-transparent p-1 text-lg leading-none text-muted hover:text-ink">✕</button>
        {children}
      </div>
      )}
    </div>,
    document.body,
  );
}

/**
 * Admin on a packed part that waits for the order's other parts (owner 2026-11-12: the same look as the stages): a top
 * button that opens a side panel, Cancel and Send at the top, and why it goes early (required).
 */
export function PackedEarlyTop({ d, onDone }: { d: StaffDetail; onDone: () => void }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  if (d.role !== "admin" || d.r.at !== "packing" || !d.r.packedAt || !d.r.groupCode) return null;
  const group = d.r.groupCode;
  async function send() {
    if (!note.trim()) return setError("Write why these articles go early.");
    setBusy(true); setError("");
    const res = await dispatchPacked({ groupCode: group, note }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${group} · packed articles sent to Shipment`);
    setOpen(false); setNote("");
    onDone();
  }
  return (
    <>
      <Button variant="primary" small className="!py-2" onClick={() => setOpen(true)}><SendIcon /> Send to Shipment</Button>
      {open && <SidePanel label="Send to Shipment" title={`Send to Shipment · ${group}`} onClose={() => setOpen(false)}
        actions={<>
          <Button small className="!py-2 min-w-20 justify-center" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" small className="!py-2 min-w-20 justify-center" busy={busy} disabled={!note.trim()} onClick={() => void send()}><SendIcon /> Send</Button>
        </>}>
        <div className="flex flex-col gap-5">
          <p className="m-0 text-sm text-muted">The packed articles of {group} go to Shipment now. The articles not packed yet go on and follow later.</p>
          <Field label="Why do they go early?">
            <Textarea autoFocus rows={3} maxLength={2000} value={note} onChange={(e) => { setNote(e.target.value); setError(""); }} />
          </Field>
          {error && <ErrorBox>{error}</ErrorBox>}
        </div>
      </SidePanel>}
    </>
  );
}
