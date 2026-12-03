"use client";

import { useState } from "react";
import { publishTerms } from "@/app/(staff)/app/administration/actions";
import { Button } from "@/components/ui/Button";
import { ErrorBox, Field, Note, Textarea } from "@/components/ui/Field";
import { Box } from "@/components/ui/Layout";
import { useRun } from "./AdminList";

type Version = { version: number; body: string; publishedAt: Date | string; by: string | null };

/**
 * Edit and publish the company's Terms & conditions (customerId null) or one customer's own; every publish is a new
 * version, old ones are kept. A customer without own terms sees the company's.
 */
export function TermsAdmin({ customerId, versions }: { customerId: string | null; versions: Version[] }) {
  const latest = versions[0];
  const { run, error, pending } = useRun();
  const [body, setBody] = useState(latest?.body ?? "");
  return (
    <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] gap-4 max-[900px]:grid-cols-1">
      <Box>
        {error && <ErrorBox>{error}</ErrorBox>}
        <Field label={`Terms & conditions${latest ? ` · now version ${latest.version}` : ""}`}>
          <Textarea value={body} onChange={(e) => setBody(e.target.value)} className="min-h-[260px]" />
        </Field>
        <Note>{customerId
          ? "Publishing makes a new version of this customer's own terms; they then see it instead of the company terms. Each request remembers the version it accepted."
          : "The company terms every customer sees, unless a customer has own terms (Customers → Terms). Publishing makes a new version; each request remembers the version it accepted."}</Note>
        <Button variant="primary" busy={pending} disabled={body.trim() === (latest?.body ?? "").trim()}
          onClick={() => run(() => publishTerms({ customerId, body }), "Terms published")}>
          Publish as version {(latest?.version ?? 0) + 1}
        </Button>
      </Box>
      <Box>
        <h3>Versions</h3>
        {versions.length === 0 && <Note>{customerId ? "No own terms: this customer sees the company terms." : "No company terms yet."}</Note>}
        <ul className="m-0 flex list-none flex-col gap-1 p-0 text-[13px]">
          {versions.map((v) => (
            <li key={v.version} className="flex justify-between gap-2 border-b border-line py-1.5">
              <span><b>Version {v.version}</b>{v.by ? ` · ${v.by}` : ""}</span>
              <span className="font-mono text-xs text-muted">{new Date(v.publishedAt).toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" })}</span>
            </li>
          ))}
        </ul>
      </Box>
    </div>
  );
}
