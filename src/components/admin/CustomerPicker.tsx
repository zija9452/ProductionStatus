"use client";

import { useRouter } from "next/navigation";
import { Field, Select } from "@/components/ui/Field";

/** Customer Size Specs (owner 2026-12-11): the customer whose styles and size specs show below (`?customer=`). */
export function CustomerPicker({ customers, value }: { customers: { id: string; name: string }[]; value: string }) {
  const router = useRouter();
  return (
    <Field label="Customer">
      <Select value={value} className="max-w-[360px]" onChange={(e) => router.push(e.target.value ? `?customer=${e.target.value}` : "?")}>
        <option value="">Choose a customer…</option>
        {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </Select>
    </Field>
  );
}
