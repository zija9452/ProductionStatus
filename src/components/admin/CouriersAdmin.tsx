"use client";

import { deleteProductionEntry, saveCourier } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import type { schema } from "@/lib/db/client";
import { AdminList, serialColumn, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

type Row = typeof schema.courier.$inferSelect;

function CourierForm({ row, next, close }: { row: Row | null; next: number; close: () => void }) {
  const { run, error, pending } = useRun();
  return (
    <>
      <NameOrderForm
        initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
        error={error}
        pending={pending}
        submitLabel={row ? "Save" : "Add courier"}
        edit={!!row}
        activeLabel="Active (shown in the Shipment form)"
        onSave={(v) => run(() => saveCourier({ id: row?.id, ...v }), "Courier saved", row ? undefined : close)}
      />
      {row && <DeleteButton what={row.name} pending={pending} action={() => deleteProductionEntry("courier", row.id)} onDeleted={close} />}
    </>
  );
}

/** Courier companies (owner 2026-11-17): Shipment picks one for each box. */
export function CouriersAdmin({ rows }: { rows: Row[] }) {
  const columns: Column<Row>[] = [
    serialColumn(rows),
    { key: "name", header: "Courier", cell: (r) => r.name },
    { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
  ];
  return (
    <AdminList
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      title={(r) => r?.name ?? "New courier"}
      searchText={(r) => r.name}
      newLabel="Courier"
      empty="No couriers."
      panel={(r, close) => <CourierForm row={r} next={nextOrder(rows)} close={close} />}
    />
  );
}
