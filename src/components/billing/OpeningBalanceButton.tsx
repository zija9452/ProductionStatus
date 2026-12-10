"use client";

import { useState } from "react";
import { addOpeningBalance } from "@/app/(staff)/app/billing/actions";
import { readAmount } from "@/components/billing/BillingView";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { ErrorBox, Field, Input, Note, Select } from "@/components/ui/Field";
import { useToast } from "@/components/ui/Toast";
import { CURRENCIES, type Currency } from "@/lib/domain/prices";

/**
 * Opening balance (owner 2026-12-09): what the customer owed before this system, entered once, as of a date. It is
 * saved as an invoice with one "Opening balance" line, paid like any other.
 */
export function OpeningBalanceButton({ customerId, currency, today }: { customerId: string; currency: Currency; today: string }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [cur, setCur] = useState<Currency>(currency);
  const [asOf, setAsOf] = useState(today);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    const a = readAmount(amount, cur);
    if (!a.ok) return setError(a.error);
    setBusy(true); setError(null);
    const r = await addOpeningBalance({ customerId, amount: a.cents, currency: cur, asOf });
    setBusy(false);
    if (!r.ok) return setError(r.error);
    toast(`Opening balance saved as ${r.data!.code}`);
    setOpen(false);
  };
  return (
    <>
      <Button onClick={() => setOpen(true)}>Opening balance</Button>
      {open && (
        <Dialog title="Opening balance" onClose={() => setOpen(false)}>
          <Note>What this customer owed before you started billing here. It can be added once.</Note>
          <Field label="Currency"><Select value={cur} onChange={(e) => setCur(e.target.value as Currency)}>{CURRENCIES.map((c) => <option key={c} value={c}>{c === "USD" ? "US Dollars ($)" : "Rupees (Rs)"}</option>)}</Select></Field>
          <Field label={`Amount owed (${cur === "USD" ? "$" : "Rs"})`}><Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} /></Field>
          <Field label="As of"><Input type="date" value={asOf} onChange={(e) => setAsOf(e.target.value)} /></Field>
          {error && <ErrorBox>{error}</ErrorBox>}
          <div className="flex justify-end gap-2">
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" busy={busy} disabled={!amount.trim()} onClick={save}>Save</Button>
          </div>
        </Dialog>
      )}
    </>
  );
}
