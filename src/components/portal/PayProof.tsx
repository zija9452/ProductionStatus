"use client";

import { useState } from "react";
import { createProofUpload, sendPaymentProof } from "@/app/(portal)/portal/[tab]/actions";
import { readAmount } from "@/components/billing/amount";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Field, Input, Note, Select } from "@/components/ui/Field";
import { FilePicker, uploadPicked } from "@/components/ui/FilePicker";
import { useToast } from "@/components/ui/Toast";
import { SLIP_ACCEPT } from "@/lib/billing/slip";
import { money, priceInput, type Currency } from "@/lib/domain/prices";

export type Due = { currency: Currency; due: number; invoices: { code: string; due: number }[] };
const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi" }).format(new Date());

/**
 * "Send payment proof" (owner 2026-12-10: easy for the customer): they paid outside the app; here only the amount,
 * the date and a picture or PDF of the payment (no reference no.: owner 2026-12-10). For one invoice when opened from it,
 * otherwise J&S puts it on the oldest invoices first. Nothing changes until J&S checks the bank and confirms.
 */
export function PayProof({ due, invoice, onClose, onSent }: { due: Due[]; invoice?: { code: string; currency: Currency; balance: number }; onClose: () => void; onSent: () => void }) {
  const toast = useToast();
  // What they owe came with the page (owner 2026-12-10: the amount is there at once, not a moment later).
  const [currency, setCurrency] = useState<Currency>(invoice?.currency ?? due[0]?.currency ?? "USD");
  const [amount, setAmount] = useState(invoice ? priceInput(invoice.balance, invoice.currency) : due[0] ? priceInput(due[0].due, due[0].currency) : "");
  const [paidOn, setPaidOn] = useState(today);
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);


  const sign = currency === "USD" ? "$" : "Rs";
  const owes = invoice ? invoice.balance : due?.find((d) => d.currency === currency)?.due ?? 0;

  const send = async () => {
    const a = readAmount(amount, currency);
    if (!a.ok) return setError(a.error);
    if (!a.cents) return setError("Write the amount you sent.");
    if (!file) return setError("Add the payment slip: a photo or PDF.");
    setBusy(true); setError(null);
    const up = await uploadPicked(file, (t) => createProofUpload(t), setProgress);
    setProgress(null);
    if (!up.ok) { setBusy(false); return setError(up.error); }
    const r = await sendPaymentProof({ currency, amount: a.cents, paidOn, invoices: invoice ? [invoice.code] : [], file: up.data });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("Sent. We'll confirm once we receive the payment.");
    onSent();
  };

  return (
    <Dialog title={invoice ? `Send payment slip · ${invoice.code}` : "Send payment slip"} onClose={onClose}>
      <p className="m-0 text-sm text-muted">
        {invoice ? <>Balance on this invoice <b className="text-ink">{money(invoice.balance, invoice.currency)}</b></>
          : owes ? <>You owe <b className="text-ink">{money(owes, currency)}</b></> : "You have nothing to pay right now."}
      </p>
      {!invoice && due.length > 1 && (
        <Field label="Currency">
          <Select value={currency} onChange={(e) => { const c = e.target.value as Currency; setCurrency(c); const d = due.find((x) => x.currency === c); setAmount(d ? priceInput(d.due, c) : ""); }}>
            {due.map((d) => <option key={d.currency} value={d.currency}>{d.currency === "USD" ? "US dollars ($)" : "Rupees (Rs)"}</option>)}
          </Select>
        </Field>
      )}
      <Field label={`Amount you sent (${sign})`}>
        <Input inputMode="decimal" value={amount} autoFocus onChange={(e) => setAmount(e.target.value.replace(currency === "PKR" ? /[^\d]/g : /[^\d.]/g, ""))} />
      </Field>
      <Field label="Date you paid"><Input type="date" value={paidOn} max={today()} onChange={(e) => setPaidOn(e.target.value)} /></Field>
      <Field label="Payment slip (bank slip, SWIFT copy or screenshot)">
        <FilePicker accept={SLIP_ACCEPT} label="Add photo or PDF" picked={file} onPick={setFile} progress={progress} />
      </Field>
      <Note>Your balance updates once we receive the payment.</Note>
      {error && <ErrorBox>{error}</ErrorBox>}
      <div className="flex justify-end gap-2">
        <Button onClick={onClose}>Cancel</Button>
        <Button variant="primary" busy={busy} onClick={send}>{progress != null ? "Uploading…" : "Send"}</Button>
      </div>
    </Dialog>
  );
}
