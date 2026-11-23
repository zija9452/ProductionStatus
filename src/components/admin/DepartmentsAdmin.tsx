"use client";

import { deleteDepartment, saveDepartment } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import type { DepartmentRow } from "@/lib/admin/queries";
import { AdminList, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

const COLUMNS: Column<DepartmentRow>[] = [
  // S.No counts the rows (owner 2026-11-14): always 1, 2, 3 with no gaps; AdminList fills it in.
  { key: "sno", header: "S.No", cell: () => null, className: "tabular-nums" },
  { key: "name", header: "Department", cell: (r) => r.name },
  { key: "employees", header: "Employees", cell: (r) => r.employees, className: "tabular-nums" },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

/**
 * Administration → Departments (owner 2026-11-14): Admin adds departments, then their workers under Departments ▾. The
 * production flow's own (Designing, Printing … Shipment) can be renamed, hidden or reordered, not deleted.
 */
export function DepartmentsAdmin({ rows }: { rows: DepartmentRow[] }) {
  return (
    <AdminList rows={rows} columns={COLUMNS} rowKey={(r) => r.key} title={(r) => r?.name ?? "New department"} searchText={(r) => r.name}
      newLabel="Department" empty="No departments."
      panel={(r, close) => <DepartmentForm row={r} next={nextOrder(rows)} close={close} />} />
  );
}

function DepartmentForm({ row, next, close }: { row: DepartmentRow | null; next: number; close: () => void }) {
  const { run, error, pending } = useRun();
  return (
    <>
      <NameOrderForm
        initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
        error={error} pending={pending} submitLabel={row ? "Save" : "Add department"} edit={!!row}
        activeLabel="Active (shown under Departments)" noOrder
        onSave={(v) => run(() => saveDepartment({ key: row?.key, name: v.name, active: v.active }), "Department saved", row ? undefined : close)} />
      {/* Always there (owner 2026-11-14); a department with employees is refused: delete them first. */}
      {row && <DeleteButton what={row.name} pending={pending} action={() => deleteDepartment(row.key)} onDeleted={close} />}
    </>
  );
}
