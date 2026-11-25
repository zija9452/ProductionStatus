"use client";

import { useState } from "react";
import { deleteCategory, saveCategory, saveNamed } from "@/app/(staff)/app/administration/actions";
import type { Column } from "@/components/ui/DataTable";
import { Note } from "@/components/ui/Field";
import { Pill } from "@/components/ui/Pill";
import type { NamedRow, ProductRow } from "@/lib/admin/queries";
import { AdminList, serialColumn, useRun } from "./AdminList";
import { DeleteButton, NameOrderForm, NewNamedForm, nextOrder, SelectOrCreate } from "./CatalogForms";

/** Products list (named "Articles" until 2026-10-29): category, name, status; styles are seen under Styles. */
const columns = (groups: NamedRow[]): Column<ProductRow>[] => [
  {
    key: "group", header: "Category", className: "max-w-[200px] truncate",
    cell: (r) => groups.find((g) => g.id === r.groupId)?.name ?? <span className="text-muted">–</span>,
  },
  { key: "name", header: "Product", cell: (r) => r.name },
  // How many styles each product has, with their names (owner 2026-11-03).
  {
    key: "styles", header: "Styles", className: "max-w-[320px]",
    cell: (r) => r.styles.length
      ? <span className="flex min-w-0 items-center gap-2">
          <span className="grid h-5 min-w-5 flex-none place-items-center rounded-full bg-accent-soft px-1.5 font-mono text-[11px] font-bold text-ink">{r.styles.length}</span>
          <span className="min-w-0 truncate text-muted" title={r.styles.join(", ")}>{r.styles.join(", ")}</span>
        </span>
      : <span className="text-bad">No style yet</span>,
  },
  { key: "active", header: "Status", cell: (r) => (r.active ? <Pill tone="ok">Active</Pill> : <Pill tone="bad">Hidden</Pill>) },
];

/**
 * Category dropdown; "+ Create category" opens the Category form (Name, Order, Active) in a pop-up and chooses the new
 * one (owner 2026-11-03). Hidden categories show only while chosen.
 */
export function CategorySelect({ groups, value, onChange, customerId = null }: {
  groups: NamedRow[]; value: string; onChange: (id: string) => void;
  /** Spec 017: whose catalog a new category goes in (null = global). */
  customerId?: string | null;
}) {
  return (
    <SelectOrCreate label="Category" value={value} placeholder="Choose a category" createLabel="Create category" onChange={onChange}
      options={groups.filter((g) => g.active || g.id === value).map((g) => ({ id: g.id, name: g.active ? g.name : `${g.name} (hidden)` }))}
      createForm={(typed, done) => (
        <NewNamedForm typed={typed} next={nextOrder(groups)} what="category" done={done} save={(v) => saveNamed("group", { ...v, customerId })} />
      )} />
  );
}

function ProductForm({ row, next, groupFirst, groups, close, customerId }: {
  row: ProductRow | null; next: number; groupFirst: string; groups: NamedRow[]; close: () => void; customerId: string | null;
}) {
  const { run, error, pending } = useRun();
  const [groupId, setGroupId] = useState(row?.groupId ?? groupFirst);
  return (
    <div className="flex flex-col gap-5">
    <NameOrderForm
      initial={{ name: row?.name ?? "", sortOrder: row?.sortOrder ?? next, active: row?.active ?? true }}
      error={error}
      pending={pending}
      submitLabel={pending ? "Saving…" : row ? "Save" : "Add product"}
      edit={!!row}
      extraChanged={!!row && (groupId !== (row.groupId ?? ""))}
      onSave={(v) => run(() => saveCategory({ id: row?.id, ...v, groupId }), "Product saved", close)}
      first={<CategorySelect groups={groups} customerId={customerId} value={groupId} onChange={setGroupId} />}
      extra={<Note>Styles (Round neck, V-neck…) with their panels, sizes, mockup patterns and size specs are added on the Catalog chip.</Note>}
    />
    {row && <DeleteButton what={row.name} pending={pending} action={() => deleteCategory(row.id)} onDeleted={close} />}
    </div>
  );
}

/**
 * Products customers pick from (owner 2026-10-29: "Articles" renamed "Products"): category, name, status. The
 * production route is chosen by the Incharge on each order. Each needs at least one style (Administration → Styles)
 * before customers see it.
 */
export function CategoriesAdmin({ rows, groups, customerId = null }: { rows: ProductRow[]; groups: NamedRow[]; customerId?: string | null }) {
  return (
    <AdminList
      rows={rows}
      columns={[serialColumn(rows), ...columns(groups)]}
      rowKey={(r) => r.id}
      title={(r) => r?.label ?? "New product"}
      searchText={(r) => r.name}
      filterLabel="Category"
      nameLabel="Product name"
      filters={[
        { key: "all", label: "All categories", test: () => true },
        ...groups.map((g) => ({ key: g.id, label: g.active ? g.name : `${g.name} (hidden)`, test: (r: ProductRow) => r.groupId === g.id })),
        ...(rows.some((r) => !r.groupId) ? [{ key: "none", label: "No category", test: (r: ProductRow) => !r.groupId }] : []),
      ]}
      newLabel="Product"
      empty="No products."
      panel={(r, close, filter) => (
        <>
          <ProductForm row={r} next={nextOrder(rows)} groupFirst={groups.some((g) => g.id === filter) ? filter : ""} groups={groups} close={close} customerId={customerId} />
          {r && !r.styles.length && <Note>Customers don&apos;t see this product until it has a style.</Note>}
        </>
      )}
    />
  );
}
