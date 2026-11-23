"use client";

import { useState } from "react";
import { changeDeadlineAction } from "@/app/(staff)/app/work-actions";
import { ErrorBox, Field, Input } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { DEADLINE_NEW_MS, deadlineChange, deadlineOpen } from "@/lib/domain/order-flow";
import { NET_ERROR } from "@/lib/domain/request";
import { SidePanel } from "./StageTop";

const dateText = (d: string) => new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const local = (t: Date) => new Date(t.getTime() - t.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
const plusDays = (n: number) => { const t = new Date(); t.setDate(t.getDate() + n); return local(t); };

/** "Changed" next to a deadline Admin changed in the last 2 days (owner 2026-11-16), so the teams notice. */
export function ChangedTag({ at }: { at: Date | string | null | undefined }) {
  // The time when the list was shown (a render must stay pure).
  const [now] = useState(() => Date.now());
  if (!at || now - new Date(at).getTime() > DEADLINE_NEW_MS) return null;
  return <span className="ml-1.5 bg-warn-soft px-1.5 py-px font-sans text-[10.5px] font-semibold text-warn">Changed</span>;
}

type Row = {
  code: string; type: string; at: string; rush: boolean; neededBy: string | null;
  history: { action: string; at: Date | string }[];
};

/**
 * An order part's deadline (owner 2026-11-16). Everyone sees the newest date ("Changed" for 2 days after a change);
 * Admin also sees the earlier dates and can change it, and Normal / Rush, any number of times until dispatched.
 */
export function DeadlineField({ r, admin, onDone }: { r: Row; admin: boolean; onDone: () => void }) {
  const changes = r.history.map((h) => ({ ...deadlineChange(h), at: h.at })).filter((x) => x.to);
  const earlier = admin ? [...new Set(changes.map((x) => x.from).filter((x): x is string => !!x && x !== r.neededBy))] : [];
  return (
    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
      {/* "Changed" only for Admin (owner 2026-11-16): the designers and production see just the date. */}
      <span>{r.neededBy ? dateText(r.neededBy) : "–"}{admin && <ChangedTag at={changes.at(-1)?.at} />}</span>
      {earlier.length > 0 && <span className="text-xs text-muted">before: {earlier.map(dateText).join(", ")}</span>}
      {admin && r.type === "order" && deadlineOpen(r.at) && <ChangeDeadline r={r} onDone={onDone} />}
    </span>
  );
}

function ChangeDeadline({ r, onDone }: { r: Row; onDone: () => void }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [date, setDate] = useState(r.neededBy ?? plusDays(r.rush ? 3 : 7));
  const [rush, setRush] = useState(r.rush);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const today = local(new Date());
  const same = date === r.neededBy && rush === r.rush;

  function show() { setDate(r.neededBy ?? plusDays(r.rush ? 3 : 7)); setRush(r.rush); setError(""); setOpen(true); }
  async function save() {
    if (!date) return setError("Choose the deadline date.");
    setBusy(true); setError("");
    const res = await changeDeadlineAction({ code: r.code, deadline: date, rush, note: "" }).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false);
    if (!res.ok) return setError(res.error);
    toast(`${r.code} · deadline ${dateText(date)}`);
    setOpen(false);
    onDone();
  }
  return (
    <>
      <button type="button" onClick={show} className="cursor-pointer text-xs font-semibold text-accent hover:underline">
        {r.neededBy ? "Change" : "Set deadline"}
      </button>
      {open && <SidePanel label="Change deadline" title={`Deadline · ${r.code}`} onClose={() => setOpen(false)}
        actions={<>
          <Button small className="!py-2 min-w-20 justify-center" onClick={() => setOpen(false)}>Cancel</Button>
          <Button variant="primary" small className="!py-2 min-w-20 justify-center" busy={busy} disabled={same || !date} onClick={() => void save()}>Save</Button>
        </>}>
        <div className="flex flex-col gap-5">
          <p className="m-0 text-sm text-muted">Now: {r.neededBy ? dateText(r.neededBy) : "no date"} · {r.rush ? "Rush" : "Normal"}. The teams see only the new date.</p>
          <Field label="Priority">
            <div role="radiogroup" aria-label="Priority" className="flex gap-2">
              {([false, true] as const).map((v) => (
                <label key={String(v)} className={`cursor-pointer border-[1.5px] px-3.5 py-2 text-sm font-semibold ${rush === v ? (v ? "border-warn bg-warn-soft" : "border-brand bg-accent-soft") : "border-line"}`}>
                  {/* Picking a priority moves the date to its usual one (Normal 7 days, Rush 3); it can still be changed. */}
                  <input type="radio" name="priority" className="sr-only" checked={rush === v} onChange={() => { setRush(v); setDate(plusDays(v ? 3 : 7)); setError(""); }} />
                  {v ? "Rush" : "Normal"}
                </label>
              ))}
            </div>
          </Field>
          <Field label="Deadline">
            <Input type="date" min={today} value={date} onChange={(e) => { setDate(e.target.value); setError(""); }} aria-invalid={!!error && !date} />
          </Field>
          {/* No note (owner 2026-11-16): just the date and priority. */}
          {error && <ErrorBox>{error}</ErrorBox>}
        </div>
      </SidePanel>}
    </>
  );
}
