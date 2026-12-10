"use client";

import { useState } from "react";
import { saveRushCharge } from "@/app/(staff)/app/administration/actions";
import { DeleteButton, FormButtons } from "./CatalogForms";
import { ErrorBox, Field, Input } from "@/components/ui/Field";
import {
  CURRENCIES, currencySign, percentInput, priceInput, readPercent, readPrice, rushLabel,
  type Currency, type Rush, type RushKind,
} from "@/lib/domain/prices";
import type { Column } from "@/components/ui/DataTable";
import { Chips } from "@/components/work/PrintRunForm";
import { AdminList, useRun } from "./AdminList";


/** The side panel's form: Flat (an amount in $ or Rs) or Percent (typed in), per piece. */
function RushForm({ customerId, rush, close }: { customerId: string; rush: Rush | null; close: () => void }) {
  const { run, error, pending } = useRun();
  // Nothing chosen on a new one (owner 2026-12-09): Flat or Percent, and for Flat the currency, are picked by the user.
  const [kind, setKind] = useState<RushKind | null>(rush?.kind ?? null);
  const [currency, setCurrency] = useState<Currency | null>(rush?.kind === "flat" ? rush.currency : null);
  const [flat, setFlat] = useState(rush?.kind === "flat" ? priceInput(rush.value, rush.currency) : "");
  const [percent, setPercent] = useState(rush?.kind === "percent" ? percentInput(rush.value) : "");

  return (
    <form className="flex flex-col gap-4" onSubmit={(e) => {
      e.preventDefault();
      run(async () => {
        if (!kind) return { ok: false as const, error: "Choose Flat / Fixed or Percent." };
        if (kind === "flat" && !currency) return { ok: false as const, error: "Choose $ Dollar or Rs Rupee." };
        const r = kind === "flat" ? readPrice(flat, currency!) : readPercent(percent);
        if (!r.ok) return r;
        const value = "cents" in r ? r.cents : r.value;
        if (value <= 0) return { ok: false as const, error: "The amount is above 0." };
        return saveRushCharge({ customerId, kind, value, currency: currency ?? "USD" });
      }, "Rush charge saved", rush ? undefined : close);
    }}>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Chips label="Rush charge type" value={kind} onChange={setKind}
        options={[{ key: "flat" as const, label: "Flat / Fixed" }, { key: "percent" as const, label: "Percent" }]} />
      {kind === null ? null : kind === "flat" ? (
        <>
          <Chips label="Currency" value={currency} onChange={setCurrency}
            options={CURRENCIES.map((x) => ({ key: x, label: x === "USD" ? "$ Dollar" : "Rs Rupee" }))} />
          {currency && (
            <Field label={`Per piece (${currencySign(currency)})`}>
              <Input type="number" inputMode="decimal" min={0} step={currency === "PKR" ? 1 : 0.01} value={flat} onChange={(e) => setFlat(e.target.value)}
                required placeholder={currency === "PKR" ? "e.g. 100" : "e.g. 1.50"} />
            </Field>
          )}
        </>
      ) : (
        <>
          <Field label="Percent of the item's price (%)">
            <Input type="number" inputMode="decimal" min={0} max={100} step={0.01} value={percent} onChange={(e) => setPercent(e.target.value)}
              required placeholder="e.g. 15" />
          </Field>
        </>
      )}
      <FormButtons pending={pending} />
      {rush && (
        <DeleteButton what="the rush charge" pending={pending} onDeleted={close}
          action={() => saveRushCharge({ customerId, kind: null, value: null, currency: currency ?? "USD" })} />
      )}
    </form>
  );
}

type RushRow = { id: string; rush: Rush };
const COLUMNS: Column<RushRow>[] = [
  { key: "type", header: "Type", cell: (r) => (r.rush.kind === "flat" ? "Flat / Fixed" : "Percent") },
  { key: "charge", header: "Rush charge", cell: (r) => rushLabel(r.rush) },
];

/**
 * A customer's rush charge, per piece (owner 2026-12-09), as the other tabs: a list (one row at most) and "+ Rush
 * Charge" opening the side panel; click the row to change or remove it. The customer sees it under their price list.
 */
export function RushAdmin({ customerId, rush }: { customerId: string; rush: Rush | null }) {
  const rows: RushRow[] = rush ? [{ id: customerId, rush }] : [];
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => (r ? "Rush charge" : "New rush charge")}
      searchText={(r) => rushLabel(r.rush)}
      // One per customer: the button only while there is none.
      newLabel={rush ? undefined : "Rush Charge"}
      empty="No rush charge for this customer."
      panel={(r, close) => <RushForm key={r ? "edit" : "new"} customerId={customerId} rush={r?.rush ?? null} close={close} />}
    />
  );
}
