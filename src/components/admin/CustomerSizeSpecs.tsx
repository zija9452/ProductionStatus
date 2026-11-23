"use client";

import { useState } from "react";
import { createDocUpload, removeCustomerChart, saveCustomerChart } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import type { Column } from "@/components/ui/DataTable";
import { DocPreview } from "@/components/ui/DocPreview";
import { ErrorBox, FieldGroup, Note } from "@/components/ui/Field";
import { FilePicker, uploadPicked, type PickedUpload } from "@/components/ui/FilePicker";
import { Pill } from "@/components/ui/Pill";
import type { CustomerSpecRow } from "@/lib/admin/queries";
import { DOC_ACCEPT } from "@/lib/domain/admin-rules";
import { AdminList, Section, serialColumn, useRun } from "./AdminList";

const columns: Column<CustomerSpecRow>[] = [
  { key: "article", header: "Article", cell: (r) => r.productLabel },
  { key: "style", header: "Style", cell: (r) => r.name },
  {
    key: "own", header: "This customer's chart",
    cell: (r) => (r.own ? <Pill tone="ok">{r.own.fileName ?? r.own.name}</Pill> : <span className="text-muted">–</span>),
  },
];

/** One style: the company chart for reference, and this customer's own chart (upload on Save, or remove). */
function ChartForm({ customerId, row }: { customerId: string; row: CustomerSpecRow }) {
  const { run, error, pending } = useRun();
  const [picked, setPicked] = useState<File | null>(null);
  /** Already uploaded on a Save the server then refused: not sent again. */
  const [uploaded, setUploaded] = useState<PickedUpload | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const target = { customerId, categoryId: row.categoryId, style: row.name };

  return (
    <div className="flex flex-col gap-3">
      {error && <ErrorBox>{error}</ErrorBox>}
      <Note><b>{row.productLabel} · {row.name}</b></Note>
      <FieldGroup label="This customer's size chart (picture or PDF)">
        <FilePicker accept={DOC_ACCEPT.size_chart} picked={picked} progress={progress}
          onPick={(f) => { setPicked(f); setUploaded(null); }}
          current={row.own ? { name: row.own.fileName ?? row.own.name, url: row.own.url, mime: row.own.mime } : null} />
      </FieldGroup>
      <div className="flex flex-wrap gap-2.5">
        <Button variant="primary" busy={pending} disabled={!picked} onClick={() => run(async () => {
          let file = uploaded;
          if (!file) {
            setProgress(0);
            const u = await uploadPicked(picked!, (f) => createDocUpload({ customerId, kind: "size_chart", ...f }), setProgress);
            setProgress(null);
            if (!u.ok) return u;
            file = u.data!;
            setUploaded(file);
          }
          const r = await saveCustomerChart({ ...target, file });
          if (r.ok) { setPicked(null); setUploaded(null); }
          return r;
        }, "Size chart saved")}>Save</Button>
        {row.own && !picked && (
          <Button busy={pending} onClick={() => run(() => removeCustomerChart(target), "Company chart is used again")}>
            Remove (use company chart)
          </Button>
        )}
      </div>
      <Section title="Company chart">
        {row.companyChart?.url
          ? <DocPreview url={row.companyChart.url} mime={row.companyChart.mime} name={row.companyChart.name} alt={`${row.productLabel} ${row.name} company size chart`} className="max-h-80" />
          : <Note>No company chart for this style yet (Administration → Styles).</Note>}
      </Section>
    </div>
  );
}

/**
 * Administration → Customers → <customer> → Size specs (owner 2026-10-27): every company style, one row each, with
 * this customer's own size chart where they have one. Articles, styles and mockup pictures are the same for every
 * customer; only size charts differ.
 */
export function CustomerSizeSpecs({ customerId, rows }: { customerId: string; rows: CustomerSpecRow[] }) {
  const used = [...new Map(rows.map((r) => [r.categoryId, r.productLabel])).entries()];
  return (
    <AdminList searchLabel="Search size chart"
      rows={rows}
      columns={[serialColumn(rows), ...columns]}
      rowKey={(r) => r.key}
      title={(r) => (r ? `${r.productLabel} · ${r.name}` : "")}
      searchText={(r) => `${r.productLabel} ${r.name} ${r.own?.fileName ?? ""}`}
      filters={[
        { key: "all", label: "All articles", test: () => true },
        ...used.map(([id, label]) => ({ key: id, label, test: (r: CustomerSpecRow) => r.categoryId === id })),
      ]}
      filterLabel="Article"
      empty="No styles yet. Add articles and styles under Administration first."
      panel={(r) => (r ? <ChartForm customerId={customerId} row={r} /> : null)}
    />
  );
}
