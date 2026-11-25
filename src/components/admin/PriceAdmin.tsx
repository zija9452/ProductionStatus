"use client";

import { useState } from "react";
import { deletePriceRow, savePriceRow } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, Field, Input, Select } from "@/components/ui/Field";
import type { ProductRow } from "@/lib/admin/queries";
import type { schema } from "@/lib/db/client";
import { fabricLabel } from "@/lib/domain/products";
import { AdminList, useRun } from "./AdminList";
import { nextOrder } from "./CatalogForms";

type Row = { id: string; categoryId: string; category: string; fabricName: string; price1: number; price2: number; price3: number; sortOrder: number };
type Category = ProductRow;
type Fabric = typeof schema.fabric.$inferSelect;

export const rs = (n: number) => `Rs ${n.toLocaleString("en-PK")}`;

const COLUMNS: Column<Row>[] = [
  { key: "category", header: "Category", cell: (r) => r.category },
  { key: "fabric", header: "Fabric", cell: (r) => r.fabricName },
  { key: "p1", header: "1–49 pcs", cell: (r) => rs(r.price1), className: "tabular-nums" },
  { key: "p2", header: "50–199", cell: (r) => rs(r.price2), className: "tabular-nums" },
  { key: "p3", header: "200+", cell: (r) => rs(r.price3), className: "tabular-nums" },
];

function PriceForm({ customerId, row, next, categories, fabrics, close }: { customerId: string; row: Row | null; next: number; categories: Category[]; fabrics: Fabric[]; close: () => void }) {
  const { run, error, pending } = useRun();
  const [v, setV] = useState({
    categoryId: row?.categoryId ?? "", fabricName: row?.fabricName ?? "",
    price1: row?.price1 ?? 0, price2: row?.price2 ?? 0, price3: row?.price3 ?? 0, sortOrder: row?.sortOrder ?? next,
  });
  const num = (k: "price1" | "price2" | "price3" | "sortOrder") => (e: React.ChangeEvent<HTMLInputElement>) => setV({ ...v, [k]: Number(e.target.value) });
  return (
    <form className="flex flex-col gap-3" onSubmit={(e) => { e.preventDefault(); run(() => savePriceRow({ id: row?.id, customerId, ...v }), "Price saved", row ? undefined : close); }}>
      {error && <ErrorBox>{error}</ErrorBox>}
      <Field label="Category">
        <Select value={v.categoryId} onChange={(e) => setV({ ...v, categoryId: e.target.value })} required>
          <option value="">Choose a category</option>
          {categories.filter((c) => c.active || c.id === row?.categoryId).map((c) => <option key={c.id} value={c.id}>{c.label}{c.active ? "" : " (hidden)"}</option>)}
        </Select>
      </Field>
      {/* Spec 017 (owner 2026-11-24): a dropdown of this customer's own fabrics (Fabrics tab), not free text. */}
      <Field label="Fabric">
        <Select value={v.fabricName} onChange={(e) => setV({ ...v, fabricName: e.target.value })} required>
          <option value="">{fabrics.length ? "Choose a fabric" : "No fabrics yet: add them on the Fabrics tab"}</option>
          {/* The price keeps the label, "Polyzone 160 GSM" (owner 2026-11-25: one name may have several GSMs). */}
          {fabrics.filter((f) => f.active || fabricLabel(f) === row?.fabricName).map((f) => <option key={f.id} value={fabricLabel(f)}>{fabricLabel(f)}{f.active ? "" : " (hidden)"}</option>)}
          {row && !fabrics.some((f) => fabricLabel(f) === row.fabricName) && <option value={row.fabricName}>{row.fabricName}</option>}
        </Select>
      </Field>
      <div className="grid grid-cols-3 gap-2">
        <Field label="1–49 pcs (Rs)"><Input type="number" min={0} step={1} value={v.price1} onChange={num("price1")} /></Field>
        <Field label="50–199 (Rs)"><Input type="number" min={0} step={1} value={v.price2} onChange={num("price2")} /></Field>
        <Field label="200+ (Rs)"><Input type="number" min={0} step={1} value={v.price3} onChange={num("price3")} /></Field>
      </div>
      <Field label="Order"><Input type="number" min={0} value={v.sortOrder} onChange={num("sortOrder")} /></Field>
      <div className="flex gap-2">
        <Button type="submit" variant="primary" busy={pending}>{row ? "Save" : "Add price"}</Button>
        {row && <Button onClick={() => run(() => deletePriceRow(customerId, row.id), "Price removed", close)} disabled={pending}>Remove</Button>}
      </div>
    </form>
  );
}

/** One customer's price list. */
export function PriceAdmin({ customerId, rows, categories, fabrics }: { customerId: string; rows: Row[]; categories: Category[]; fabrics: Fabric[] }) {
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => (r ? `${r.category} · ${r.fabricName}` : "New price")}
      searchText={(r) => `${r.category} ${r.fabricName}`}
      newLabel="Price"
      empty="No prices for this customer yet. They see: Prices on request."
      panel={(r, close) => <PriceForm customerId={customerId} row={r} next={nextOrder(rows)} categories={categories} fabrics={fabrics} close={close} />}
    />
  );
}
