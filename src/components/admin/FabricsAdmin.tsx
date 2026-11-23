"use client";

import { saveFabric } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import type { schema } from "@/lib/db/client";
import { AdminList, useRun } from "./AdminList";
import { NameOrderForm, nextOrder } from "./CatalogForms";

type Row = typeof schema.fabric.$inferSelect;

const COLUMNS: Column<Row>[] = [
  { key: "order", header: "Order", cell: (r) => r.sortOrder, className: "tabular-nums" },
  { key: "name", header: "Fabric", cell: (r) => r.name },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

function FabricForm({ row, next, close }: { row: Row | null; next: number; close: () => void }) {
  const { run, error, pending } = useRun();
  return (
    <NameOrderForm
      initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
      error={error}
      pending={pending}
      submitLabel={row ? "Save" : "Add fabric"}
      edit={!!row}
      onSave={(v) => run(() => saveFabric({ id: row?.id, ...v }), "Fabric saved", row ? undefined : close)}
    />
  );
}

export function FabricsAdmin({ rows }: { rows: Row[]; }) {
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => r?.name ?? "New fabric"}
      searchText={(r) => r.name}
      newLabel="Fabric"
      empty="No fabrics."
      panel={(r, close) => (
        <>
          <FabricForm row={r} next={nextOrder(rows)} close={close} />
        </>
      )}
    />
  );
}
