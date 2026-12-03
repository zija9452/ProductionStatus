"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { setUserStatus } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { ErrorBox, Note } from "@/components/ui/Field";
import { Box } from "@/components/ui/Layout";
import type { CustomerDetail, CustomerRow } from "@/lib/admin/queries";
import { CUSTOMER_TABS, type CustomerTab } from "@/lib/domain/nav";
import { AdminList, Section, useRun } from "./AdminList";
import { StatusPill } from "./UsersAdmin";

const methodLabel = (methods: string[]) =>
  methods.map((m) => (m === "credential" ? "Password" : m === "google" ? "Google" : m)).join(" + ") || "—";
const day = (d: Date | string) => new Date(d).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" });

const COLUMNS: Column<CustomerRow>[] = [
  // S.No counts the rows (owner 2026-11-14); AdminList fills it in.
  { key: "sno", header: "S.No", cell: () => null, className: "w-14 tabular-nums" },
  { key: "club", header: "Customer", cell: (r) => r.clubName ?? "(profile not completed)" },
  { key: "email", header: "Email", cell: (r) => r.email },
  { key: "phone", header: "Phone", cell: (r) => r.phone ?? "—", className: "font-mono" },
  { key: "method", header: "Sign-up", cell: (r) => methodLabel(r.methods) },
  { key: "requests", header: "Requests", cell: () => 0, className: "tabular-nums" },
  { key: "status", header: "Status", cell: (r) => <StatusPill status={r.status} /> },
  { key: "joined", header: "Joined", cell: (r) => day(r.createdAt) },
];

/** Customers list; a row opens that customer's own page (details, size charts, mockup pattern, pattern, price list, terms). */
export function CustomersAdmin({ rows }: { rows: CustomerRow[] }) {
  const router = useRouter();
  return (
    <AdminList searchLabel="Search customer"
      rows={rows}
      columns={COLUMNS}
      rowKey={(r) => r.id}
      title={(r) => r?.clubName ?? r?.email ?? ""}
      searchText={(r) => `${r.clubName ?? ""} ${r.email} ${r.phone ?? ""}`}
      empty="No customers yet."
      onOpen={(r) => r.customerId && router.push(`/app/administration/customers/${r.customerId}/details`)}
    />
  );
}

/** Prototype `.ptabs` for one customer's page. */
export function CustomerTabs({ customerId, active }: { customerId: string; active: CustomerTab }) {
  return (
    <nav aria-label="Customer" className="flex gap-0.5 overflow-x-auto border-b border-line">
      {CUSTOMER_TABS.map((t) => {
        const on = t.tab === active;
        return (
          <Link key={t.tab} href={`/app/administration/customers/${customerId}/${t.tab}`} aria-current={on ? "page" : undefined}
            className={`border-b-[3px] px-3.5 py-2.5 text-sm whitespace-nowrap ${on ? "border-brand font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink"}`}>
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Details tab: login info, disable/enable, history. */
export function CustomerDetails({ c }: { c: CustomerDetail; }) {
  const { run, error, pending } = useRun();
  return (
    <Box className="w-full !rounded-none">
      {error && <ErrorBox>{error}</ErrorBox>}
      <dl className="m-0 grid grid-cols-[150px_minmax(0,1fr)] gap-x-5 gap-y-4 text-sm">
        <dt className="text-muted">Customer</dt><dd className="m-0">{c.clubName}</dd>
        <dt className="text-muted">Email</dt><dd className="m-0">{c.email}{c.verified ? "" : " (not verified)"}</dd>
        <dt className="text-muted">Phone</dt><dd className="m-0 font-mono">{c.phone}</dd>
        <dt className="text-muted">Sign-up</dt><dd className="m-0">{methodLabel(c.methods)}</dd>
        <dt className="text-muted">Joined</dt><dd className="m-0">{day(c.createdAt)}</dd>
        <dt className="text-muted">Status</dt><dd className="m-0"><StatusPill status={c.status} /></dd>
      </dl>
      <Section title="Access">
        {c.status === "active"
          ? <Button onClick={() => run(() => setUserStatus(c.userId, "disabled"), "Customer disabled")} disabled={pending}>Disable account</Button>
          : <Button variant="ok" onClick={() => run(() => setUserStatus(c.userId, "active"), "Customer enabled")} disabled={pending}>Enable account</Button>}
        <Note>Size charts, mockup patterns, patterns, price list and terms for this customer are in the tabs above.</Note>
      </Section>
    </Box>
  );
}
