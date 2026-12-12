"use server";

import { colorLabel } from "@/lib/domain/order";
import { and, asc, eq, inArray, isNotNull } from "drizzle-orm";
import { after } from "next/server";
import { refresh } from "next/cache";
import { z } from "zod";
import { requireStaff } from "@/lib/auth/guards";
import { db, schema, withTx } from "@/lib/db/client";
import type { ArtworkInstruction, ArtworkNotesLayout } from "@/lib/db/schema";
import { itemParts } from "@/lib/requests/shortfalls";
import { withUrl } from "@/lib/requests/queries";
import { storageFor } from "@/lib/storage";
import type { ProviderName } from "@/lib/storage/provider";
import { PORTAL_DIR, shareFolder, validShareKey } from "@/lib/storage/share-paths";
import { ringStaff } from "@/lib/realtime/staff-ring";

/**
 * The job sheet's artwork (owner 2026-11-16): the designer puts one picture per part of the article (Front, Back…)
 * with the test print, or when the artwork is generated; the artwork is those pictures with the order's details on
 * top, and everything on it can be edited by the designer, the Filing Incharge, the Checker (and Admin).
 * The pictures stay on the office server (owner 2026-11-17: nothing in the cloud): a test print's part file is used
 * as it is, a picture changed in the editor is written to the order's "artwork" folder there; the browser shows them.
 */
type Fail = { ok: false; error: string };
const NOT_YOURS: Fail = { ok: false, error: "You can't change this order's artwork." };
const FOLDER = "artwork";

/** The order's artwork folder on the office server ("JNS Portal/Filing Incharge/<designer>/<customer>/<order>/artwork"). */
async function artworkShareDir(r: typeof schema.request.$inferSelect) {
  const [c, [who]] = await Promise.all([
    db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) }),
    r.designerId ? db().select({ name: schema.user.name }).from(schema.user).where(eq(schema.user.id, r.designerId)) : Promise.resolve([]),
  ]);
  return [PORTAL_DIR, ...shareFolder({ department: "filing", designer: who?.name ?? "Designer", customer: c!.clubName, code: r.code, title: r.title }), FOLDER].join("/");
}

async function editable(code: string) {
  const s = await requireStaff();
  const r = await db().query.request.findFirst({ where: and(eq(schema.request.code, code), eq(schema.request.type, "order")) });
  if (!r) return null;
  const role = s.activeRole;
  const filing = s.user.department === "filing";
  const ok = role === "admin" || role === "checker" || (role === "incharge" && filing) || (role === "designer" && filing && r.designerId === s.user.id);
  return ok ? { s, r } : null;
}

export type ArtworkPart = {
  name: string; fileId: string | null; fileName: string | null; scale?: number; x?: number; y?: number;
  /** Turned this many degrees clockwise, 0 to 359 (owner 2026-11-20); none = not turned. */
  rotate?: number;
  /** A cloud picture's link (artworks made before 2026-11-17), or, in the editor, the new picture's preview. */
  url: string | null;
  /** The picture on the office server (its path there); the browser reads it from the connected folder. */
  shareKey: string | null;
  /** Where that folder was on the PC that saved it ("E:\" for a USB); null = the server \\srv-1\F. */
  shareRoot?: string | null;
  /**
   * Editor only (owner 2026-11-17): a new picture chosen on this computer; written to the server and made the part's
   * picture only when the artwork is saved (`upload` is what is sent to saveArtwork).
   */
  pending?: File;
  upload?: z.infer<typeof ArtworkFile>;
};
export type { ArtworkInstruction };
export type ArtworkHeader = { date: string; customer: string; fabric: string; orderNo: string; orderName: string; style: string; machine: string };
export type ArtworkView = { header: ArtworkHeader; parts: ArtworkPart[]; instructions: ArtworkInstruction[]; notesLayout: ArtworkNotesLayout; saved: boolean; canEdit: boolean;
  /** Where the editor writes new pictures on the office server. */
  shareDir: string;
};

const today = () => new Date().toLocaleDateString("en-GB", { timeZone: "Asia/Karachi", day: "numeric", month: "short", year: "numeric" });

/** The artwork to show or edit: the saved one, else built from the order and its part pictures. */
export async function loadArtwork(code: unknown): Promise<ArtworkView | null> {
  await requireStaff();
  const c = z.string().min(1).max(20).safeParse(code);
  if (!c.success) return null;
  const r = await db().query.request.findFirst({ where: and(eq(schema.request.code, c.data), eq(schema.request.type, "order")) });
  if (!r) return null;
  const canEdit = !!(await editable(c.data));
  return { ...(await buildArtwork(r)), canEdit, shareDir: await artworkShareDir(r) };
}

async function buildArtwork(r: typeof schema.request.$inferSelect): Promise<Omit<ArtworkView, "canEdit" | "shareDir">> {
  const [saved, savedParts, cust, items, files, partsByItem] = await Promise.all([
    db().query.orderArtwork.findFirst({ where: eq(schema.orderArtwork.requestId, r.id) }),
    db().select().from(schema.orderArtworkPart).where(eq(schema.orderArtworkPart.requestId, r.id)).orderBy(asc(schema.orderArtworkPart.position)),
    db().query.customer.findFirst({ where: eq(schema.customer.id, r.customerId) }),
    db().select().from(schema.requestItem).where(eq(schema.requestItem.requestId, r.id)).orderBy(schema.requestItem.position),
    // A part's pictures: the ones set in the artwork, and the test print files chosen for it (on the office server).
    db().select().from(schema.requestFile).where(and(eq(schema.requestFile.requestId, r.id), isNotNull(schema.requestFile.part),
      inArray(schema.requestFile.scope, ["artwork_part", "print_rev"]))),
    itemParts(r.id),
  ]);
  const byId = new Map(files.map((f) => [f.id, f]));
  const url = async (id: string | null) => {
    const f = id ? byId.get(id) : undefined;
    if (!f) return { url: null, shareKey: null, fileName: null };
    return f.provider === "share" ? { url: null, shareKey: f.key, shareRoot: f.shareRoot, fileName: f.name } : { url: (await withUrl(f)).url, shareKey: null, fileName: f.name };
  };
  const newest = (part: string) => files.filter((f) => f.part === part).sort((a, b) => +b.createdAt - +a.createdAt)[0]?.id ?? null;
  if (saved) {
    // A part's picture replaced later (a new test print, or changed in the editor) shows its new picture.
    const { date, customer, fabric, orderNo, orderName, style, machine } = saved;
    return {
      header: { date, customer, fabric, orderNo, orderName, style, machine }, instructions: saved.instructions, notesLayout: saved.notesLayout, saved: true,
      parts: await Promise.all(savedParts.map(async (p) => {
        const mine = p.fileId ? byId.get(p.fileId) : undefined;
        const latest = newest(p.name);
        const id = !mine ? latest : latest && +byId.get(latest)!.createdAt > +mine.createdAt ? latest : mine.id;
        return { name: p.name, fileId: id, scale: p.scale ?? undefined, rotate: p.rotate ?? undefined, x: p.x ?? undefined, y: p.y ?? undefined, ...(await url(id)) };
      })),
    };
  }
  // Not generated yet: the order's details and every part of its articles, with the newest picture of each.
  const sources = items.map((i) => i.sourceItemId).filter((x): x is string => !!x);
  const src = sources.length ? await db().select({ id: schema.requestItem.id, neckStyle: schema.requestItem.neckStyle }).from(schema.requestItem).where(inArray(schema.requestItem.id, sources)) : [];
  const style = [...new Set(items.map((i) => i.neckStyle || src.find((x) => x.id === i.sourceItemId)?.neckStyle || "").filter(Boolean))].join(", ");
  const fabric = [...new Set(items.map((i) => (i.fabric ? `${i.fabric}${i.colorType === "neon" ? ` · ${colorLabel(i.colorType)}` : ""}` : "")).filter(Boolean))].join(", ");
  const many = items.length > 1;
  const names = items.flatMap((i) => (partsByItem[i.id] ?? []).map((p) => (many ? `${i.categoryName} · ${p}` : p)));
  return {
    saved: false,
    instructions: [],
    notesLayout: {},
    header: { date: today(), customer: cust?.clubName ?? "", fabric, orderNo: r.code, orderName: r.title, style, machine: r.machine ?? "" },
    // Front and Back first (they print big), the others in the style's order; the designer can move them after.
    parts: await Promise.all(startOrder([...new Set(names)]).map(async (name) => ({ name, fileId: newest(name), ...(await url(newest(name))) }))),
  };
}

/** "Front" and "Back" (the parts themselves, else ones named with them) first, then the rest as they were. */
function startOrder(names: string[]): string[] {
  const pick = (word: RegExp, exact: RegExp, not?: string) => names.find((n) => exact.test(n.trim()) && n !== not) ?? names.find((n) => word.test(n) && n !== not);
  const front = pick(/front/i, /^front$/i);
  const back = pick(/back/i, /^back$/i, front);
  const first = [front, back].filter((n): n is string => !!n);
  return [...first, ...names.filter((n) => !first.includes(n))];
}

const NoteSpot = z.object({ x: z.number().min(0).max(1).optional(), y: z.number().min(0).max(1).optional(), size: z.number().min(8).max(32).optional(), w: z.number().min(40).max(700).optional() });

/** A picture the editor wrote to the order's artwork folder on the office server. */
const ArtworkFile = z.object({
  provider: z.literal("share"),
  key: z.string().min(1).max(1000).refine(validShareKey, "Bad office server path."),
  name: z.string().min(1).max(200),
  mime: z.string().max(120),
  size: z.number().int().nonnegative(),
  shareRoot: z.string().max(300).nullish(),
});

const ArtworkInput = z.object({
  code: z.string().min(1).max(20),
  header: z.object({
    date: z.string().max(60), customer: z.string().max(200), fabric: z.string().max(200), orderNo: z.string().max(60),
    orderName: z.string().max(300), style: z.string().max(200), machine: z.string().max(120),
  }),
  parts: z.array(z.object({ name: z.string().trim().min(1, "Every part needs a name.").max(120), fileId: z.string().uuid().nullable(), upload: ArtworkFile.optional(), scale: z.number().positive().finite().optional(), rotate: z.number().min(0).lt(360).optional(),
    x: z.number().int().min(-1000).max(1000).optional(), y: z.number().int().min(-1000).max(1000).optional() })).max(40),
  instructions: z.array(z.object({ dept: z.enum(["general", "finishing"]), text: z.string().trim().min(1).max(300) })).max(40).optional(),
  notesLayout: z.object({ general: NoteSpot.optional(), finishing: NoteSpot.optional() }).optional(),
});

/**
 * "Save artwork": the header lines and the parts in their order. A picture changed in the editor (already written to
 * the office server) becomes the part's picture only here (owner 2026-11-17: Cancel keeps the old one). An older
 * artwork picture of that part goes (a cloud one is deleted); the test print files stay as they are.
 */
export async function saveArtwork(input: unknown): Promise<{ ok: true } | Fail> {
  const p = ArtworkInput.safeParse(input);
  if (!p.success) return { ok: false, error: p.error.issues[0].message };
  const e = await editable(p.data.code);
  if (!e) return NOT_YOURS;
  ringStaff(p.data.code); // Offline copies of the accounts this order shows to are saved again (after the response).
  if (p.data.parts.some((x) => !x.fileId && !x.upload)) return { ok: false, error: "Every part needs its picture." };
  const prefix = `${await artworkShareDir(e.r)}/`;
  if (p.data.parts.some((x) => x.upload && !x.upload.key.startsWith(prefix))) return { ok: false, error: "A file does not belong to this order. Add it again." };
  const old = await withTx(async (tx) => {
    const gone: { provider: string; key: string }[] = [];
    const parts: { name: string; fileId: string | null; scale?: number; rotate?: number; x?: number; y?: number }[] = [];
    for (const { upload, ...x } of p.data.parts) {
      if (!upload) { parts.push(x); continue; }
      gone.push(...await tx.delete(schema.requestFile).where(and(eq(schema.requestFile.requestId, e.r.id), eq(schema.requestFile.scope, "artwork_part"), eq(schema.requestFile.part, x.name)))
        .returning({ provider: schema.requestFile.provider, key: schema.requestFile.key }));
      const [row] = await tx.insert(schema.requestFile).values({
        requestId: e.r.id, scope: "artwork_part", part: x.name, rev: e.r.rev, provider: upload.provider, key: upload.key, name: upload.name, mime: upload.mime, size: upload.size, shareRoot: upload.shareRoot ?? null, uploadedBy: e.s.user.id,
      }).returning({ id: schema.requestFile.id });
      parts.push({ ...x, fileId: row.id });
    }
    const row = { ...p.data.header, instructions: p.data.instructions ?? [], notesLayout: p.data.notesLayout ?? {}, updatedBy: e.s.user.id };
    await tx.insert(schema.orderArtwork).values({ requestId: e.r.id, ...row })
      .onConflictDoUpdate({ target: schema.orderArtwork.requestId, set: { ...row, updatedAt: new Date() } });
    // The parts as they are now, in print order.
    await tx.delete(schema.orderArtworkPart).where(eq(schema.orderArtworkPart.requestId, e.r.id));
    if (parts.length) {
      await tx.insert(schema.orderArtworkPart).values(parts.map((x, position) => ({
        requestId: e.r.id, position, name: x.name, fileId: x.fileId, scale: x.scale ?? null, rotate: x.rotate || null, x: x.x ?? null, y: x.y ?? null,
      })));
    }
    return gone;
  });
  after(() => Promise.all(old.map((o) => storageFor(o.provider as ProviderName).delete(o.key).catch(() => {}))));
  refresh();
  return { ok: true };
}
