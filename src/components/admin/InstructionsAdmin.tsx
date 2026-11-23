"use client";

import { useState } from "react";
import { deleteInstruction, saveInstruction, type InstructionDept, type InstructionRow } from "@/app/(staff)/app/administration/instruction-actions";
import type { Column } from "@/components/ui/DataTable";
import { Field, Select } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import { AdminList, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

const DEPT: Record<InstructionDept, string> = { general: "General", finishing: "Finishing" };

const COLUMNS: Column<InstructionRow>[] = [
  { key: "order", header: "Order", cell: (r) => r.sortOrder, className: "tabular-nums" },
  { key: "text", header: "Instruction", cell: (r) => r.text, className: "max-w-[420px] truncate" },
  { key: "dept", header: "For", cell: (r) => DEPT[r.dept] },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

function InstructionForm({ row, next, close }: { row: InstructionRow | null; next: number; close: () => void }) {
  const { run, error, pending } = useRun();
  const [dept, setDept] = useState<InstructionDept>(row?.dept ?? "general");
  return (
    <>
      <NameOrderForm
        initial={{ name: row?.text ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
        error={error}
        pending={pending}
        submitLabel={row ? "Save" : "Add instruction"}
        edit={!!row}
        activeLabel="Active (the designer can pick it)"
        first={(
          <Field label="For">
            <Select value={dept} onChange={(e) => setDept(e.target.value as InstructionDept)}>
              <option value="general">General (no department)</option>
              <option value="finishing">Finishing (checked before Packing)</option>
            </Select>
          </Field>
        )}
        extraChanged={dept !== (row?.dept ?? "general")}
        onSave={(v) => run(() => saveInstruction({ id: row?.id, dept, text: v.name, sortOrder: v.sortOrder, active: v.active }), "Instruction saved", row ? undefined : close)}
      />
      {row && <DeleteButton what={row.text} pending={pending} action={() => deleteInstruction(row.id)} onDeleted={close} />}
    </>
  );
}

/**
 * Administration → Instructions (owner 2026-11-16): one list for every order. The designer picks an order's ones on
 * the artwork; Finishing ones are checked Y by Finishing before the order goes to Packing.
 */
export function InstructionsAdmin({ rows }: { rows: InstructionRow[] }) {
  return (
    <AdminList
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => r?.text ?? "New instruction"}
      searchText={(r) => `${r.text} ${DEPT[r.dept]}`}
      newLabel="Instruction"
      empty="No instructions yet."
      panel={(r, close) => <InstructionForm row={r} next={nextOrder(rows)} close={close} />}
    />
  );
}
