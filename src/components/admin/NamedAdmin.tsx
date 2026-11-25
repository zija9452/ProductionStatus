"use client";

import { deleteNamed, saveNamed } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Pill } from "@/components/ui/Pill";
import type { NamedRow } from "@/lib/admin/queries";
import { AdminList, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, nextOrder } from "./CatalogForms";

type Kind = "group" | "part";
// Parts are called Patterns in Admin (owner 2026-10-29).
const WORD: Record<Kind, { one: string; title: string }> = { group: { one: "category", title: "Category" }, part: { one: "pattern", title: "Pattern" } };

function NamedForm({ kind, row, next, close, customerId }: { kind: Kind; row: NamedRow | null; next: number; close: () => void; customerId: string | null }) {
  const { run, error, pending } = useRun();
  return (
    <div className="flex flex-col gap-5">
    <NameOrderForm
      initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
      error={error}
      pending={pending}
      submitLabel={row ? "Save" : `Add ${WORD[kind].one}`}
      edit={!!row}
      onSave={(v) => run(() => saveNamed(kind, { id: row?.id, ...v, customerId }), `${WORD[kind].title} saved`, close)}
    />
    {row && <DeleteButton what={row.name} pending={pending}
      action={() => deleteNamed(kind, row.id)} onDeleted={close} />}
    </div>
  );
}

/**
 * Categories above articles (Baseball, Basketball…) or Parts of articles (Front, Back, Neck…), added by the Admin
 * (owner 2026-10-29). Which articles get them is chosen on each article.
 */
export function NamedAdmin({ kind, rows, customerId = null }: { kind: Kind; rows: NamedRow[]; customerId?: string | null }) {
  const columns: Column<NamedRow>[] = [
    { key: "order", header: "Order", cell: (r) => r.sortOrder, className: "tabular-nums" },
    { key: "name", header: WORD[kind].title, cell: (r) => r.name },
    { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
  ];
  return (
    <AdminList
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      title={(r) => r?.name ?? `New ${WORD[kind].one}`}
      searchText={(r) => r.name}
      newLabel={WORD[kind].title}
      empty={kind === "group" ? "No categories." : "No patterns."}
      panel={(r, close) => (
        <>
          <NamedForm kind={kind} row={r} next={nextOrder(rows)} close={close} customerId={customerId} />
        </>
      )}
    />
  );
}
