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

const YES_NO = [{ key: "N", label: "N" }, { key: "Y", label: "Y" }];
const yn = (b: boolean | null) => (b === null ? null : b ? "Y" : "N");
const opts = (xs: string[]) => xs.map((x) => ({ key: x, label: x }));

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
  // Nothing to check against: the test print run itself, or a sample (owner 2026-12-12: a sample has no test print).
  const noTp = testRun || !!d.r.sample;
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
    const errs = transferRunErrors(v, lists, noTp);
    setShown(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); onBusy?.(true); setError("");
    const res = await (submit ? submit(v) : completeOrderStage(d.r.code, "", v)).catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false); onBusy?.(false);
    if (!res.ok) return setError(res.error);
    toast(`${d.r.code} · ${label}${"queued" in res && res.queued ? " · will send when online" : ""}`);
    onDone();
  }

  return (
    <form id={TRANSFER_FORM} onSubmit={(e) => { e.preventDefault(); void send(); }}
      className="flex flex-col gap-6 text-[16px] [&_.text-xs]:text-[14px] [&_.text-sm]:text-[15.5px]">
      {error && <ErrorBox>{error}</ErrorBox>}
      <Chips label="Shrinked" options={YES_NO} value={yn(v.shrinked)} onChange={(x) => set({ shrinked: x === "Y" })} error={shown.shrinked} />
      <Warn label={refLabel} value={warn.shrinked} />
      {!noTp && <Chips label="Test print checked" options={YES_NO} value={yn(v.tpChecked)} onChange={(x) => set({ tpChecked: x === "Y" })} error={shown.tpChecked} />}
      <Chips label="Temperature" options={opts(lists.temperatures)} value={v.temperature || null} onChange={(x) => set({ temperature: x })} error={shown.temperature} />
      <Warn label={refLabel} value={warn.temperature} />
      <Chips label="Speed" options={opts(lists.speeds)} value={v.speed || null} onChange={(x) => set({ speed: x })} error={shown.speed} />
      <Warn label={refLabel} value={warn.speed} />
      <Chips label="Transfer machine" options={opts(lists.machines)} value={v.machine || null} onChange={(x) => set({ machine: x })} error={shown.machine} />
      <Warn label={refLabel} value={warn.machine} />
    </form>
  );
}
