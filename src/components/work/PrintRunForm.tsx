"use client";

import { useEffect, useRef, useState } from "react";
import { completeOrderStage } from "@/app/(staff)/app/work-actions";
import type { RunRef } from "@/lib/domain/last-run";
import type { FlowResult } from "@/lib/requests/workflow";
import { ErrorBox, Input, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { printWarnings } from "@/lib/domain/last-run";
import { brandSizes, printRunErrors, sizeGsm, SIZE_UNITS, type PrintField, type PrintLists, type PrintRunInput, type SizeUnit } from "@/lib/domain/printing";
import { NET_ERROR } from "@/lib/domain/request";

/** The unit this browser used last (owner 2026-11-12: not chosen every time); Meter the first time. */
const UNIT_KEY = "print-size-unit";
const lastUnit = (): SizeUnit => { try { return localStorage.getItem(UNIT_KEY) === "sqft" ? "sqft" : "m"; } catch { return "m"; } };
const keepUnit = (u: SizeUnit) => { try { localStorage.setItem(UNIT_KEY, u); } catch { /* private window */ } };

const Label = ({ children, optional = false }: { children: React.ReactNode; optional?: boolean }) => (
  <span className="text-xs font-medium text-muted">{children}{optional && <span className="ml-1 font-normal italic">(Optional)</span>}</span>
);
const Err = ({ text }: { text?: string }) => (text ? <span data-field-error className="text-xs font-semibold text-bad">{text}</span> : null);

/**
 * Under a choice that differs from last time (owner 2026-11-17): "⚠ Test print used: SEEING". Only a warning; the
 * form still sends.
 */
export const Warn = ({ label, value, className = "-mt-4" }: { label?: string; value?: string; className?: string }) => (value && label
  ? <span role="note" className={`${className} flex items-start gap-1.5 text-xs font-semibold text-warn`}><span aria-hidden>⚠</span><span>{label} used: <b>{value}</b></span></span>
  : null);

/**
 * One choice from a short list, one click (owner 2026-11-12: every choice looks the same): square boxes, up to 4 in a
 * row and filling the width, the chosen one marked ✓.
 */
export function Chips<T extends string | number>({ label, options, value, onChange, error, last, bare = false }: {
  label: string; options: { key: T; label: string }[]; value: T | null; onChange: (v: T) => void; error?: string;
  /** Last time's choice (owner 2026-12-10): a small "Last time" tag on it. */
  last?: T | null;
  /** No label of its own (the question card shows it). */
  bare?: boolean;
}) {
  if (!options.length) return null;
  return (
    <div role="radiogroup" aria-label={label} className="flex flex-col gap-1.5">
      {!bare && <Label>{label}</Label>}
      <div className="grid gap-2 max-sm:!grid-cols-2" style={{ gridTemplateColumns: `repeat(${Math.min(4, options.length)}, minmax(0, 1fr))` }}>
        {options.map((o) => {
          const on = value === o.key;
          const was = last != null && last === o.key;
          // Big, clear boxes for the floor's tablets (owner 2026-12-10): the chosen one filled, a ✓ before it.
          return (
            <button key={String(o.key)} type="button" role="radio" aria-checked={on} onClick={() => onChange(o.key)}
              className={`relative flex min-h-12 min-w-0 cursor-pointer flex-col items-center justify-center gap-0.5 border px-2.5 py-2.5 text-center text-sm transition-colors ${on
                ? "border-brand bg-brand font-bold text-brand-ink shadow-sm"
                : error ? "border-bad bg-surface" : "border-line bg-surface hover:border-brand hover:bg-accent-soft"}`}>
              <span className="max-w-full truncate">{on && "✓ "}{o.label}</span>
              {was && <span className={`text-[10.5px] font-semibold tracking-wide uppercase ${on ? "text-brand-ink/80" : "text-muted"}`}>Last time</span>}
            </button>
          );
        })}
      </div>
      <Err text={error} />
    </div>
  );
}

/** The form's id, for the Save button in the side panel's head bar. */
export const PRINT_FORM = "print-run-form";

const opts = (xs: string[]) => xs.map((x) => ({ key: x, label: x }));

/** A dropdown with its label and its red line. */
export function Drop({ label, options, value, onChange, error }: {
  label: string; options: { key: string; label: string }[]; value: string; onChange: (v: string) => void; error?: string;
}) {
  return (
    <label className="flex flex-col gap-1.5">
      <Label>{label}</Label>
      <Select aria-invalid={!!error} className={error ? "!border-bad" : ""} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose…</option>
        {options.map((o) => <option key={o.key} value={o.key}>{o.label}</option>)}
      </Select>
      <Err text={error} />
    </label>
  );
}

/**
 * Printing's "Send to Transfer" (owner 2026-11-12, like the old AppSheet form). The machine is the designer's /
 * Incharge's choice (shown, not picked); Printing picks its number, the operator, the ink and the paper with one click
 * each, and gives the print size (required since 2026-11-13). Missing ones say so under themselves; a summary line sits above the button.
 */
/** What a run form is for: an order, or a shortfall (owner 2026-11-18) with its own `submit`. */
export type RunTarget = { r: { code: string; machine?: string | null; testPrint?: string;
  /** A sample (spec 020): never test printed, so Transfer is not asked "Test print checked". */
  sample?: boolean }; runRef?: RunRef | null };

export function PrintRunForm({ d, lists, label, onDone, onBusy, submit }: { d: RunTarget; lists: PrintLists; label: string; onDone: () => void; onBusy?: (b: boolean) => void;
  /** Sends the form (a shortfall's "next"); the order's Complete when left out. */
  submit?: (run: unknown) => Promise<FlowResult> }) {
  const toast = useToast();
  const [v, setV] = useState<PrintRunInput>({ machine: d.r.machine ?? "", machineNos: [], operator: "", printSize: "", sizeUnit: lastUnit(),
    ink: "", paperBrand: "", paperSize: "", paperGsm: "" });
  const [shown, setShown] = useState<Partial<Record<PrintField, string>>>({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const units = lists.machines.find((m) => m.name === v.machine)?.units ?? 0;
  // Last time's choices (the test print, or the earlier order of an add-on): a different one is warned under it.
  const warn = printWarnings(v, d.runRef?.print ?? null);
  const refLabel = d.runRef?.label;
  // A brand chosen shows its sizes, a size its GSM: scrolled into view so it is seen (owner 2026-11-17).
  const sizeBox = useRef<HTMLDivElement>(null);
  const gsmBox = useRef<HTMLDivElement>(null);
  const show = (el: HTMLDivElement | null) => el?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  useEffect(() => { if (v.paperBrand) show(sizeBox.current); }, [v.paperBrand]);
  useEffect(() => { if (v.paperSize) show(gsmBox.current); }, [v.paperSize]);
  const set = (p: Partial<PrintRunInput>) => {
    setV((x) => ({ ...x, ...p }));
    // A field fixed loses its red line.
    setShown((e) => { const n = { ...e }; for (const k of Object.keys(p) as PrintField[]) delete n[k]; if ("sizeUnit" in p) delete n.printSize; return n; });
  };

  async function send() {
    if (busy) return;
    const errs = printRunErrors(v, lists);
    setShown(errs);
    if (Object.keys(errs).length) return;
    setBusy(true); onBusy?.(true); setError("");
    const run = { ...v, printSize: v.printSize.trim(), sizeUnit: v.printSize.trim() ? v.sizeUnit : null };
    const res = await (submit ? submit(run) : completeOrderStage(d.r.code, "", run))
      .catch(() => ({ ok: false as const, error: NET_ERROR }));
    setBusy(false); onBusy?.(false);
    if (!res.ok) return setError(res.error);
    if (v.sizeUnit) keepUnit(v.sizeUnit);
    toast(`${d.r.code} · ${label}${"queued" in res && res.queued ? " · will send when online" : ""}`);
    onDone();
  }

  return (
    // Saved from the head bar's Save (owner 2026-11-12: Cancel and Save at the top) through this form's id.
    <form id={PRINT_FORM} onSubmit={(e) => { e.preventDefault(); void send(); }} className="flex flex-col gap-6 text-[16px] [&_.text-xs]:text-[14px] [&_.text-sm]:text-[15.5px]">
      {/* The machine is not shown (owner 2026-11-12): the designer / Incharge chose it; only a missing one is said. */}
      {(error || shown.machine) && <ErrorBox>{error || shown.machine}</ErrorBox>}
      {/* Dropdowns (owner 2026-11-12), each on its own line; the paper stays as boxes. */}
      {units > 0 && (
        // The chosen machine's name on the label (owner 2026-11-13): "Mimaki Machine #"; the choices stay "Machine #1".
        // One or more numbers (owner 2026-11-17: a big order runs on #1 and #2), each a tick box.
        <div role="group" aria-label={`${v.machine} Machine #`} className="flex flex-col gap-1.5">
          <Label>{v.machine} Machine # <span className="font-normal italic">(one or more)</span></Label>
          {/* Up to 4 in a row while "✓ Machine #1" fits (≥ 7rem each), else fewer (live test 2026-12-05: cut at 1024 px). */}
          <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(auto-fit, minmax(min(7rem, 100%), 1fr))` }}>
            {Array.from({ length: units }, (_, i) => i + 1).map((n) => {
              const on = v.machineNos.includes(n);
              return (
                <button key={n} type="button" role="checkbox" aria-checked={on}
                  onClick={() => set({ machineNos: on ? v.machineNos.filter((x) => x !== n) : [...v.machineNos, n] })}
                  className={`min-w-0 cursor-pointer truncate border px-1.5 py-2.5 text-center text-sm ${on ? "border-brand bg-accent-soft font-semibold"
                    : shown.machineNos ? "border-bad bg-surface" : "border-line bg-surface hover:border-muted"}`}>
                  {on && "✓ "}Machine #{n}
                </button>
              );
            })}
          </div>
          <Err text={shown.machineNos} />
        </div>
      )}
      {units > 0 && <Warn label={refLabel} value={warn.machineNos} />}
      <Drop label="Operator" options={opts(lists.operators)} value={v.operator} onChange={(x) => set({ operator: x })} error={shown.operator} />
      <Drop label="Ink brand" options={opts(lists.ink)} value={v.ink} onChange={(x) => set({ ink: x })} error={shown.ink} />
      <Warn label={refLabel} value={warn.ink} />
      <div className="flex flex-col gap-1.5">
        <Label>Print size</Label>
        <div className="grid grid-cols-2 gap-2">
          <Input inputMode="decimal" aria-label="Print size" aria-invalid={!!shown.printSize} className={shown.printSize ? "!border-bad" : ""} value={v.printSize}
            placeholder="e.g. 12.5" onChange={(e) => set({ printSize: e.target.value.replace(/[^\d.]/g, "") })} />
          <div role="radiogroup" aria-label="Unit" className="grid grid-cols-2 gap-2">
            {SIZE_UNITS.map((u) => (
              <button key={u.key} type="button" role="radio" aria-checked={v.sizeUnit === u.key} onClick={() => set({ sizeUnit: u.key })}
                className={`cursor-pointer border px-2.5 text-center text-sm ${v.sizeUnit === u.key ? "border-brand bg-accent-soft font-semibold" : "border-line bg-surface hover:border-muted"}`}>
                {v.sizeUnit === u.key && "✓ "}{u.label}
              </button>
            ))}
          </div>
        </div>
        <Err text={shown.printSize} />
      </div>
      {/* Brand → its sizes → that size's GSM (owner 2026-11-17); a new brand or size clears what came after it. */}
      {!lists.paper_brand.length && <ErrorBox>No paper in Admin&apos;s list yet. Ask Admin to add the brands&apos; sizes and GSM.</ErrorBox>}
      <Chips label="Paper brand" options={opts(lists.paper_brand)} value={v.paperBrand || null} error={shown.paperBrand}
        onChange={(x) => set(x === v.paperBrand ? {} : { paperBrand: x, paperSize: "", paperGsm: "" })} />
      <Warn label={refLabel} value={warn.paperBrand} />
      {v.paperBrand && <div ref={sizeBox} className="scroll-mb-6"><Chips label="Paper size" options={opts(brandSizes(lists, v.paperBrand).map((s) => s.size))} value={v.paperSize || null} error={shown.paperSize}
        onChange={(x) => set(x === v.paperSize ? {} : { paperSize: x, paperGsm: "" })} /></div>}
      {v.paperBrand && <Warn label={refLabel} value={warn.paperSize} />}
      {v.paperSize && <div ref={gsmBox} className="scroll-mb-6"><Chips label="Paper GSM" options={opts(sizeGsm(lists, v.paperBrand, v.paperSize))} value={v.paperGsm || null} error={shown.paperGsm}
        onChange={(x) => set({ paperGsm: x })} /></div>}
      {v.paperSize && <Warn label={refLabel} value={warn.paperGsm} />}
    </form>
  );
}
