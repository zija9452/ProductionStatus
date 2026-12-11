"use client";

import { useRouter } from "next/navigation";
import { SelectOrCreate } from "./CatalogForms";

/**
 * Customer Size Specs (owner 2026-12-11): the customer whose styles and size specs show below (`?customer=`). Type to
 * search, then pick (owner 2026-12-11).
 */
export function CustomerPicker({ customers, value }: { customers: { id: string; name: string }[]; value: string }) {
  const router = useRouter();
  return (
    <div className="max-w-[360px]">
      <SelectOrCreate label="Customer" value={value} options={customers} placeholder="Choose a customer…"
        onChange={(id) => router.push(id ? `?customer=${id}` : "?")} />
    </div>
  );
}
