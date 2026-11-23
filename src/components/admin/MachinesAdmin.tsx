"use client";

import { useState } from "react";
import { deleteProductionEntry, saveMachine } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Field, Input } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import type { schema } from "@/lib/db/client";
import { AdminList, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

type Row = typeof schema.machine.$inferSelect;

const COLUMNS: Column<Row>[] = [
  { key: "order", header: "Order", cell: (r) => r.sortOrder, className: "tabular-nums" },
  { key: "name", header: "Machine", cell: (r) => r.name },
  { key: "units", header: "Numbers", cell: (r) => (r.units ? `#1 – #${r.units}` : "–"), className: "tabular-nums" },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

function MachineForm({ row, next, close }: { row: Row | null; next: number; close: () => void }) {
  const { run, error, pending } = useRun();
  // How many of this machine (owner 2026-11-12): Printing picks Machine #1 … #units; 0 = no number.
  const [units, setUnits] = useState(row?.units ?? 4);
  return (
    <>
    <NameOrderForm
      initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
      error={error}
      pending={pending}
      submitLabel={row ? "Save" : "Add machine"}
      edit={!!row}
      activeLabel="Active (shown in the lists)"
      extra={(
        <Field label="Machine numbers">
          <Input type="number" min={0} max={50} value={units} onChange={(e) => setUnits(Number(e.target.value))} />
          <span className="mt-1 block text-xs text-muted">{units > 0 ? `Printing picks Machine #1 to #${units}.` : "No machine number."}</span>
        </Field>
      )}
      extraChanged={units !== (row?.units ?? 4)}
      onSave={(v) => run(() => saveMachine({ id: row?.id, ...v, units }), "Machine saved", row ? undefined : close)}
    />
    {row && <DeleteButton what={row.name} pending={pending} action={() => deleteProductionEntry("machine", row.id)} onDeleted={close} />}
    </>
  );
}

export function MachinesAdmin({ rows }: { rows: Row[]; }) {
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => r?.name ?? "New machine"}
      searchText={(r) => r.name}
      newLabel="Machine"
      empty="No machines."
      panel={(r, close) => (
        <>
          <MachineForm row={r} next={nextOrder(rows)} close={close} />
        </>
      )}
    />
  );
}
