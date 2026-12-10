"use client";

import { useEffect, useState } from "react";
import { confirmProof, customerDue, rejectProof } from "@/app/(staff)/app/billing/actions";
import { readAmount } from "@/components/billing/amount";
import { Button, buttonClass } from "@/components/ui/Button";
import { ErrorBox, Field, Input, Note } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import type { ProofRow } from "@/lib/billing/queries";
import { money, priceInput } from "@/lib/domain/prices";

const Row = ({ k, v }: { k: string; v: React.ReactNode }) => (
  <div className="flex justify-between gap-4 border-b border-line py-2 text-sm last:border-b-0"><span className="text-muted">{k}</span><span className="text-right font-medium">{v}</span></div>
);

/**
 * Admin checks a customer's payment proof (owner 2026-12-10): look at the proof, check the bank, then confirm the amount
 * that arrived (it is put on the invoices: the ones the customer named first, then the oldest), or say it was not
 * received, with a reason the customer sees.
 */
export function ProofCheck({ proof, onDone }: { proof: ProofRow; onDone: () => void }) {
  const toast = useToast();
  const [due, setDue] = useState<number | null>(null);
  const [amount, setAmount] = useState(priceInput(proof.amount, proof.currency));
  const [paidOn, setPaidOn] = useState(proof.paidOn);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let live = true;
    customerDue({ customerId: proof.customerId, currency: proof.currency }).then((v) => {
      if (!live || v == null) return;
      setDue(v);
      // More than they owe can't be put on invoices: start at what they owe.
      if (v < proof.amount) setAmount(priceInput(v, proof.currency));
    }).catch(() => {});
    return () => { live = false; };
  }, [proof.customerId, proof.currency, proof.amount]);

  const image = proof.fileMime?.startsWith("image/");
  const url = `/api/payment-proof?id=${proof.id}`;

  const confirm = async () => {
    const a = readAmount(amount, proof.currency);
    if (!a.ok) return setError(a.error);
    if (!a.cents) return setError("Write the amount that reached the bank.");
    setBusy(true); setError(null);
    const r = await confirmProof({ id: proof.id, received: a.cents, paidOn });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast(`Payment received: ${(r.data?.paid ?? []).join(", ")}`);
    onDone();
  };
  const reject = async () => {
    setBusy(true); setError(null);
    const r = await rejectProof({ id: proof.id, reason });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast("Marked not received. The customer sees why.");
    onDone();
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="overflow-hidden rounded-xl border border-line bg-sunken">
        {image
          ? <a href={url} target="_blank" rel="noreferrer">
            {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URL */}
            <img src={url} alt={`Payment slip ${proof.fileName}`} className="block max-h-[420px] w-full object-contain" /></a>
          : <div className="flex items-center justify-between gap-3 p-4 text-sm"><span className="truncate">📄 {proof.fileName}</span><a href={url} target="_blank" rel="noreferrer" className={buttonClass("default", true, "no-underline")}>Open payment slip</a></div>}
      </div>

      <div className="rounded-xl border border-line bg-surface px-4">
        <Row k="Customer" v={proof.customer} />
        <Row k="Amount sent" v={money(proof.amount, proof.currency)} />
        <Row k="Paid on" v={proof.date} />
        <Row k="Reference" v={proof.reference ?? "–"} />
        <Row k="For" v={proof.invoices.length ? proof.invoices.join(", ") : "Oldest invoices first"} />
        <Row k="Owes in all" v={due == null ? "…" : money(due, proof.currency)} />
        <Row k="Sent" v={proof.sentAt} />
      </div>

      {!rejecting ? <>
        <Note>Check your bank. Write the amount that actually arrived (bank fees can make it less).</Note>
        <div className="grid grid-cols-2 gap-3 max-sm:grid-cols-1">
          <Field label={`Amount received (${proof.currency === "USD" ? "$" : "Rs"})`}>
            <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value.replace(proof.currency === "PKR" ? /[^\d]/g : /[^\d.]/g, ""))} />
          </Field>
          <Field label="Date received"><Input type="date" value={paidOn} onChange={(e) => setPaidOn(e.target.value)} /></Field>
        </div>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={() => { setRejecting(true); setError(null); }}>Not received</Button>
          <Button variant="primary" busy={busy} onClick={confirm}>Confirm received</Button>
        </div>
      </> : <>
        <Field label="Why? (the customer sees this)">
          <Input value={reason} autoFocus maxLength={300} placeholder="e.g. Not in our bank yet, please check the reference" onChange={(e) => setReason(e.target.value)} />
        </Field>
        {error && <ErrorBox>{error}</ErrorBox>}
        <div className="flex justify-end gap-2">
          <Button onClick={() => { setRejecting(false); setError(null); }}>Back</Button>
          <Button variant="primary" busy={busy} onClick={reject}>Mark not received</Button>
        </div>
      </>}
    </div>
  );
}
