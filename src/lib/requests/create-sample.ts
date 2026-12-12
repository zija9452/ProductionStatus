import { eq, sql } from "drizzle-orm";
import { after } from "next/server";
import { db, schema } from "@/lib/db/client";
import { latestTerms } from "@/lib/admin/queries";
import { formatSampleCode, SAMPLE_MSG } from "@/lib/domain/request";
import { withKinds } from "@/lib/domain/history-kind";
import { signal } from "@/lib/realtime/signal";
import { ringStaff } from "@/lib/realtime/staff-ring";
import { requestKeyPrefix } from "@/lib/storage/keys";
import type { SampleSubmit } from "./schemas";

const { request, requestDesign, requestFile, requestHistory } = schema;

/**
 * A sample's title in lists: the first line of its note, or "Sample request". Longer than 80 letters: cut at a word,
 * with "…" (owner 2026-12-12: a long note; the whole note stays on the sample's page).
 */
export const sampleTitle = (notes: string) => {
  const line = notes.split("\n").map((l) => l.trim()).find(Boolean);
  if (!line) return "Sample request";
  if (line.length <= 80) return line;
  const cut = line.slice(0, 79);
  const at = cut.lastIndexOf(" ");
  return `${(at > 40 ? cut.slice(0, at) : cut).replace(/[\s,.;:-]+$/, "")}…`;
};

/**
 * Spec 020 (owner 2026-12-12): saves a sample request SR-n for a customer, sent by the customer or by Admin for them.
 * It is a mockup row with `sample` set: its reference pictures are design 1, its note the text box; it has no articles
 * until Admin approves it. It starts with Admin. Idempotent on the draft id (a double click returns the same sample).
 */
export async function createSample(d: SampleSubmit, by: { customer: { id: string; folderSlug: string }; userId: string; admin: boolean }):
  Promise<{ ok: true; data: { code: string } } | { ok: false; error: string }> {
  const existing = await db().query.request.findFirst({ where: eq(request.id, d.id) });
  if (existing) {
    return existing.customerId === by.customer.id && existing.sample ? { ok: true, data: { code: existing.code } } : { ok: false, error: "Request not found." };
  }
  if (!d.notes && d.files.length === 0) return { ok: false, error: SAMPLE_MSG.empty };
  const prefix = requestKeyPrefix(by.customer.folderSlug, d.id);
  if (d.files.some((f) => !f.key.startsWith(prefix))) return { ok: false, error: "A file does not belong to this request. Upload it again." };

  const terms = await latestTerms(by.customer.id);
  const [{ n }] = (await db().execute<{ n: string }>(sql`select nextval('sample_code_seq') as n`)).rows;
  const code = formatSampleCode(Number(n));
  const from = by.admin ? "Admin" : "Customer";
  await db().batch([
    db().insert(request).values({
      id: d.id, code, type: "mockup", sample: true, customerId: by.customer.id, title: sampleTitle(d.notes), notes: d.notes, at: "admin",
      termsVersion: terms?.version ?? null, termsCompany: !!terms?.company,
      // Its articles, added by Admin on approval, are revised and approved one by one (feature 013).
      articleWise: true, stages: ["admin"],
    }),
    db().insert(requestDesign).values({ requestId: d.id, key: 1, label: "Reference pictures" }),
    ...(d.files.length ? [db().insert(requestFile).values(d.files.map((f) => ({
      requestId: d.id, scope: "design" as const, designKey: 1, provider: f.provider, key: f.key, name: f.name, mime: f.mime, size: f.size, uploadedBy: by.userId,
    })))] : []),
    db().insert(requestHistory).values(withKinds({ requestId: d.id, fromLabel: from, toLabel: "Admin", kind: "submitted", action: "Submitted", note: d.notes, actorId: by.userId })),
  ]);
  after(() => signal("admin"));
  ringStaff(code);
  return { ok: true, data: { code } };
}
