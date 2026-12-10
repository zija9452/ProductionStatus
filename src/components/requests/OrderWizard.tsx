"use client";

import Link from "next/link";
import { SendingOverlay } from "./SendingOverlay";
import { useRouter } from "next/navigation";
import { Fragment, useEffect, useRef, useState, useTransition } from "react";
import { createRequestUpload, submitOrderRequest } from "@/app/(portal)/portal/[tab]/actions";
import { adminOrderUpload, adminSubmitOrder } from "@/app/(staff)/app/new-order/actions";
import { Button, buttonClass } from "@/components/ui/Button";
import { ErrorBox, Field, FieldGroup, Input, Note, Select } from "@/components/ui/Field";
import { FilterChips, SearchBox } from "@/components/ui/ListControls";
import { OldTag, Pill } from "@/components/ui/Pill";
import { categorySizes, colorLabel, OLD_DESIGN, ORDER_MSG, ORDER_STEPS, pickName, sheetPerArticle, validateOrderStep, type OldDesignProduct, type OldFile, type OrderDraft, type OrderKind, type OriginalFile, type Pick } from "@/lib/domain/order";
import { colorsTable, orderedSizes, sheetSizes, totalPieces, type Sheet as SheetData } from "@/lib/domain/sheet";
import type { ApprovedMockup } from "@/lib/requests/queries";
import { fabricLabel, type FabricChoice } from "@/lib/domain/products";
import { OldDesignDialog } from "./OldDesignDialog";
import { ImageViewer } from "@/components/ui/ImageViewer";
import { HoldMark } from "@/components/ui/HoldMark";
import { ZoomButton } from "@/components/ui/ZoomButton";
import { Stepper } from "./parts";
import { readOrderSheet } from "./read-sheet";
import { uploadToTarget } from "./uploads";
import { SheetForm } from "./SheetForm";
import { previewEstimate } from "@/app/estimate-actions";
import { EstimateNote, EstimateTable } from "@/components/ui/EstimateTable";
import type { Estimate } from "@/lib/domain/estimate";
import { heldName, heldTitle, isCfEntry } from "@/lib/domain/shortfall";

type Sheet = Pick["sheets"][number];

// Admin's drafts for a customer are kept apart from the customer's own (owner 2026-11-14).
const storageKey = (customerId: string, admin = false) => `${admin ? "jns-admin-order-draft" : "jns-order-draft"}:${customerId}`;

/** Admin's own fields on "+ Add Order" (owner 2026-11-14). */
type AdminExtra = { neededBy: string; compensation: "none" | "redo" | "missing" | "discounted"; discountType: "percentage" | "flat"; discount: string };
const COMPENSATIONS = [["none", "None"], ["redo", "Redo"], ["missing", "Missing"], ["discounted", "Discounted"]] as const;
const newDraft = (): OrderDraft => ({ id: crypto.randomUUID(), kind: null, picks: [], rush: false, notes: "" });

type Saved = { draft: OrderDraft; step: number };
function loadSaved(customerId: string, preselect?: string, admin = false): Saved {
  if (!preselect) {
    try {
      const raw = localStorage.getItem(storageKey(customerId, admin));
      if (raw) {
        const s = JSON.parse(raw) as Saved;
        // A draft saved with "Sizes only" (removed 2026-10-28) starts that sheet again.
        // Saved before 2026-11-06: every article gets its own sheet.
        // Saved before 2026-11-10 (a deadline date, no Rush/Normal): Normal.
        const picks = (s.draft?.picks ?? []).map((p) => sheetPerArticle({ ...p, sheets: p.sheets.map((x) => (x.mode === "sizes" ? { no: x.no, mode: "sheet" as const, sheet: null } : x)) }));
        // A draft from before notes per article (owner 2026-11-12): its one note goes to the first article.
        const oldNote = s.draft?.notes?.trim();
        if (oldNote && picks[0]?.categories[0] && !picks[0].categories[0].orderNote) picks[0] = { ...picks[0], categories: [{ ...picks[0].categories[0], orderNote: oldNote }, ...picks[0].categories.slice(1)] };
        const draft = { ...s.draft, rush: !!s.draft?.rush, notes: "", picks };
        // A saved draft opens on "Choose mockups" at most (owner 2026-11-06: opening mid-way looked like a missing step).
        if (s.draft?.id) return { draft, step: Math.min(Math.max(s.step ?? 0, 0), 1) };
      }
    } catch { /* start fresh */ }
  }
  return { draft: newDraft(), step: 0 };
}

/** Article tiles shown before "Show more" (newest first). */
const TILE_PAGE = 30;

const plural = (n: number, what: string) => `${n} ${what}${n === 1 ? "" : "s"}`;

/** A mockup's pick with all its approved articles, or only `itemIds`; each article starts with `fabric` (the last order's). */
const newPick = (m: ApprovedMockup, itemIds?: string[], fabric = ""): Pick => ({
  code: m.code,
  categories: m.categories.filter((c) => !itemIds || itemIds.includes(c.itemId)).map((c) => ({ itemId: c.itemId, categoryName: c.categoryName, label: c.label, fabric, sheetNo: 1 })),
  sheets: [{ no: 1, mode: "sheet", sheet: null }],
});

/** Prototype `.szchips`. */
export const SizeChips = ({ sizes }: { sizes: Record<string, number> }) => (
  <div className="flex flex-wrap gap-1.5">
    {orderedSizes(sizes).map(([k, v]) => (
      <span key={k} className="rounded-md border border-line bg-surface px-2.5 py-1 font-mono text-[13px] font-medium">{k} <b>{v}</b></span>
    ))}
  </div>
);

/** The customer's Colors sheet under their order sheet (owner 2026-11-10), when they filled it. */
export function Colors({ sheet }: { sheet?: SheetData | null }) {
  if (!sheet?.colors?.length) return null;
  return <div className="mt-3 flex flex-col gap-1.5"><b className="text-xs">Colors</b><SheetPreview sheet={colorsTable(sheet.colors)} /></div>;
}

/** First rows of a parsed sheet (prototype `sheetTable`): the file's own cells when it has them (`exact`), headings as typed. */
export function SheetPreview({ sheet, max = 10, marks }: {
  sheet: { headers: string[]; rows: Record<string, string>[]; exact?: SheetData["exact"] }; max?: number;
  /** Staff (owner 2026-11-06): pieces of each row out in a shortfall; a row all out is struck. */
  marks?: ({ codes: string[]; n: number; of: number } | null)[];
}) {
  // 10 rows at a time, "Load more" for the next 10 (owner 2026-11-06).
  const [n, setN] = useState(max);
  const left = sheet.rows.length - n;
  const ex = sheet.exact;
  const heads = ex ? ex.headers : sheet.headers;
  const cells = (r: Record<string, string>, i: number) => (ex ? ex.rows[i] ?? [] : sheet.headers.map((h) => r[h] ?? ""));
  // A sheet in parts (owner 2026-11-11): each part's title and heading row where the file has them; not numbered.
  const span = heads.length + (marks ? 1 : 0);
  const titleRow = (t: string[], key: string) => (
    <tr key={key}><td colSpan={span + 1} className="border-b border-line bg-ok-soft px-3 py-1.5 text-center font-bold uppercase">
      {[...new Set(t.map((x) => x.trim()).filter(Boolean))].join(" · ")}</td></tr>
  );
  const headRow = (h: string[], key: string) => (
    <tr key={key}><td className="border-b border-line px-3 py-2" />{h.map((x, j) => <td key={j} className="min-w-[96px] border-b border-line px-4 py-2 font-bold whitespace-pre text-bad">{x}</td>)}{marks && <td className="border-b border-line" />}</tr>
  );
  const partRows = (at: number) => (ex?.sections ?? []).filter((x) => x.at === at).flatMap((x, k) => [
    ...(x.title ? [titleRow(x.title, `t${at}-${k}`)] : []), ...(x.header ? [headRow(x.header, `h${at}-${k}`)] : []),
  ]);
  return (
    <div className="flex flex-col gap-1.5">
      <div className="overflow-x-auto pb-2">
        <table className="w-full border-collapse text-xs">
          <thead>{ex?.top && titleRow(ex.top, "top")}<tr>
            <th className="border-b border-line px-3 py-2 text-left font-bold text-muted">#</th>
            {heads.map((h, j) => <th key={j} className={`min-w-[96px] border-b border-line px-4 py-2 text-left font-bold ${ex ? "whitespace-pre" : "whitespace-nowrap uppercase"}`}>{h}</th>)}
            {marks && <th className="border-b border-line px-3 py-2 text-left font-bold text-bad uppercase">{heldTitle(marks.flatMap((m) => m?.codes ?? []))}</th>}
          </tr></thead>
          <tbody>{sheet.rows.slice(0, n).map((r, i) => {
            const m = marks?.[i];
            const all = !!m && m.n >= m.of;
            return (
              <Fragment key={i}>{partRows(i)}
              <tr className={m ? (m.codes.every(isCfEntry) ? "bg-warn-soft/60" : "bg-bad-soft/60") : ""}>
                <td className="border-b border-line px-3 py-2 text-muted tabular-nums">{i + 1}</td>
                {cells(r, i).map((v, j) => <td key={j} className={`min-w-[96px] border-b border-line px-4 py-2 whitespace-pre ${all ? "text-muted line-through" : ""}`}>{v}</td>)}
                {marks && <td className="border-b border-line px-3 py-2 text-[11px] font-semibold whitespace-nowrap text-bad">
                  {m ? `${all ? "" : `${m.n} of ${m.of} · `}→ ${m.codes.map(heldName).join(", ")}` : ""}</td>}
              </tr>
              </Fragment>
            );
          })}{left <= 0 && partRows(sheet.rows.length)}</tbody>
        </table>
      </div>
      {left > 0 && (
        <button type="button" onClick={() => setN(n + max)} className="w-fit cursor-pointer border-0 bg-transparent p-0 text-xs font-semibold text-accent hover:underline">
          Load more ({left} more row{left > 1 ? "s" : ""})
        </button>
      )}
    </div>
  );
}

/** Prototype order wizard: 1 Order type · 2 Choose mockups · 3 Fabric & order sheet · 4 Review. */
export default function OrderWizard({ customerId, mockups, fabrics, hasTerms, preselect, products = [], lastFabric = "", admin = false }: {
  customerId: string; mockups: ApprovedMockup[]; fabrics: FabricChoice[]; hasTerms: boolean; preselect?: string;
  /** Admin's "+ Add Order" for this customer (owner 2026-11-14): no terms tick, plus deadline and compensation. */
  admin?: boolean;
  /** The customer's last order's fabric (still offered), which every new article starts with (owner 2026-11-10). */
  lastFabric?: string;
  /** Offered products, for an old design's category → article → style (owner 2026-10-28; style 2026-11-24). */
  products?: OldDesignProduct[];
}) {
  const router = useRouter();
  /** The chosen fabric is its label, "Polyzone 160 GSM" (owner 2026-11-25: one name may have several GSMs). */
  const fabricText = (label: string) => label;
  const createUpload: typeof createRequestUpload = admin ? (i) => adminOrderUpload(customerId, i) : createRequestUpload;
  const home = admin ? "/app/orders" : "/portal/order";
  const [extra, setExtra] = useState<AdminExtra>({ neededBy: "", compensation: "none", discountType: "percentage", discount: "" });
  const [initial] = useState(() => {
    const s = loadSaved(customerId, preselect, admin);
    const m = preselect ? mockups.find((x) => x.code === preselect) : undefined;
    // From an MR page (owner 2026-11-06): its approved articles come ticked on "Choose mockups", to untick any not wanted.
    return m ? { draft: { ...s.draft, kind: "new" as const, picks: [newPick(m, undefined, lastFabric)] }, step: 1 } : s;
  });
  const [d, setD] = useState<OrderDraft>(initial.draft);
  const [step, setStep] = useState(initial.step);
  const [error, setError] = useState("");
  // A Continue was refused on the sheet step: mistakes show under their own fields from now on.
  const [tried, setTried] = useState(false);
  // Review: the article whose sizes sheet is open.
  const [openRows, setOpenRows] = useState<string | null>(null);
  // Owner 2026-12-09: the Review step shows the estimate from the customer's price list (the server works it out).
  const [est, setEstimate] = useState<{ for: OrderDraft; e?: Estimate; error?: string } | null>(null);
  // Only the answer for the order as it is now (an older one shows as loading).
  const estimate = est?.for === d ? est : null;
  useEffect(() => {
    if (step !== 3 || !d.kind) return;
    let live = true;
    previewEstimate({ customerId: admin ? customerId : undefined, draft: { id: d.id, kind: d.kind, rush: d.rush, picks: d.picks } })
      .then((r) => live && setEstimate(r.ok ? { for: d, e: r.data } : { for: d, error: r.error }))
      .catch(() => live && setEstimate({ for: d, error: "The prices could not be loaded." }));
    return () => { live = false; };
  }, [step, d, admin, customerId]);
  const [tc, setTc] = useState(false);
  const [reading, setReading] = useState<string | null>(null);
  const [submitting, start] = useTransition();
  const byCode = new Map(mockups.map((m) => [m.code, m]));

  useEffect(() => {
    try { localStorage.setItem(storageKey(customerId, admin), JSON.stringify({ draft: d, step } satisfies Saved)); } catch { /* ignore */ }
  }, [customerId, d, step, admin]);

  const list = d.kind === "addon" ? mockups.filter((m) => m.deliveredIn.length) : mockups;
  // Old designs (owner 2026-10-28): articles from before the portal, added with their pictures.
  const [oldOpen, setOldOpen] = useState(false);
  // An article's pictures opened big (owner 2026-11-06: zoom in to see which one it is).
  const [viewing, setViewing] = useState<{ src: string; name: string }[] | null>(null);
  const [oldPreviews, setOldPreviews] = useState<Record<string, string>>({});
  const oldPick = d.picks.find((p) => p.code === OLD_DESIGN);
  function addOld(a: { team: string; categoryId: string; categoryName: string; style: string; note: string; files: OldFile[] }, previews: Record<string, string>) {
    setOldPreviews((x) => ({ ...x, ...previews }));
    const cat = { itemId: crypto.randomUUID(), categoryName: a.categoryName, label: `${a.categoryName} · ${a.style}`, fabric: lastFabric, sheetNo: 1, categoryId: a.categoryId, files: a.files, note: a.note, team: a.team, style: a.style };
    setD((x) => (x.picks.some((p) => p.code === OLD_DESIGN)
      ? { ...x, picks: x.picks.map((p) => (p.code === OLD_DESIGN ? { ...p, categories: [...p.categories, cat] } : p)) }
      : { ...x, picks: [...x.picks, { code: OLD_DESIGN, categories: [cat], sheets: [{ no: 1, mode: "sheet", sheet: null }] }] }));
  }
  const removeOld = (itemId: string) => setD((x) => ({
    ...x,
    picks: x.picks.flatMap((p) => (p.code !== OLD_DESIGN ? [p] : p.categories.length > 1 ? [{ ...p, categories: p.categories.filter((c) => c.itemId !== itemId) }] : [])),
  }));
  /** An old design pick's teams ("Lahore Lions, Karachi Kings"), its heading on the sheet and review steps. */
  const oldTeams = (p: Pick) => [...new Set(p.categories.map((c) => c.team?.trim()).filter(Boolean))].join(", ") || "Old design";
  const oldThumb = (c: Pick["categories"][number]) => c.files?.map((f) => oldPreviews[f.id]).find(Boolean);
  const approvedN = mockups.reduce((n, m) => n + m.categories.length, 0);
  const deliveredN = mockups.reduce((n, m) => n + m.categories.filter((c) => c.deliveredIn.length).length, 0);
  // One tile per approved article (owner 2026-10-28); Add-on: only articles already delivered.
  const allTiles = list.flatMap((m) => m.categories.filter((c) => d.kind !== "addon" || c.deliveredIn.length).map((c) => ({ m, c })));
  // Which articles are ordered already and which not yet (owner 2026-11-11): chips over the tiles, New order only.
  const wasOrdered = (c: ApprovedMockup["categories"][number]) => c.orderedIn.length + c.deliveredIn.length > 0;
  const [shown, setShown] = useState<"all" | "not" | "ordered">("all");
  const orderedTilesN = allTiles.filter(({ c }) => wasOrdered(c)).length;
  const tiles = d.kind === "addon" || shown === "all" ? allTiles : allTiles.filter(({ c }) => wasOrdered(c) === (shown === "ordered"));
  // Search (owner 2026-10-28: hundreds of mockups): team / mockup name, MR number, product (Jersey, Round Neck…); every
  // word must match. Not the article number (owner 2026-12-07: every mockup has an Article 1 / #1, so it found them all). Without a search only the newest TILE_PAGE show, more on "Show more".
  const [q, setQ] = useState(() => (preselect && mockups.some((x) => x.code === preselect) ? preselect : ""));
  const [shownN, setShownN] = useState(TILE_PAGE);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const found = words.length
    ? tiles.filter(({ m, c }) => {
      const text = [m.code, m.title, c.itemName, c.categoryName].join(" ").toLowerCase();
      return words.every((w) => text.includes(w));
    })
    : tiles;
  const visible = words.length ? found : found.slice(0, shownN);
  const pickedN = d.picks.reduce((n, p) => n + p.categories.length, 0);
  /** Adds or takes out one article (kept in the mockup's order); its mockup's pick goes when it has none left. */
  const toggleArticle = (m: ApprovedMockup, itemId: string) => setD((x) => {
    const pk = x.picks.find((p) => p.code === m.code);
    if (!pk) return { ...x, picks: [...x.picks, newPick(m, [itemId], lastFabric)] };
    const has = pk.categories.some((c) => c.itemId === itemId);
    const cats = has ? pk.categories.filter((c) => c.itemId !== itemId)
      : m.categories.filter((c) => c.itemId === itemId || pk.categories.some((y) => y.itemId === c.itemId))
        .map((c) => pk.categories.find((y) => y.itemId === c.itemId) ?? newPick(m, [itemId], lastFabric).categories[0]);
    return { ...x, picks: cats.length ? x.picks.map((p) => (p.code === m.code ? { ...p, categories: cats } : p)) : x.picks.filter((p) => p.code !== m.code) };
  });
  /**
   * Takes one article out of the order on the sheet step (owner 2026-12-09: a mockup picked by mistake); its mockup goes
   * when it has none left, and with no article left the customer is back on "Choose mockups".
   */
  const removeArticle = (code: string, itemId: string, name: string) => {
    if (!window.confirm(`Remove ${name} from this order? Its fabric and sizes will be removed.`)) return;
    const picks = d.picks.flatMap((p) => {
      if (p.code !== code) return [p];
      const categories = p.categories.filter((c) => c.itemId !== itemId);
      return categories.length ? [sheetPerArticle({ ...p, categories })] : [];
    });
    setD((x) => ({ ...x, picks }));
    setError("");
    if (!picks.length) setStep(1);
  };
  const setPick = (code: string, fn: (p: Pick) => Pick) => setD((x) => ({ ...x, picks: x.picks.map((p) => (p.code === code ? fn(p) : p)) }));
  const setSheet = (code: string, no: number, s: Sheet) => setPick(code, (p) => ({ ...p, sheets: p.sheets.map((x) => (x.no === no ? s : x)) }));
  /** An article's picture: its approved mockup picture, or an old design's first picture. */
  /** The article's own name without the product it starts with ("Jersey · Crew Neck Jersey #1" → "Crew Neck Jersey #1"). */
  const ownName = (c: Pick["categories"][number]) => {
    const label = (c.label ?? "").trim();
    const own = label.startsWith(`${c.categoryName} · `) ? label.slice(c.categoryName.length + 3).trim() : label;
    return own && own !== c.categoryName ? own : "";
  };
  /** Every picture of an article, for the big view. */
  const articlePics = (p: Pick, c: Pick["categories"][number]): { src: string; name: string }[] => {
    if (p.code === OLD_DESIGN) return (c.files ?? []).flatMap((f) => (oldPreviews[f.id] ? [{ src: oldPreviews[f.id], name: f.name }] : []));
    const m = byCode.get(p.code);
    const img = m?.categories.find((x) => x.itemId === c.itemId)?.image;
    const own = m?.categories.find((x) => x.itemId === c.itemId);
    return (img ? [img] : own?.status === "pending" || m?.categories.some((x) => x.image) ? [] : m?.images ?? []).map((x) => ({ src: x.url, name: x.name }));
  };
  /**
   * This article's own mistake on the sheet step, from the same rules (validateOrderStep on just this article), without
   * the "MR-1001: " in front; and whether it is about the fabric (shown under the fabric) or the sizes.
   */
  const articleError = (p: Pick, c: Pick["categories"][number]) => {
    if (!tried) return null;
    const e = validateOrderStep({ ...d, picks: [{ ...p, categories: [c] }] }, 2).replace(/^[^:]+:\s*/, "");
    return e ? { text: e.charAt(0).toUpperCase() + e.slice(1), fabric: !c.fabric } : null;
  };
  /** The article's design is not approved yet (014): its part will wait on hold. */
  const isPending = (p: Pick, c: Pick["categories"][number]) => byCode.get(p.code)?.categories.find((x) => x.itemId === c.itemId)?.status === "pending";
  /** The article's number in its MR (none for an old design). */
  const articleNo = (p: Pick, c: Pick["categories"][number]) => byCode.get(p.code)?.categories.find((x) => x.itemId === c.itemId)?.n;
  /** The article's category first (owner 2026-12-09): "Baseball · Jersey", as two products may share a name. */
  const withGroup = (p: Pick, c: Pick["categories"][number], name: string) => {
    const g = byCode.get(p.code)?.categories.find((x) => x.itemId === c.itemId)?.group;
    return g ? `${g} · ${name}` : name;
  };
  const articlePic = (p: Pick, c: Pick["categories"][number]) =>
    p.code === OLD_DESIGN ? oldThumb(c) : byCode.get(p.code)?.categories.find((x) => x.itemId === c.itemId)?.image?.url;

  async function upload(code: string, no: number, file: File) {
    setError("");
    setReading(`${code}-${no}`);
    const r = await readOrderSheet(file);
    if ("error" in r) { setReading(null); return setError(r.error); }
    // The Excel itself is kept too, as the customer sent it (owner 2026-11-06): proof, and nothing lost in reading.
    const mime = file.type || "application/octet-stream";
    const t = await createUpload({ requestId: d.id, folder: "sheets", fileName: file.name, mime, size: file.size }).catch(() => null);
    let original: OriginalFile | undefined;
    if (t?.ok) {
      try {
        await uploadToTarget(t.data!, file, () => {});
        original = { id: crypto.randomUUID(), provider: t.data!.provider as OriginalFile["provider"], key: t.data!.key, name: file.name, mime, size: file.size };
      } catch { /* the rows are read; the copy of the file is a bonus */ }
    }
    setReading(null);
    setSheet(code, no, { no, mode: "sheet", sheet: r, fileName: file.name, original });
  }

  function next() {
    const e = validateOrderStep(d, step) || (step === 2 ? extraError() : "");
    setError(e);
    if (e) {
      // The sheet step (owner 2026-11-06): each mistake shows under its own field; go to the first one.
      if (step === 2) {
        setTried(true);
        requestAnimationFrame(() => document.querySelector("[data-field-error]")?.scrollIntoView({ behavior: "smooth", block: "center" }));
      }
      return;
    }
    // Every article has its own order sheet (owner 2026-11-06).
    if (step === 1) setD((x) => ({ ...x, picks: x.picks.map(sheetPerArticle) }));
    setStep(step + 1);
  }

  /** Admin's fields (owner 2026-11-14): a discount needs its amount; a percentage is 100 at most. */
  const extraError = () => {
    if (!admin || extra.compensation !== "discounted") return "";
    const n = Number(extra.discount);
    if (!extra.discount.trim() || !(n > 0)) return "Write the discount.";
    if (extra.discountType === "percentage" && n > 100) return "A percentage discount can't be more than 100.";
    return "";
  };

  function submit() {
    const e = validateOrderStep(d, 3, admin || tc) || extraError();
    setError(e);
    // Owner 2026-12-09: the terms mistake is shown at the checkbox: bring it into view.
    if (e === ORDER_MSG.terms) document.getElementById("order-terms")?.scrollIntoView({ behavior: "smooth", block: "center" });
    if (e) return;
    start(async () => {
      const disc = extra.compensation === "discounted";
      const r = admin
        ? await adminSubmitOrder({ ...d, customerId, neededBy: extra.neededBy || null, compensation: extra.compensation,
          discountType: disc ? extra.discountType : null, discount: disc ? Number(extra.discount) : null })
        : await submitOrderRequest({ ...d, termsAccepted: tc });
      if (!r.ok) return setError(r.error);
      // The form empties only after the request's page has opened (see the effect below), so no empty form shows
      // meanwhile; the transition keeps the loader up until then.
      try { localStorage.removeItem(storageKey(customerId, admin)); } catch { /* ignore */ }
      sent.current = true;
      router.push(admin ? "/app/orders" : `/portal/order/${r.data!.code}`);
    });
  }

  // Next keeps this page alive in the background; once the sent request's page replaced it (this effect's cleanup),
  // the form starts over for the next request.
  const sent = useRef(false);
  const reset = useRef(startOver);
  useEffect(() => { reset.current = startOver; });
  useEffect(() => () => { if (sent.current) { sent.current = false; reset.current(); } }, []);

  /** A new empty draft after submit or cancel: Next keeps this page alive in the background, so its state is reset too. */
  function startOver() {
    try { localStorage.removeItem(storageKey(customerId, admin)); } catch { /* ignore */ }
    setD(newDraft());
    setStep(0);
    setTc(false);
    setExtra({ neededBy: "", compensation: "none", discountType: "percentage", discount: "" });
    setError("");
  }

  function cancel() {
    startOver();
    router.push(home);
  }

  /** A link-looking button (owner 2026-11-06: one main button per article, the rest are quiet links). */
  const linkBtn = "cursor-pointer border-0 bg-transparent p-0 text-[13px] font-semibold text-accent hover:underline";
  /** Is this sheet filled (at least one piece)? */
  const ready = (s: Sheet | undefined) => !!s && totalPieces(sheetSizes(s)) > 0;

  /**
   * An article's players and sizes (owner 2026-11-06): one "Upload Excel" button, or "fill it online"; once filled,
   * the pieces with Replace / Remove. The template and the rules are said once at the top, not per article.
   */
  const sheetBox = (p: Pick, s: Sheet) => {
    const sizes = sheetSizes(s);
    const tot = totalPieces(sizes);
    const byForm = s.mode === "sheet" && s.entry === "form";
    const switchTo = (k: "form" | "upload") => {
      if ((k === "form") === byForm) return;
      if (s.mode === "sheet" && s.sheet?.rows.length && !window.confirm("Start again? What is in this sheet will be removed.")) return;
      setSheet(p.code, s.no, k === "form" ? { no: s.no, mode: "sheet", entry: "form", sheet: null, fileName: "Filled online" } : { no: s.no, mode: "sheet", sheet: null });
    };
    const fileInput = (label?: string) => (
      <input type="file" accept=".xlsx" aria-label={label} className="sr-only"
        onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ""; if (f) upload(p.code, s.no, f); }} />
    );
    if (byForm) {
      return (
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs text-muted">One row per player. Several pieces of one size without names: one row with their Qty.</span>
            <button type="button" className={linkBtn} onClick={() => switchTo("upload")}>Upload Excel instead</button>
          </div>
          <SheetForm label={`${p.code} sheet ${s.no}`} sheet={s.mode === "sheet" ? s.sheet : null} total={tot}
            onChange={(sheet) => setSheet(p.code, s.no, { no: s.no, mode: "sheet", entry: "form", sheet, fileName: "Filled online" })} />
        </div>
      );
    }
    if (s.mode === "sheet" && s.sheet) {
      // The uploaded file as one compact card (owner 2026-11-06): its name and pieces, Replace and Remove right beside it.
      return (
        <div className="w-fit max-w-full border border-line bg-sunken/40">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2">
            <svg viewBox="0 0 24 24" aria-hidden className="size-6 flex-none text-ok" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
              <path d="M14 3H6v18h12V7l-4-4zM14 3v4h4M9 13l2 2 4-4" />
            </svg>
            <span className="flex min-w-0 flex-col">
              <b className="truncate text-sm">{s.fileName}</b>
              <span className="text-xs text-muted">{tot} pieces · {s.sheet.rows.length} rows</span>
            </span>
            <span className="flex items-center gap-1.5">
              <label className={buttonClass("default", true, "cursor-pointer")}>Replace{fileInput()}</label>
              <button type="button" aria-label="Remove file" title="Remove file" className={buttonClass("default", true)}
                onClick={() => setSheet(p.code, s.no, { no: s.no, mode: "sheet", sheet: null })}>✕</button>
            </span>
          </div>
          <details className="border-t border-line">
            <summary className="cursor-pointer px-3 py-1.5 text-xs font-semibold text-accent">Preview</summary>
            <div className="bg-surface p-2"><SheetPreview sheet={s.sheet} /><Colors sheet={s.sheet} /></div>
          </details>
        </div>
      );
    }
    return (
      <div className="flex flex-wrap items-center gap-2.5">
        <label className={buttonClass("primary", true, "cursor-pointer rounded-none!")}>
          {reading === `${p.code}-${s.no}` ? "Reading…" : "⬆ Upload Excel"}
          {fileInput(`Upload order sheet ${p.code} ${s.no}`)}
        </label>
        <span className="text-xs text-muted">or</span>
        <button type="button" className={linkBtn} onClick={() => switchTo("form")}>fill it manually</button>
      </div>
    );
  };

  /** Admin only (owner 2026-11-14): the deadline date and the compensation, under the priority. */
  const exErr = error ? extraError() : "";
  const adminFields = (
    <div className="flex flex-wrap items-start gap-3">
      <div className="w-[200px] max-sm:w-full">
        <Field label="Deadline" optional>
          <Input type="date" value={extra.neededBy} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setExtra((x) => ({ ...x, neededBy: e.target.value }))} />
        </Field>
      </div>
      <div className="w-[200px] max-sm:w-full">
        <Field label="Compensation">
          <Select value={extra.compensation} onChange={(e) => setExtra((x) => ({ ...x, compensation: e.target.value as AdminExtra["compensation"], discount: "" }))}>
            {COMPENSATIONS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}
          </Select>
        </Field>
      </div>
      {extra.compensation === "discounted" && <>
        <FieldGroup label="Discount type">
          <FilterChips value={extra.discountType} onChange={(k) => setExtra((x) => ({ ...x, discountType: k }))}
            options={[{ key: "percentage" as const, label: "Percentage" }, { key: "flat" as const, label: "Flat Amount" }]} />
        </FieldGroup>
        <div className="w-[160px] max-sm:w-full">
          <Field label={extra.discountType === "percentage" ? "Discount %" : "Discount"}>
            <Input type="number" min={0} max={extra.discountType === "percentage" ? 100 : undefined} step="0.01" inputMode="decimal" value={extra.discount}
              aria-invalid={!!exErr} className={exErr ? "!border-bad" : ""} onChange={(e) => setExtra((x) => ({ ...x, discount: e.target.value }))} />
          </Field>
          {exErr && <div className="mt-1"><ErrorBox>{exErr}</ErrorBox></div>}
        </div>
      </>}
    </div>
  );

  return (
    <>
      {submitting && <SendingOverlay />}
      {/* "New order request" is in the top bar; no "Draft saved" anywhere (owner 2026-11-06). */}
      {d.kind === "addon" && <span className="text-xs text-muted">Add-on</span>}
      <Stepper steps={ORDER_STEPS} current={step} />
      {/* The terms mistake shows under its own checkbox (owner 2026-12-09), not here. */}
      {error && !(step === 2 && tried) && error !== ORDER_MSG.terms && <ErrorBox>{error}</ErrorBox>}

      {step === 0 && (
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3.5">
          {([["new", "+", "New order", "Start a fresh order from any article you have approved.", plural(approvedN, "approved article")],
             ["addon", "↻", "Add-on", "Extra pieces for an order we already delivered. Same design, more players.", plural(deliveredN, "delivered article")]] as const)
            .map(([k, ico, title, text, cnt]) => (
              <button key={k} type="button" onClick={() => { setD((x) => ({ ...x, kind: k as OrderKind, picks: x.kind === k ? x.picks : [] })); setError(""); setStep(1); }}
                className="flex cursor-pointer flex-col items-start gap-2 rounded-xl border-[1.5px] border-line bg-surface p-6 text-left font-normal text-muted hover:border-brand hover:shadow-[0_8px_22px_rgba(35,31,32,.10)]">
                <span className="grid size-[46px] place-items-center rounded-xl bg-gradient-to-br from-brand to-brand2 text-2xl font-bold text-brand-ink">{ico}</span>
                <b className="font-display text-[26px] uppercase tracking-[.02em] text-ink">{title}</b>
                <span>{text}</span>
                <span className="font-mono text-xs font-semibold text-accent">{cnt}</span>
              </button>
            ))}
        </div>
      )}

      {viewing && <ImageViewer images={viewing} onClose={() => setViewing(null)} />}
      {oldOpen && <OldDesignDialog draftId={d.id} products={products} upload={createUpload} onAdd={addOld} onClose={() => setOldOpen(false)} />}
      {step === 1 && (
        <>
          {allTiles.length === 0
            ? <Note>{d.kind === "addon" ? "No delivered orders here yet." : "No approved mockups yet."} For a design we made before, use <b>+ Old design</b>.</Note>
            : <Note>Select one or more articles. {d.kind === "addon" ? "Only articles from delivered orders are shown." : "Every article you have approved, including ones used for add-ons."} A design we made before that is not here: <b>+ Old design</b> (first box).</Note>}
          {allTiles.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-3">
                <div className="min-w-[220px] flex-1"><SearchBox value={q} onChange={setQ} placeholder="Search by team, mockup no. or product…" /></div>
              </div>
              {d.kind !== "addon" && orderedTilesN > 0 && (
                <FilterChips value={shown} onChange={(k) => { setShown(k); setShownN(TILE_PAGE); }} options={[
                  { key: "all", label: "All" },
                  { key: "not", label: "Not ordered yet" },
                  { key: "ordered", label: "Already ordered" },
                ]} />
              )}
              {words.length > 0 && !found.length && <span className="text-sm text-muted">Nothing found for “{q.trim()}”.</span>}
              {!words.length && !tiles.length && <span className="text-sm text-muted">{shown === "not" ? "Every article here is ordered already." : "Nothing ordered yet."}</span>}
            </div>
          )}
          <div className="grid grid-cols-[repeat(auto-fill,minmax(340px,1fr))] gap-3 max-sm:grid-cols-1">
            {/* Old design first (owner 2026-10-28), then its added articles, then the approved ones. */}
            <button type="button" onClick={() => setOldOpen(true)}
              className="flex min-h-[140px] cursor-pointer flex-col items-center justify-center gap-1 rounded-sm border-[1.5px] border-dashed border-line bg-surface p-1.5 text-center font-normal text-muted hover:border-muted hover:text-ink">
              <b className="text-2xl leading-none">+</b>
              <b>Old design</b>
              <span className="text-xs">A design we made before that is not here</span>
            </button>
            {oldPick?.categories.map((c) => (
              <div key={c.itemId} className="relative grid grid-cols-[7fr_3fr] items-start gap-2.5 overflow-hidden rounded-sm border-[1.5px] border-brand bg-surface p-0 shadow-[0_0_0_3px_var(--accent-soft)]">
                <button type="button" aria-label={`Remove old design ${c.categoryName}`} onClick={() => removeOld(c.itemId)}
                  className="absolute top-1.5 right-1.5 z-[1] grid size-[26px] cursor-pointer place-items-center rounded-full bg-brand font-bold text-brand-ink">✕</button>
                <span className="block aspect-square overflow-hidden bg-sunken">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local preview */}
                  {oldThumb(c) && <img src={oldThumb(c)} alt="" className="block size-full object-contain" />}
                </span>
                <span className="flex min-w-0 flex-col gap-1 py-2 pr-2">
                  <span className="font-mono text-[11px] text-muted">Old design</span>
                  {c.team && <span className="text-xs break-words text-muted">{c.team}</span>}
                  <b className="text-sm">{c.categoryName}</b>
                  <span className="text-xs break-words text-muted">{c.files?.length ?? 0} picture{c.files?.length === 1 ? "" : "s"}{c.note ? ` · ${c.note}` : ""}</span>
                </span>
              </div>
            ))}
            {visible.map(({ m, c }) => {
              const on = d.picks.some((p) => p.code === m.code && p.categories.some((y) => y.itemId === c.itemId));
              // Only this article's own picture (owner 2026-11-06: a short with no mockup yet showed the jersey). The MR's
              // pictures only for an older whole-request mockup, whose articles have none of their own.
              const pics = c.image ? [c.image] : c.status === "pending" || m.categories.some((x) => x.image) ? [] : m.images;
              return (
                // The whole tile selects; the 🔍 on the picture opens it big instead (no button inside a button).
                <div key={c.itemId}
                  className={`relative grid grid-cols-[7fr_3fr] items-start gap-2.5 overflow-hidden rounded-sm border-[1.5px] bg-surface ${on ? "border-brand shadow-[0_0_0_3px_var(--accent-soft)]" : "border-line hover:border-muted"}`}>
                  <button type="button" aria-pressed={on} aria-label={`${m.code} · Article ${c.n} · ${c.label}`}
                    onClick={() => toggleArticle(m, c.itemId)} className="absolute inset-0 z-[1] cursor-pointer border-0 bg-transparent p-0" />
                  {on && <span className="pointer-events-none absolute top-1.5 right-1.5 z-[2] grid size-[26px] place-items-center rounded-full bg-brand font-bold text-brand-ink">✓</span>}
                  {/* The main picture big on the left (70%), the details on the right (30%) (owner 2026-11-06). */}
                  <span className="relative block aspect-square overflow-hidden bg-sunken">
                    {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs */}
                    {pics[0] && <img src={pics[0].url} alt={pics[0].name} className="block size-full object-contain" />}
                    {!pics[0] && <span className="absolute inset-x-0 bottom-2 text-center text-xs text-muted">No mockup yet</span>}
                    {c.status === "pending" && <HoldMark />}
                    {pics[0] && <ZoomButton label={`View picture of ${m.code} Article ${c.n}`} onClick={() => setViewing(pics.map((x) => ({ src: x.url, name: x.name })))} />}
                  </span>
                  <span className="pointer-events-none flex min-w-0 flex-col gap-1 pt-9 pb-2 pr-2 text-left">
                    {/* Order (owner 2026-11-06): MR, team name, article, approved. */}
                    <span className="font-mono text-[13px] font-bold">{m.code}</span>
                    <span className="text-xs break-words text-muted">{m.title}<OldTag on={m.oldDesign} /></span>
                    <b className="text-sm">Article {c.n}</b>
                    <span className="text-xs break-words">{c.label}</span>
                    {/* 014: an article still in design can be ordered; its part waits on hold until the customer approves it. */}
                    <span className={`mt-1 w-fit px-[7px] py-px text-[11px] font-semibold ${c.status === "pending" ? "bg-warn-soft text-warn" : "bg-ok-soft text-ok"}`}>{c.status === "pending" ? "⏳ Design pending" : "✓ Approved"}</span>
                    {/* Ordered or not (owner 2026-11-11), so a second order of the same design is never by mistake. */}
                    {c.orderedIn.length > 0 && <span className="text-[11px] font-semibold text-accent">Ordered in {c.orderedIn.join(", ")}</span>}
                    {c.deliveredIn.length > 0 && <span className="text-[11px] font-semibold text-muted">Delivered in {c.deliveredIn.join(", ")}</span>}
                    {!wasOrdered(c) && <span className="text-[11px] text-muted">Not ordered yet</span>}
                  </span>
                </div>
              );
            })}
          </div>
          {!words.length && found.length > shownN && (
            <div><Button onClick={() => setShownN((n) => n + TILE_PAGE)}>Show more ({found.length - shownN} more)</Button></div>
          )}
        </>
      )}

      {step === 2 && (
        <>
          {/* Said once, not per article (owner 2026-11-06). */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-sm text-muted">For every article: choose the fabric and add its sizes (Size and Qty on every row).</span>
            <a href="/Standard_Order_Template.xlsx" download className="text-[13px] font-semibold text-accent hover:underline">⬇ Download Excel template</a>
          </div>
          {d.picks.map((p) => {
            const m = byCode.get(p.code);
            return (
              // The MR (number + team name, no picture) sits above its list, so it does not read as the first article (owner 2026-11-06).
              <section key={p.code} aria-label={pickName(p.code)} className="flex flex-col gap-1.5">
                <h3 className="m-0 flex flex-wrap items-baseline gap-2"><span className="font-mono text-xs font-normal text-muted">{pickName(p.code)}</span>{m?.title ?? oldTeams(p)}</h3>
                {/* Each article in its own box, square corners (owner 2026-11-06). */}
                <div className="flex flex-col gap-3">
                {/* One article, one order sheet (owner 2026-11-06): picture, name + status, fabric, then its players. No choices. */}
                {p.categories.map((c) => {
                  const sheet = p.sheets.find((x) => x.no === c.sheetNo);
                  const ok = !!c.fabric && ready(sheet);
                  return (
                    // As big as on "Choose mockups" (owner 2026-11-06): the picture flush on the left, the rest on the right.
                    <div key={c.itemId} className="grid grid-cols-[240px_minmax(0,1fr)] overflow-hidden border border-line bg-surface max-sm:grid-cols-1">
                      <span className="relative block aspect-square bg-sunken max-sm:aspect-[4/3]">
                        {/* eslint-disable-next-line @next/next/no-img-element -- signed storage URLs / local preview */}
                        {articlePic(p, c) && <img src={articlePic(p, c)} alt="" className="block size-full object-contain" />}
                        {!articlePic(p, c) && <span className="absolute inset-x-0 bottom-2 text-center text-xs text-muted">No mockup yet</span>}
                        {isPending(p, c) && <HoldMark />}
                        {articlePic(p, c) && <ZoomButton label={`View picture of ${c.label ?? c.categoryName}`} onClick={() => setViewing(articlePics(p, c))} />}
                      </span>
                      <div className="flex min-w-0 flex-col gap-3 p-4 max-sm:p-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        {/* Article number + product, and the article's own name (owner 2026-11-06). */}
                        <span className="flex min-w-0 flex-col">
                          {/* Owner 2026-12-09: what is still missing sits right next to the article's name. */}
                          <span className="flex flex-wrap items-center gap-2">
                            <b>{articleNo(p, c) ? `Article ${articleNo(p, c)} · ` : ""}{withGroup(p, c, c.categoryName)}</b>
                            <Pill tone={ok ? "ok" : "new"}>{ok ? "✓ Filled" : !c.fabric && !ready(sheet) ? "Add fabric & sizes" : !c.fabric ? "Add fabric" : "Add sizes"}</Pill>
                          </span>
                          {ownName(c) && <span className="text-xs text-muted">{ownName(c)}</span>}
                          {isPending(p, c) && <span className="text-xs font-semibold text-warn">⏳ On hold until you approve the design</span>}
                        </span>
                        {/* Owner 2026-12-09: take out an article picked by mistake, right here. */}
                        <button type="button" aria-label={`Remove ${c.label ?? c.categoryName} from this order`} title="Remove from this order"
                          className={buttonClass("default", true)} onClick={() => removeArticle(p.code, c.itemId, c.label ?? c.categoryName)}>Remove</button>
                      </div>
                      <div className="flex flex-col gap-3">
                        <div className="flex flex-wrap items-start gap-3">
                        <div className="w-[240px] max-sm:w-full">
                        <Field label="Fabric">
                          <Select aria-label={`${c.label ?? c.categoryName} fabric`} aria-invalid={!!articleError(p, c)?.fabric} value={c.fabric}
                            className={articleError(p, c)?.fabric ? "!border-bad" : ""}
                            onChange={(e) => setPick(p.code, (x) => ({ ...x, categories: x.categories.map((y) => (y.itemId === c.itemId ? { ...y, fabric: e.target.value } : y)) }))}>
                            <option value="">Choose fabric</option>
                            {/* "Polyzone 160 GSM" (owner 2026-11-24); the order keeps the name. */}
                            {fabrics.map((f) => <option key={fabricLabel(f)} value={fabricLabel(f)}>{fabricLabel(f)}</option>)}
                          </Select>
                        </Field>
                        {articleError(p, c)?.fabric && <div data-field-error className="mt-1"><ErrorBox>Choose a fabric.</ErrorBox></div>}
                        {lastFabric && c.fabric === lastFabric && <span className="mt-1 block text-xs text-muted">Same as your last order</span>}
                        </div>
                        {/* Colour type after the fabric (owner 2026-11-11): Normal unless the customer picks Neon. */}
                        <div className="w-[160px] max-sm:w-full">
                        <Field label="Color type">
                          <Select aria-label={`${c.label ?? c.categoryName} color type`} value={c.colorType ?? "normal"}
                            onChange={(e) => setPick(p.code, (x) => ({ ...x, categories: x.categories.map((y) => (y.itemId === c.itemId ? { ...y, colorType: e.target.value as "normal" | "neon" } : y)) }))}>
                            <option value="normal">Normal</option>
                            <option value="neon">Neon</option>
                          </Select>
                        </Field>
                        </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <span className="text-xs font-semibold">Sizes</span>
                          {sheet && sheetBox(p, sheet)}
                          {articleError(p, c) && !articleError(p, c)!.fabric && <div data-field-error><ErrorBox>{articleError(p, c)!.text}</ErrorBox></div>}
                        </div>
                        {/* This article's own note (owner 2026-11-12): it goes only with this article's part. */}
                        <Field label="Notes" optional>
                          <Input aria-label={`${c.label ?? c.categoryName} notes`} value={c.orderNote ?? ""} maxLength={2000} placeholder="Anything we should know about this article"
                            onChange={(e) => setPick(p.code, (x) => ({ ...x, categories: x.categories.map((y) => (y.itemId === c.itemId ? { ...y, orderNote: e.target.value } : y)) }))} />
                        </Field>
                      </div>
                      </div>
                    </div>
                  );
                })}
                </div>
              </section>
            );
          })}
          {/* Deadline (owner 2026-11-10): Rush or Normal, no date. Two cards with what each means; Normal unless Rush is picked. */}
          <FieldGroup label={admin ? "Priority" : "Deadline"}>
            <div role="radiogroup" aria-label={admin ? "Priority" : "Deadline"} className="grid grid-cols-2 gap-2.5 max-[520px]:grid-cols-1">
              {([
                [false, "Normal", "Usual production time", "border-brand bg-accent-soft", "bg-brand text-brand-ink"],
                [true, "Rush", "Priority · extra charges may apply", "border-warn bg-warn-soft", "bg-warn text-surface"],
              ] as const).map(([v, name, hint, onBox, onTick]) => {
                const on = !!d.rush === v;
                return (
                  <label key={name} className={`relative flex cursor-pointer items-start rounded-sm border-[1.5px] px-3.5 py-3 font-normal has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-brand ${on ? onBox : "border-line bg-surface hover:border-muted"}`}>
                    <input type="radio" name="deadline" className="sr-only" checked={on} onChange={() => setD((x) => ({ ...x, rush: v }))} />
                    <span className="flex min-w-0 flex-col gap-0.5 pr-6">
                      <b className="text-sm text-ink">{name}</b>
                      <span className="text-xs text-muted">{hint}</span>
                    </span>
                    {on && <span aria-hidden className={`absolute top-2 right-2 grid size-[22px] place-items-center rounded-full text-xs font-bold ${onTick}`}>✓</span>}
                  </label>
                );
              })}
            </div>
          </FieldGroup>
          {admin && adminFields}
        </>
      )}

      {step === 3 && (
        // Owner 2026-12-09: like a real checkout: the order on the left, its price summary in a card on the right that
        // stays in view while scrolling; one column on tablets and phones (the summary under the order).
        <div className="grid items-start gap-4 min-[1100px]:grid-cols-[minmax(0,1fr)_400px] min-[1100px]:grid-rows-[auto_1fr]">
        <div className="flex min-w-0 flex-col gap-4">
          {/* 014: parts whose design is pending start after the customer approves it. */}
          {d.picks.some((p) => p.categories.some((c) => isPending(p, c))) && (
            <p className="m-0 border-l-[3px] border-warn bg-warn-soft px-3 py-2 text-[13px]">
              ⏳ Articles marked “On hold” start after you approve their design. The delivery date counts from the last design approval.
            </p>
          )}
          {/* Owner 2026-12-09: one box: the order's details on top (a line under them), then each mockup's articles. */}
          <div className="flex flex-col divide-y divide-line rounded-xl border border-line bg-surface">
          <div className="p-4">
            <dl className="m-0 grid grid-cols-[140px_1fr] gap-x-3.5 gap-y-1.5 text-sm max-[520px]:grid-cols-1">
              {/* Owner 2026-12-09: which mockups and how many articles, not a bare count. */}
              {/* Owner 2026-12-09: the team (the mockup's name) first, on its own row; several mockups, every team. */}
              <dt className="text-muted">{d.picks.length === 1 ? "Team" : "Teams"}</dt>
              <dd className="m-0 font-semibold">{d.picks.map((p) => byCode.get(p.code)?.title ?? oldTeams(p)).join(", ")}</dd>
              <dt className="text-muted">Order type</dt><dd className="m-0">{d.kind === "addon" ? "Add-on" : "New order"}</dd>
              <dt className="text-muted">{d.picks.length === 1 ? "Mockup" : "Mockups"}</dt>
              <dd className="m-0">{d.picks.map((p) => pickName(p.code)).join(", ")} · {pickedN} {pickedN === 1 ? "article" : "articles"}</dd>
              <dt className="text-muted">{admin ? "Priority" : "Deadline"}</dt><dd className="m-0">{d.rush ? "Rush" : "Normal"}</dd>
              {admin && <>
                <dt className="text-muted">Deadline</dt><dd className="m-0">{extra.neededBy || "–"}</dd>
                <dt className="text-muted">Compensation</dt>
                <dd className="m-0">{COMPENSATIONS.find(([k]) => k === extra.compensation)![1]}
                  {extra.compensation === "discounted" && ` · ${extra.discountType === "percentage" ? `${extra.discount}%` : `${extra.discount} flat`}`}</dd>
              </>}
            </dl>
          </div>
          {d.picks.map((p) => {
            const m = byCode.get(p.code);
            return (
              <div key={p.code} className="flex flex-col gap-3.5 p-4">
                {/* Owner 2026-12-09: one mockup is named in the details above; a heading only tells several apart. */}
                {d.picks.length > 1 && <div className="flex items-center gap-3"><div><span className="font-mono text-xs">{pickName(p.code)}</span><h3>{m?.title ?? oldTeams(p)}</h3></div></div>}
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-sm">
                    <thead><tr>{["Article", "Fabric", "Order sheet", "Notes", "Pieces"].map((h) => <th key={h} className={`border-b border-line px-2.5 py-2 text-left text-xs font-bold uppercase ${h === "Pieces" ? "text-right" : ""}`}>{h}</th>)}</tr></thead>
                    {/* Click an article to see its sizes sheet, like the Excel (owner 2026-11-06). */}
                    <tbody>{p.categories.map((c) => {
                      const sh = p.sheets.find((s) => s.no === c.sheetNo);
                      const rowsOf = sh?.mode === "sheet" ? sh.sheet : null;
                      const isOpen = openRows === c.itemId;
                      return (
                        <Fragment key={c.itemId}>
                          <tr onClick={() => rowsOf && setOpenRows(isOpen ? null : c.itemId)} aria-expanded={rowsOf ? isOpen : undefined}
                            className={rowsOf ? "cursor-pointer hover:[&>td]:bg-sunken" : ""}>
                            <td className="border-b border-line p-2.5">
                              {rowsOf && <span className="mr-1.5 inline-block w-3 text-muted">{isOpen ? "▾" : "▸"}</span>}
                              {withGroup(p, c, c.label ?? c.categoryName)}{isPending(p, c) && <span className="ml-2 text-xs font-semibold text-warn">⏳ On hold</span>}
                            </td>
                            <td className="border-b border-line p-2.5">{fabricText(c.fabric)} · {colorLabel(c.colorType)}</td>
                            <td className="border-b border-line p-2.5">{sh?.fileName ?? "–"}</td>
                            <td className="max-w-[240px] border-b border-line p-2.5 whitespace-pre-wrap">{c.orderNote?.trim() || "–"}</td>
                            <td className="border-b border-line p-2.5 text-right tabular-nums">{totalPieces(categorySizes(p, c))}</td>
                          </tr>
                          {isOpen && rowsOf && (
                            <tr><td colSpan={5} className="border-b border-line bg-sunken/40 p-2.5"><SheetPreview sheet={rowsOf} /></td></tr>
                          )}
                        </Fragment>
                      );
                    })}</tbody>
                  </table>
                </div>
              </div>
            );
          })}
          </div>
        </div>
          {/* Owner 2026-12-09: the price summary, per piece, as a subtotal; shipping and discounts come on the invoice. */}
            <aside aria-label="Price summary" className="flex flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-[0_6px_24px_rgba(0,0,0,.07)] min-[1100px]:sticky min-[1100px]:top-4 min-[1100px]:col-start-2 min-[1100px]:row-span-2 min-[1100px]:row-start-1">
              <div className="h-1 bg-[linear-gradient(90deg,var(--brand),#ffd24a)]" />
              <div className="flex flex-col gap-4 p-5 max-sm:p-4">
              <h3 className="m-0 font-display text-lg font-bold uppercase tracking-[.03em]">Price summary</h3>
              {!estimate ? <span className="text-sm text-muted">Working out the prices…</span>
                : estimate.error ? <span className="text-sm text-muted">{estimate.error}</span>
                : <><EstimateTable e={estimate.e!} /><EstimateNote unpriced={estimate.e!.unpriced} /></>}
              </div>
            </aside>
          {/* Owner 2026-12-09: the terms as one plain sentence with the lock note: under the order on a computer, the very last
            thing on tablets and phones (after the price summary). */}
          {!admin && <div className="flex flex-col gap-1.5 min-[1100px]:col-start-1">
            <label className="flex cursor-pointer items-start gap-2.5 text-sm leading-snug">
              <input id="order-terms" type="checkbox" checked={tc} aria-invalid={error === ORDER_MSG.terms} aria-describedby={error === ORDER_MSG.terms ? "order-terms-error" : undefined}
                onChange={(e) => { setTc(e.target.checked); if (e.target.checked && error === ORDER_MSG.terms) setError(""); }} className="mt-0.5 size-4 shrink-0 accent-[var(--brand)]" />
              <span>
                I accept the{" "}
                <Link href="/portal/terms" target="_blank" className="text-ink underline underline-offset-2 hover:text-accent">terms &amp; conditions</Link>
                {!hasTerms && <span className="text-xs text-muted"> (none published yet)</span>}
              </span>
            </label>
            <span className="pl-[26px] text-xs text-muted">Once submitted, the order can&apos;t be edited.</span>
            {/* Owner 2026-12-09: in the app's red error box, as it was at the top (every error in the order form). */}
            {error === ORDER_MSG.terms && <div id="order-terms-error" className="mt-1"><ErrorBox>{error}</ErrorBox></div>}
          </div>}
        </div>
      )}

      {/* Always on screen (owner 2026-11-10: no scrolling to the end for Continue after picking one article). It covers the
          page's own padding (22px, phone 8px) on the sides and below, so it does not jump up at the end of the page. */}
      <div className="sticky bottom-0 z-20 -mx-[var(--page-x)] -mb-[22px] flex flex-wrap items-center justify-between gap-2.5 border-t border-line bg-surface px-[22px] py-3 max-sm:-mx-2 max-sm:-mb-2 max-sm:px-2">
        <div className="flex gap-2.5">
          <Button onClick={cancel}>Cancel</Button>
          {step > 0 && <Button onClick={() => { setError(""); setStep(step - 1); }}>Back</Button>}
        </div>
        <div className="flex items-center gap-3">
          {step === 1 && pickedN > 0 && <span className="text-sm font-semibold">{pickedN} selected</span>}
          {step === 0 ? null : step < 3
            ? <Button variant="primary" onClick={next} disabled={!!reading}>Continue</Button>
            : <Button variant="primary" onClick={submit} spinner={false} busy={submitting}>{admin ? "Save order" : "Submit order"}</Button>}
        </div>
      </div>
    </>
  );
}
