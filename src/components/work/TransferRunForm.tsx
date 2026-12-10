"use client";

import { useState } from "react";
import { completeOrderStage } from "@/app/(staff)/app/work-actions";
import type { RunTarget } from "./PrintRunForm";
import type { FlowResult } from "@/lib/requests/workflow";
import { ErrorBox } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { NET_ERROR } from "@/lib/domain/request";
import { inTestPrint } from "@/lib/domain/order-flow";
import { transferRunErrors, type TransferField, type TransferLists, type TransferRunInput } from "@/lib/domain/transfer";
import { Chips, Warn } from "./PrintRunForm";
import { transferWarnings } from "@/lib/domain/last-run";

/** The form's id, for the Save button in the side panel's head bar. */
export const TRANSFER_FORM = "transfer-run-form";

const YES_NO = [{ key: "N", label: "No" }, { key: "Y", label: "Yes" }];
const yn = (b: boolean | null) => (b === null ? null : b ? "Y" : "N");
const opts = (xs: string[], unit = "") => xs.map((x) => ({ key: x, label: `${x}${unit}` }));

/**
 * One question as a card (owner 2026-12-10: a better form): its number, its name and, once answered, the choice on the
 * right; a missing one turns red. The choices and last time's warning inside.
 */
function Question({ n, label, answer, missing, children }: { n: number; label: string; answer: string | null; missing: boolean; children: React.ReactNode }) {
  return (
    <section aria-label={label} className={`flex flex-col gap-3 rounded-xl border bg-surface p-4 max-sm:p-3 ${missing ? "border-bad" : answer ? "border-ok/40" : "border-line"}`}>
      <div className="flex items-center gap-2.5">
        <span className={`grid size-7 flex-none place-items-center rounded-full text-[13px] font-bold ${answer ? "bg-ok text-white" : missing ? "bg-bad text-white" : "bg-sunken text-muted"}`}>{answer ? "✓" : n}</span>
        <b className="flex-1 text-[15.5px]">{label}</b>
        {answer && <span className="text-sm font-semibold text-ok">{answer}</span>}
      </div>
      {children}
    </section>
  );
}

/**
 * Transfer's "Send to Cutting" (owner 2026-11-12, like the old AppSheet form): Shrinked N / Y, Test print checked N / Y,
 * Temperature, Speed and Transfer machine, each one click; the last three are Admin's lists (Administration →
 * Transfer). Saved from the head bar's Save; a missing one says so under itself.
 */
export function TransferRunForm({ d, lists, label, onDone, onBusy, submit }: { d: RunTarget; lists: TransferLists; label: string; onDone: () => void; onBusy?: (b: boolean) => void;
  /** Sends the form (a shortfall's "next"); the order's Complete when left out. */
  submit?: (run: unknown) => Promise<FlowResult> }) {
  const toast = useToast();
  // The test print run itself: nothing to check it against yet (owner 2026-11-16).
  const testRun = inTestPrint(d.r.testPrint ?? "none");
  const [v, setV] = useState<TransferRunInput>({ shrinked: null, tpChecked: null, temperature: "", speed: "", machine: "" });
  const [shown, setShown] = useState<Partial<Record<TransferField, string>>>({});
  // Last time's choices (the test print, or the earlier order of an add-on): a different one is warned under it.
  const warn = transferWarnings(v, d.runRef?.transfer ?? null);
  const refLabel = d.runRef?.label;
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const set = (p: Partial<TransferRunInput>) => {
    setV((x) => ({ ...x, ...p }));
    setShown((e) => { const n = { ...e }; for (const k of Object.keys(p) as TransferField[]) delete n[k]; return n; });
  };

  async function send() {
    if (busy) return;
    const errs = transferRunErrors(v, lists, testRun);
    setShown(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); onBusy?.(true); setError("");
    const res = await (submit ? submit(v) : completeOrderStage(d.r.code, "", v)).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false); onBusy?.(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.r.code} · ${label}${"queued" in res && res.queued ? " · will send when online" : ""}`);
    onDone();
  }

  const ref = d.runRef?.transfer ?? null;
  const qs = [
    { k: "shrinked" as const, label: "Shrinked", answer: v.shrinked === null ? null : v.shrinked ? "Yes" : "No" },
    ...(!testRun ? [{ k: "tpChecked" as const, label: "Test print checked", answer: v.tpChecked === null ? null : v.tpChecked ? "Yes" : "No" }] : []),
    ...(lists.temperatures.length ? [{ k: "temperature" as const, label: "Temperature", answer: v.temperature ? `${v.temperature}°` : null }] : []),
    ...(lists.speeds.length ? [{ k: "speed" as const, label: "Speed", answer: v.speed || null }] : []),
    ...(lists.machines.length ? [{ k: "machine" as const, label: "Transfer machine", answer: v.machine || null }] : []),
  ];
  const done = qs.filter((q) => q.answer).length;
  const num = (k: TransferField) => qs.findIndex((q) => q.k === k) + 1;
  const q = (k: TransferField) => qs.find((x) => x.k === k)!;

  return (
    <form id={TRANSFER_FORM} onSubmit={(e) => { e.preventDefault(); void send(); }}
      className="flex flex-col gap-4 text-[16px] [&_.text-xs]:text-[14px] [&_.text-sm]:text-[15.5px]">
      {/* How far along (owner 2026-12-10): "3 of 5 answered" and a bar; last time's run named when there is one. */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between gap-3 text-sm">
          <b>{done === qs.length ? "All answered. Press Save." : `${done} of ${qs.length} answered`}</b>
          {refLabel && <span className="text-muted">“Last time” = {refLabel}</span>}
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-sunken" role="progressbar" aria-valuemin={0} aria-valuemax={qs.length} aria-valuenow={done}>
          <div className={`h-full rounded-full transition-[width] duration-300 ${done === qs.length ? "bg-ok" : "bg-brand"}`} style={{ width: `${(done / qs.length) * 100}%` }} />
        </div>
      </div>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Question n={num("shrinked")} label="Shrinked" answer={q("shrinked").answer} missing={!!shown.shrinked}>
        <Chips bare label="Shrinked" options={YES_NO} value={yn(v.shrinked)} onChange={(x) => set({ shrinked: x === "Y" })} error={shown.shrinked} last={ref ? yn(ref.shrinked) : null} />
        <Warn className="" label={refLabel} value={warn.shrinked} />
      </Question>
      {!testRun && (
        <Question n={num("tpChecked")} label="Test print checked" answer={q("tpChecked").answer} missing={!!shown.tpChecked}>
          <Chips bare label="Test print checked" options={YES_NO} value={yn(v.tpChecked)} onChange={(x) => set({ tpChecked: x === "Y" })} error={shown.tpChecked} />
        </Question>
      )}
      {lists.temperatures.length > 0 && (
        <Question n={num("temperature")} label="Temperature" answer={q("temperature").answer} missing={!!shown.temperature}>
          <Chips bare label="Temperature" options={opts(lists.temperatures, "°")} value={v.temperature || null} onChange={(x) => set({ temperature: x })} error={shown.temperature} last={ref?.temperature ?? null} />
          <Warn className="" label={refLabel} value={warn.temperature} />
        </Question>
      )}
      {lists.speeds.length > 0 && (
        <Question n={num("speed")} label="Speed" answer={q("speed").answer} missing={!!shown.speed}>
          <Chips bare label="Speed" options={opts(lists.speeds)} value={v.speed || null} onChange={(x) => set({ speed: x })} error={shown.speed} last={ref?.speed ?? null} />
          <Warn className="" label={refLabel} value={warn.speed} />
        </Question>
      )}
      {lists.machines.length > 0 && (
        <Question n={num("machine")} label="Transfer machine" answer={q("machine").answer} missing={!!shown.machine}>
          <Chips bare label="Transfer machine" options={opts(lists.machines)} value={v.machine || null} onChange={(x) => set({ machine: x })} error={shown.machine} last={ref?.machine ?? null} />
          <Warn className="" label={refLabel} value={warn.machine} />
        </Question>
      )}
    </form>
  );
}
