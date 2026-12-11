"use client";

import { deleteSize, saveSize } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import type { schema } from "@/lib/db/client";
import { AdminList, serialColumn, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

type Row = typeof schema.garmentSize.$inferSelect;

function SizeForm({ row, next, close }: { row: Row | null; next: number; close: () => void }) {
  const { run, error, pending } = useRun();
  return (
    <>
      <NameOrderForm
        initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
        error={error}
        pending={pending}
        submitLabel={row ? "Save" : "Add size"}
        edit={!!row}
        activeLabel="Active (shown on Width & Height and Ready Garment Weight)"
        onSave={(v) => run(() => saveSize({ id: row?.id, ...v }), "Size saved", row ? undefined : close)}
      />
      {row && <DeleteButton what={row.name} pending={pending} action={() => deleteSize(row.id)} onDeleted={close} />}
    </>
  );
}

/**
 * The sizes (owner 2026-12-11): given once here for every style, in order (S, M, L…). Width & Height and Ready
 * Garment Weight show the active ones as their columns.
 */
export function SizesAdmin({ rows }: { rows: Row[] }) {
  const columns: Column<Row>[] = [
    serialColumn(rows),
    { key: "name", header: "Size", cell: (r) => r.name },
    { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
  ];
  return (
    <AdminList
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      title={(r) => r?.name ?? "New size"}
      searchText={(r) => r.name}
      newLabel="Size"
      empty="No sizes yet."
      panel={(r, close) => <SizeForm row={r} next={nextOrder(rows)} close={close} />}
    />
  );
}
