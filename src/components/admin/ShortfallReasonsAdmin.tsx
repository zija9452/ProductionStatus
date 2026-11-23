"use client";

import { useState } from "react";
import { deleteShortfallReason, saveShortfallReason, type ShortfallReasonRow } from "@/app/(staff)/app/administration/shortfall-reason-actions";
import type { Column } from "@/components/ui/DataTable";
import { Field, Select } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import { DEPTS, type Dept } from "@/lib/domain/shortfall";
import { AdminList, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

const COLUMNS: Column<ShortfallReasonRow>[] = [
  { key: "order", header: "Order", cell: (r) => r.sortOrder, className: "tabular-nums" },
  { key: "text", header: "Reason", cell: (r) => r.text, className: "max-w-[420px] truncate" },
  { key: "dept", header: "Department", cell: (r) => r.dept },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

function ReasonForm({ row, start, rows, close }: { row: ShortfallReasonRow | null; start: Dept; rows: ShortfallReasonRow[]; close: () => void }) {
  const { run, error, pending } = useRun();
  const [dept, setDept] = useState<Dept>(row?.dept ?? start);
  return (
    <>
      <NameOrderForm
        initial={{ name: row?.text ?? "", sortOrder: row?.sortOrder ?? nextOrder(rows.filter((r) => r.dept === dept)), active: row?.active ?? true }}
        error={error}
        pending={pending}
        submitLabel={row ? "Save" : "Add reason"}
        edit={!!row}
        activeLabel="Active (shown in the shortfall form)"
        first={(
          <Field label="Mistake department">
            <Select value={dept} onChange={(e) => setDept(e.target.value as Dept)}>
              {DEPTS.map((d) => <option key={d} value={d}>{d}</option>)}
            </Select>
          </Field>
        )}
        extraChanged={dept !== (row?.dept ?? start)}
        onSave={(v) => run(() => saveShortfallReason({ id: row?.id, dept, text: v.name, sortOrder: v.sortOrder, active: v.active }), "Reason saved", row ? undefined : close)}
      />
      {row && <DeleteButton what={row.text} pending={pending} action={() => deleteShortfallReason(row.id)} onDeleted={close} />}
    </>
  );
}

/**
 * Administration → Shortfall reasons (owner 2026-11-18): a chip per mistake department (Designing to Finishing) with
 * its ready reasons. The shortfall form shows the picked department's active ones, and "Other" to write one.
 */
export function ShortfallReasonsAdmin({ rows }: { rows: ShortfallReasonRow[] }) {
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r, f) => r?.text ?? `New ${f} reason`}
      searchText={(r) => `${r.text} ${r.dept}`}
      filters={DEPTS.map((d) => ({ key: d, label: d, test: (r: ShortfallReasonRow) => r.dept === d }))}
      newLabel="Reason"
      empty="No reasons for this department yet."
      panel={(r, close, f) => <ReasonForm row={r} start={(DEPTS as readonly string[]).includes(f) ? f as Dept : "Designing"} rows={rows} close={close} />}
    />
  );
}
