"use client";

import { useState } from "react";
import { deleteFabric, saveFabric } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Field, Input } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import type { schema } from "@/lib/db/client";
import { AdminList, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

type Row = typeof schema.fabric.$inferSelect;

const COLUMNS: Column<Row>[] = [
  { key: "order", header: "Order", cell: (r) => r.sortOrder, className: "tabular-nums" },
  { key: "name", header: "Fabric", cell: (r) => r.name },
  { key: "gsm", header: "GSM", className: "tabular-nums", cell: (r) => r.gsm ?? <span className="text-bad">Not set</span> },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

/** Spec 017: name and GSM (required; weight is worked out from it later). */
function FabricForm({ row, next, close, customerId }: { row: Row | null; next: number; close: () => void; customerId: string | null }) {
  const { run, error, pending } = useRun();
  const [gsm, setGsm] = useState(row?.gsm ? String(row.gsm) : "");
  return (
    <>
    <NameOrderForm
      initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
      error={error}
      pending={pending}
      submitLabel={row ? "Save" : "Add fabric"}
      edit={!!row}
      extraChanged={!!row && gsm !== (row.gsm ? String(row.gsm) : "")}
      afterName={<Field label="GSM"><Input type="number" inputMode="numeric" min={1} max={2000} step={1} value={gsm} onChange={(e) => setGsm(e.target.value)} required placeholder="e.g. 160" /></Field>}
      onSave={(v) => run(() => saveFabric({ id: row?.id, ...v, gsm: gsm === "" ? undefined : Number(gsm), customerId }), "Fabric saved", row ? undefined : close)}
    />
    {/* Owner 2026-11-28: a fabric no order or price list uses can be deleted; otherwise hide it. */}
    {row && <DeleteButton what={row.gsm ? `${row.name} ${row.gsm} GSM` : row.name} pending={pending} action={() => deleteFabric(row.id)} onDeleted={close} />}
    </>
  );
}

/** Administration → Fabrics, or a customer's own Fabrics tab (`customerId`, spec 017). */
export function FabricsAdmin({ rows, customerId = null }: { rows: Row[]; customerId?: string | null }) {
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => r?.name ?? "New fabric"}
      searchText={(r) => r.name}
      newLabel="Fabric"
      empty={customerId ? "No fabrics yet. Add this customer's fabrics with their GSM." : "No fabrics."}
      panel={(r, close) => (
        <>
          <FabricForm row={r} next={nextOrder(rows)} close={close} customerId={customerId} />
        </>
      )}
    />
  );
}
