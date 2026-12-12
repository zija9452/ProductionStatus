import { Suspense } from "react";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";
import { SampleForm } from "@/components/requests/SampleForm";
import { ListSkeleton } from "@/components/ui/Loaders";
import { requireAdmin } from "@/lib/auth/guards";
import { db, schema } from "@/lib/db/client";
import { CustomerPick } from "../new-order/customer-pick";

/**
 * Admin's "+ Add Sample" (spec 020, owner 2026-12-12): choose the customer, then the same form the customer has
 * (reference pictures and one text box). The sample starts with Admin, like one the customer sent.
 */
async function NewSampleBody({ searchParams }: { searchParams: PageProps<"/app/new-sample">["searchParams"] }) {
  await requireAdmin("/app/new-sample");
  const id = (await searchParams).customer;
  const customers = await db().select({ id: schema.customer.id, name: schema.customer.clubName }).from(schema.customer)
    .innerJoin(schema.user, eq(schema.user.id, schema.customer.userId)).orderBy(asc(schema.customer.clubName));
  const c = typeof id === "string" ? customers.find((x) => x.id === id) : undefined;
  if (!c) return <CustomerPick customers={customers} to="/app/new-sample" what="sample" />;
  return (
    <>
      <div className="flex flex-wrap items-baseline gap-2.5">
        <span className="text-xs text-muted">Customer</span>
        <b>{c.name}</b>
        <Link href="/app/new-sample" className="text-[13px] font-semibold text-accent">Change</Link>
      </div>
      <SampleForm key={c.id} admin customerId={c.id} />
    </>
  );
}

export default function NewSamplePage({ searchParams }: PageProps<"/app/new-sample">) {
  return (
    <Suspense fallback={<ListSkeleton />}>
      <NewSampleBody searchParams={searchParams} />
    </Suspense>
  );
}
