"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { DataTable, DetailPanel, type Column } from "@/components/ui/DataTable";
import { Callout, ErrorBox, Field, Input } from "@/components/ui/Field";
import { Box, EmptyState, PageHead, Tiles } from "@/components/ui/Layout";
import { FilterChips, SearchBox, Toolbar } from "@/components/ui/ListControls";
import { Pill, StatusLine, type Holder } from "@/components/ui/Pill";
import { ToastProvider, useToast } from "@/components/ui/Toast";

type Row = { code: string; type: string; customer: string; holder: Holder; with: string };
const ROWS: Row[] = [
  { code: "MR-1040", type: "Mockup", customer: "Peshawar Juniors", holder: "admin", with: "Admin" },
  { code: "OR-2208", type: "Order", customer: "Rawalpindi Rams", holder: "incharge", with: "Filing Incharge" },
  { code: "OR-2204", type: "Order", customer: "Islamabad Strikers", holder: "client_q", with: "Customer" },
  { code: "OR-2201", type: "Order", customer: "Sialkot Stallions", holder: "cutting", with: "Cutting" },
  { code: "MR-1038", type: "Mockup", customer: "Lahore Lions CC", holder: "done", with: "Approved" },
];
const COLS: Column<Row>[] = [
  { key: "code", header: "Order #", cell: (r) => r.code, code: true },
  { key: "type", header: "Type", cell: (r) => r.type },
  { key: "customer", header: "Customer", cell: (r) => r.customer },
  { key: "now", header: "Now with", cell: (r) => <StatusLine holder={r.holder} name={r.with} /> },
];

function Blocks() {
  const toast = useToast();
  const [flt, setFlt] = useState<"all" | "mockup" | "order">("all");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);
  const [full, setFull] = useState(false);
  const i = ROWS.findIndex((r) => r.code === sel);
  const go = (n: number) => (ROWS[n] ? () => setSel(ROWS[n].code) : undefined);
  const panel = sel && (
    <DetailPanel title={`${sel} · Sample`} full={full} onToggleFull={() => setFull(!full)} onClose={() => setSel(null)} onPrev={go(i - 1)} onNext={go(i + 1)}>
      <p className="m-0">Detail panel body.</p>
    </DetailPanel>
  );

  return (
    <div className="flex flex-col gap-6 bg-bg p-[22px]">
      <PageHead eyebrow="Dev · UI blocks" title="Building blocks" sub="Compare with prototype/prototype.html" />
      <div className="flex flex-wrap gap-2.5">
        <Button>Default</Button><Button variant="primary">Primary</Button><Button variant="ok">Approve</Button>
        <Button variant="ghost">Ghost</Button><Button small>Small</Button><Button disabled>Disabled</Button>
        <Button onClick={() => toast("Saved · customer notified")}>Show toast</Button>
      </div>
      <div className="flex flex-wrap gap-2"><Pill tone="new">Received</Pill><Pill tone="prog">Filing</Pill><Pill tone="ok">Dispatched</Pill><Pill tone="bad">Reply needed</Pill></div>
      <Box><Field label="Notes" optional><Input placeholder="Field with (Optional)" /></Field><Callout>Callout text.</Callout><ErrorBox>Error text.</ErrorBox></Box>
      <Tiles items={[{ label: "Inbox", value: 4, note: "Needs your action" }, { label: "In production", value: 6 }]} />
      <Toolbar>
        <FilterChips value={flt} onChange={setFlt} options={[{ key: "all", label: "All", count: 5 }, { key: "mockup", label: "Mockups", count: 2 }, { key: "order", label: "Orders", count: 3 }]} />
        <SearchBox value={q} onChange={setQ} />
      </Toolbar>
      {full && panel ? panel : <DataTable rows={ROWS} columns={COLS} rowKey={(r) => r.code} selected={sel} onSelect={setSel} panel={panel} />}
      <EmptyState>Nothing waiting for you.</EmptyState>
    </div>
  );
}

export function UiReference() {
  return <ToastProvider><Blocks /></ToastProvider>;
}
