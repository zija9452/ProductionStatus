"use client";

import { useContext, useEffect, useState, useTransition } from "react";
import { staffAction } from "@/lib/offline/actions";
import { createPortal } from "react-dom";
import { completeOrderStage, createRevisionUpload, removeRevisionDraft, saveDraftMachine, savePrintDraft, saveRevisionDraft, type StaffDetail } from "@/app/(staff)/app/work-actions";
import { AddFileTile, FileTile } from "@/components/requests/parts";
import { uploadToTarget } from "@/components/requests/uploads";
import { Button } from "@/components/ui/Button";
import { buttonClass } from "@/components/ui/button-class";
import { ErrorBox, Field, Note, Select, Textarea } from "@/components/ui/Field";
import { FilterChips } from "@/components/ui/ListControls";
import { ShortfallForm } from "@/components/work/ShortfallForm";
import { useToast } from "@/components/ui/Toast";
import { ACTION_LABEL, backLabel } from "@/lib/domain/mockup-flow";
import { inTestPrint, nextPrintVersion, ORDER_ACTION_LABEL, orderBackLabel, testPrintRounds, type Route } from "@/lib/domain/order-flow";
import type { Stage } from "@/lib/domain/roles";
import { holderName, type SfHolder } from "@/lib/domain/shortfall";
import { stageChip } from "@/lib/domain/article-flow";
import { articlePictures, articleVersion, nextVersionOf } from "@/lib/domain/articles";
import { itemTitle, NET_ERROR, type DraftFile } from "@/lib/domain/request";
import { totalPieces } from "@/lib/domain/sheet";
import { ShareUpload } from "./ShareUpload";
import { SendToSelect } from "./SendToSelect";
import { Warn } from "./PrintRunForm";
import { ArtworkEditor } from "./Artwork";
import { loadArtwork } from "@/app/(staff)/app/artwork-actions";
import { PORTAL_DIR, safeSegment, shareFolder, testPrintDir } from "@/lib/storage/share-paths";
import { shareStatus, writeShareFile } from "@/lib/storage/share-client";
import { DesignerOptions } from "./AssignDialog";
import { SendIcon } from "./QuickForward";
import { PanelSlot } from "./StageTop";
import { kindOf } from "@/lib/domain/history-kind";
import { friendlyError } from "@/lib/domain/errors";

/**
 * `preview`: a local object URL so the designer can see what they picked before submitting. `itemId`: the article the
 * picture is for (article-wise mockups, 013).
 */
type Up = {
  tmp: string; name: string; mime: string; progress: number; error?: string; done?: DraftFile & { itemId?: string }; preview: string; itemId?: string;
  /** Article-wise: the saved draft row (kept over a refresh; ✕ deletes it). */
  draftId?: string;
  /**
   * Article-wise (owner 2026-11-03, like Administration): the picked file, uploaded only on Submit; `sending` while it
   * uploads.
   */
  picked?: File; sending?: boolean;
};
type Act = StaffDetail["actions"][number];

/** Prototype `routeBox`: one line per article with [Printing] [Straight to Cutting]. */
function RouteBox({ d, routes, setRoutes }: { d: StaffDetail; routes: Record<string, Route>; setRoutes: (r: Record<string, Route>) => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-xs font-semibold text-muted">Where does each article go?</span>
      {d.r.items.map((it) => (
        <div key={it.id} className="flex flex-wrap items-center justify-between gap-2.5 rounded-lg border border-line bg-surface px-2.5 py-2">
          <span><b>{it.categoryName}</b> <span className="text-xs text-muted">{totalPieces(it.sizes)} pcs{it.fabric ? ` · ${it.fabric}` : ""}</span></span>
          <FilterChips value={routes[it.id] ?? "printing"} onChange={(v) => setRoutes({ ...routes, [it.id]: v })}
            options={[{ key: "printing", label: "Printing" }, { key: "cutting", label: "Straight to Cutting" }]} />
        </div>
      ))}
    </div>
  );
}

/** Prototype "Your action" box (`.act`) for the request's current holder: mockups and orders. */
export function ActionBox({ d, onDone, plain = false, onCancel }: { d: StaffDetail; onDone: () => void; plain?: boolean;
  /** In the side panel: Cancel and Submit go in its head bar (owner 2026-11-12, like Printing's Save). */
  onCancel?: () => void }) {
  // The side panel's head bar slot for the buttons (SidePanel headSlot); null outside one.
  const slot = useContext(PanelSlot);
  const { r, actions } = d;
  const isO = r.type === "order";
  // Orders need their artwork generated, except a test print (owner 2026-11-16); a test print needs one picture per part.
  const needArt = isO && !inTestPrint(r.testPrint);
  const partsNeeded = isO && r.testPrint === "needed";
  // The article's parts (owner 2026-11-16): chosen on the uploaded print files, one file per part.
  const [partNames, setPartNames] = useState<string[] | null>(null);
  useEffect(() => {
    if (!isO) return;
    let live = true;
    loadArtwork(r.code).then((a) => { if (live) setPartNames(a?.parts.map((p) => p.name) ?? []); }).catch(() => { if (live) setPartNames([]); });
    return () => { live = false; };
  }, [isO, r.code]);
  const [artReady, setArtReady] = useState(false);
  const [artOpen, setArtOpen] = useState(false);
  useEffect(() => {
    if (!needArt) return;
    let live = true;
    // A part's picture is a cloud link or a file on the office server (shareKey); either one counts (owner 2026-11-20).
    loadArtwork(r.code).then((a) => { if (live) setArtReady(!!a?.saved && a.parts.length > 0 && a.parts.every((p) => p.url || p.shareKey)); }).catch(() => {});
    return () => { live = false; };
  }, [needArt, r.code]);

  const toast = useToast();
  const [note, setNote] = useState("");
  const [designer, setDesigner] = useState(r.designerId ?? d.designers[0]?.id ?? "");
  const [routes, setRoutes] = useState<Record<string, Route>>(d.routes);
  // Article-wise: the designer's saved drafts come back after a refresh (owner 2026-10-28).
  const [ups, setUps] = useState<Up[]>(() => r.files.filter((f) => f.scope === "mockup_draft" && f.uploadedBy === d.meId).map((f) => ({
    tmp: f.id, name: f.name, mime: f.mime, progress: 100, preview: f.url ?? "", itemId: f.itemId ?? undefined, draftId: f.id,
    done: { id: f.id, provider: f.provider as DraftFile["provider"], key: f.key, name: f.name, mime: f.mime, size: f.size, itemId: f.itemId ?? undefined },
  })));
  // Article-wise submit (owner 2026-11-03): the Mockup Incharge as usual, the Filing Incharge (Mockup Incharge away) or
  // Admin directly.
  const [sendTo, setSendTo] = useState<"incharge" | "filing" | "admin">("incharge");
  // An order's files (owner 2026-11-07): to the Filing Checker by default, or someone else of the filing team to check
  // (the Checker is off), or straight to the Filing Incharge.
  const [checkTo, setCheckTo] = useState("checker");
  // The print machine (owner 2026-11-11), chosen with the files; the last one chosen comes first.
  // None yet (an add-on): last time's machine, chosen by itself (owner 2026-11-17).
  const [machine, setMachine] = useState(r.machine ?? d.machineRef?.machine ?? "");
  // Article-wise (owner 2026-11-03): the main picture the designer picked per article (else its first picture).
  const [mainPick, setMainPick] = useState<Record<string, string>>({});
  // An order's print files saved on the office server (owner 2026-11-07); nothing of them goes to the cloud.
  // The list saved with "Save & continue" (owner 2026-11-20: nothing saves by itself) comes back until Submit.
  const savedFiles = isO ? r.files.filter((f) => f.scope === "print_draft") : [];
  const [shareFiles, setShareFiles] = useState<DraftFile[]>(() => savedFiles.map((f) => ({
    id: f.id, provider: "share", key: f.key, name: f.name, mime: f.mime, size: f.size, part: f.part, noPrint: f.noPrint, shareRoot: f.shareRoot,
  })));
  // A full order's Submit in two pages (owner 2026-11-20): 1. print files + machine, "Save & continue" (saves both);
  // 2. artwork (optional), job sheet, Send to, Submit. Saved before: it opens on page 2.
  const twoStep = isO && !inTestPrint(r.testPrint) && actions.includes("submit");
  const [page, setPage] = useState<1 | 2>(() => (twoStep && savedFiles.length && r.machine ? 2 : 1));
  const [continuing, setContinuing] = useState(false);
  // Page 2 only with saved files and a machine (e.g. the order came back after Submit: page 1 again).
  const pg = page === 2 && shareFiles.length && machine ? 2 : 1;
  // A test print: every part has its file chosen (owner 2026-11-16); a full order: its artwork saved.
  const partsReady = !partsNeeded || (partNames !== null && partNames.every((p) => shareFiles.some((f) => f.part === p)));
  // The full order's artwork is optional (owner 2026-11-20); a test print still needs a file for every part.
  const artMissing = partsNeeded && !partsReady ? "Choose a file for every part first." : "";
  const [error, setError] = useState("");
  const [pending, start] = useTransition();
  const [reporting, setReporting] = useState(false);
  // "Back" asks for its own reason; the note goes with the forward action only (questions and talk go in the chats).
  const [backing, setBacking] = useState(false);
  const [reason, setReason] = useState("");
  const has = (a: Act) => actions.includes(a);
  // Order print files numbered like mockups (owner 2026-11-06): 1, 1.1 after the Incharge's changes, 2 after the customer's.
  const nextRev = r.type === "order" ? nextPrintVersion(r.files, r.history) : String(r.rev + 1);
  // Picked pictures are not uploaded until Submit: warn before leaving the page with them (owner 2026-11-03).
  const unsent = ups.some((u) => u.picked);
  useEffect(() => {
    if (!unsent) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsent]);

  async function upload(file: File, itemId?: string) {
    const tmp = crypto.randomUUID();
    const mime = file.type || "application/octet-stream";
    // Article-wise: only picked now (a local preview); it uploads on Submit.
    if (r.articleWise && itemId) {
      setUps((u) => [...u, { tmp, name: file.name, mime, progress: 0, preview: URL.createObjectURL(file), itemId, picked: file }]);
      return;
    }
    setUps((u) => [...u, { tmp, name: file.name, mime, progress: 0, preview: URL.createObjectURL(file), itemId }]);
    try {
      const t = await createRevisionUpload({ code: r.code, fileName: file.name, mime, size: file.size, itemId });
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data, file, (progress) => setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, progress } : x))));
      const done = { id: tmp, provider: t.data.provider, key: t.data.key, name: file.name, mime, size: file.size, itemId };
      // Article-wise: saved as a draft so a refresh doesn't lose it.
      let draftId: string | undefined;
      if (r.articleWise && itemId) {
        const saved = await saveRevisionDraft({ code: r.code, itemId, file: done });
        if (!saved.ok) throw new Error(saved.error);
        draftId = saved.id;
      }
      setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, progress: 100, done, draftId } : x)));
      // An order's artwork picture also goes to the local server, in the order's "artwork" folder next to its print
      // files (owner 2026-11-13: the Checker prints it for production). Only when this PC is connected to the server.
      if (isO) await copyArtwork(file);
    } catch (e) {
      const why = friendlyError(e);
      setUps((u) => u.map((x) => (x.tmp === tmp ? { ...x, error: why } : x)));
      // Say why, not only "Failed" on the picture.
      setError(`${file.name}: ${why}`);
    }
  }

  async function copyArtwork(file: File) {
    try {
      const st = await shareStatus();
      if (!st.dir || st.permission !== "granted") return;
      const req = { department: "filing" as const, designer: r.designer ?? "Designer", customer: r.customerName, code: r.code, title: r.title };
      await writeShareFile(st.dir, [PORTAL_DIR, ...shareFolder(req), "artwork"], safeSegment(file.name), file);
    } catch {
      setError(`${file.name}: saved in the app, but not copied to the local server. Check the office network.`);
    }
  }

  /** Article-wise Submit: uploads one picked picture and saves it as a draft; its draft id. */
  async function sendPicked(u: Up): Promise<string> {
    const file = u.picked!;
    setUps((x) => x.map((y) => (y.tmp === u.tmp ? { ...y, sending: true, progress: 0, error: undefined } : y)));
    try {
      const t = await createRevisionUpload({ code: r.code, fileName: file.name, mime: u.mime, size: file.size, itemId: u.itemId });
      if (!t.ok) throw new Error(t.error);
      await uploadToTarget(t.data, file, (progress) => setUps((x) => x.map((y) => (y.tmp === u.tmp ? { ...y, progress } : y))));
      const done = { id: u.tmp, provider: t.data.provider, key: t.data.key, name: file.name, mime: u.mime, size: file.size, itemId: u.itemId };
      const saved = await saveRevisionDraft({ code: r.code, itemId: u.itemId!, file: done });
      if (!saved.ok) throw new Error(saved.error);
      setUps((x) => x.map((y) => (y.tmp === u.tmp ? { ...y, sending: false, progress: 100, done, draftId: saved.id, picked: undefined } : y)));
      return saved.id;
    } catch (e) {
      const why = friendlyError(e);
      setUps((x) => x.map((y) => (y.tmp === u.tmp ? { ...y, sending: false, error: why } : y)));
      throw new Error(`${file.name}: ${why}`);
    }
  }

  /** ✕ on a new picture: off the screen, and a saved draft is deleted (also from storage). */
  function dropUp(u: Up) {
    if (u.preview.startsWith("blob:")) URL.revokeObjectURL(u.preview);
    setUps((x) => x.filter((y) => y.tmp !== u.tmp));
    if (u.draftId) void removeRevisionDraft({ code: r.code, id: u.draftId }).catch(() => {});
  }

  /** Page 1's "Save & continue": the print files and the machine are saved now, never before (owner 2026-11-20). */
  async function saveAndContinue() {
    if (!shareFiles.length) return setError("Upload the order's print files first.");
    if (!machine) return setError("Choose the machine.");
    setError(""); setContinuing(true);
    const res = await Promise.all([savePrintDraft({ code: r.code, files: shareFiles }), saveDraftMachine({ code: r.code, machine })])
      .catch(() => [{ ok: false as const, error: NET_ERROR }]);
    setContinuing(false);
    const bad = res.find((x) => !x.ok);
    if (bad && !bad.ok) return setError(bad.error);
    setPage(2);
  }

  function run(action: Act, ok: string, text = note) {
    if (ups.some((u) => !u.done && !u.error && !u.picked)) return setError("Wait until all files finish uploading.");
    if (action === "submit" && isO && !shareFiles.length) return setError("Upload the order's print files to the local server first (Choose folder).");
    if (action === "submit" && twoStep && !machine) return setError("Choose the machine.");
    if (action === "submit" && artMissing) return setError(artMissing);
    start(async () => {
      setError("");
      // Article-wise Submit: picked pictures of the articles that go upload now (owner 2026-11-03), then the move.
      const ids: Record<string, string> = {};
      if (action === "submit" && byArticle) {
        try {
          const todo = ups.filter((u) => u.picked && ready.some((it) => it.id === u.itemId));
          for (const u of todo) ids[u.tmp] = await sendPicked(u);
        } catch (e) {
          return setError(friendlyError(e));
        }
      }
      const res = await staffAction({
        code: r.code, action, note: text, designerId: action === "assign" ? designer : null,
        files: action === "submit" ? [...ups.flatMap((u) => (u.done ? [u.done] : [])), ...(isO ? shareFiles : [])] : undefined,
        routes: ["produce", "reuse", "release"].includes(action) ? routes : undefined,
        toAdmin: action === "submit" && byArticle ? sendTo === "admin" : undefined,
        toFiling: action === "submit" && byArticle ? sendTo === "filing" : undefined,
        checkTo: action === "submit" && isO ? checkTo : undefined,
        machine: action === "submit" && isO ? machine : undefined,
        mains: action === "submit" && byArticle ? mineNow.flatMap((it) => { const m = mainOf(it.id); return m ? [ids[m] ?? m] : []; }) : undefined,
      }).catch(() => ({ ok: false as const, error: NET_ERROR }));
      if (!res.ok) return setError(res.error);
      toast(ok);
      setNote(""); setReason(""); setBacking(false); setUps([]); setMainPick({}); setShareFiles([]);
      onDone();
    });
  }

  const back = isO
    ? orderBackLabel({ at: r.at, pendingRev: r.pendingRev, designerId: r.designerId, rev: r.rev, kind: r.kind, canReuse: false, testPrint: r.testPrint })
    : backLabel({ at: r.at, pendingRev: r.pendingRev, designerId: r.designerId });
  const inch = isO ? "Filing Incharge" : "Mockup Incharge";
  const sendName = sendTo === "admin" ? "Admin" : sendTo === "filing" ? "Filing Incharge" : inch;
  // One purpose per field: this note travels with the forward action; questions and talk go in the chats below.
  const noteLabel = has("forward") ? "Instructions for the incharge"
    : has("release") || has("produce") ? "Note for production"
    : has("send") ? "Message for the customer"
    : has("approve") ? "Note for admin"
    : has("assign") ? "Instructions for the designer"
    // No note on a designer's Submit (owner 2026-11-12: orders; 2026-11-13: mockup pictures too).
    : null;
  const shown = actions.filter((a) => a !== "ask");
  if (!shown.length) return null;
  // Article-wise mockup (013, each article on its own): an upload box for every article that is with the designer
  // (new, or sent back for changes); Submit waits until each has new pictures. The others are elsewhere and locked.
  const byArticle = !isO && r.articleWise;
  // Articles of one request can be with different designers (owner 2026-10-28): only this designer's own.
  const isMine = (it: (typeof r.items)[number]) => it.stage === "designer" && (it.designerId ?? r.designerId) === d.meId;
  const mineNow = byArticle ? r.items.filter(isMine) : [];
  const kept = (id: string) => articlePictures(r.files, id, r.rev);
  // An article's new revision has only the new uploads (owner 2026-11-04: the designer does not see the last one); its
  // main one is the pick, else the first. The pick is kept by the picture's `tmp` (it gets a draft id only when Submit uploads it), so it stays main on the
  // screen while Submit uploads; the first picture only when none was picked (owner 2026-11-25).
  const mainOf = (id: string) => {
    const mine = ups.filter((u) => u.itemId === id && (!u.error || u.picked));
    // No pick: the first. (Unguarded, "no pick" matched a picture not uploaded yet, so "Main" jumped to each picture
    // as the one before it finished uploading on Submit, owner 2026-12-07.)
    const pick = mainPick[id];
    const m = (pick ? mine.find((u) => u.tmp === pick || u.draftId === pick) : undefined) ?? mine[0];
    return m && (m.draftId ?? m.tmp);
  };
  const makeMain = (itemId: string, tmp: string) => setMainPick((m) => ({ ...m, [itemId]: tmp }));
  // Articles with a new picture go on Submit; the designer's others stay with them (owner 2026-10-28).
  // Article-wise: an article with a new picture (picked or saved) goes on Submit.
  // A picked one that failed to upload is tried again on the next Submit.
  const ready = mineNow.filter((it) => ups.some((u) => u.itemId === it.id && ((u.done && !u.error) || u.picked)));

  if (has("complete")) {
    const box = "flex flex-col gap-2.5 rounded-lg border border-brand bg-accent-soft p-3.5";
    if (reporting) return <div className={box}><ShortfallForm code={r.code} current={r.at as Stage} onClose={() => { setReporting(false); onDone(); }} /></div>;
    const sfs = d.shortfalls;
    return (
      <div className={box}>
        <h3 className="text-[17px]">Your action</h3>
        {sfs.length > 0 && (
          <div className="rounded-r border-l-[3px] border-accent bg-accent-soft px-2.5 py-1 text-[13px]">
            <b className="text-xs">{sfs.length} open shortfall{sfs.length > 1 ? "s" : ""} · {sfs.reduce((a, x) => a + x.qty, 0)} pcs</b><br />
            {sfs.map((x) => `${x.code} at ${holderName(x.at as SfHolder)}`).join(", ")}. They merge into this order when they reach its stage.
          </div>
        )}
        {error && <ErrorBox>{error}</ErrorBox>}
        <Field label="Optional note" optional><Textarea value={note} onChange={(e) => setNote(e.target.value)} /></Field>
        <div className="flex flex-wrap gap-2.5">
          <Button variant="ok" busy={pending} onClick={() => start(async () => {
            setError("");
            const res = await completeOrderStage(r.code, note);
            if (!res.ok) return setError(res.error);
            toast(`${r.code} · ${d.completeLabel}`); setNote(""); onDone();
          })}>{d.completeLabel}</Button>
          <Button busy={pending} onClick={() => setReporting(true)}>⚠ Report shortfall</Button>
        </div>
      </div>
    );
  }

  const submitButton = <Button variant="primary" small={plain && !!slot} className={plain && slot ? "!py-2 min-w-20 justify-center" : ""} busy={pending} disabled={(byArticle && !ready.length) || (isO && (!shareFiles.length || !!artMissing))}
          title={byArticle && !ready.length ? "Add a new picture for at least one article" : isO && !shareFiles.length ? "Upload the order's print files first" : artMissing || undefined}
          onClick={() => run("submit", byArticle ? `${r.code} · ${ready.length} article${ready.length > 1 ? "s" : ""} sent to ${sendName}`
            : isO ? `${r.code}${inTestPrint(r.testPrint) ? ` TP Rev ${nextRev}` : ""} sent to ${checkTo === "checker" ? "the Filing Checker" : checkTo === "incharge" ? "the Filing Incharge" : d.checkTeam?.find((x) => x.id === checkTo)?.name ?? "check"}`
            : `${r.code} Rev ${nextRev} sent to ${inch}`)}>
          {/* Article-wise: each article has its own version (shown on it), so no request-wide number; only the ready ones go. */}
          {/* Orders: who gets it is in "Send to" next to it (owner 2026-11-07). */}
          {/* A full order has no Rev (owner 2026-11-20: one print-files folder, replaced on a resubmit); a test print has TP Revs. */}
          {!byArticle ? (isO ? <><SendIcon /> Submit{inTestPrint(r.testPrint) ? ` TP Rev ${nextRev}` : ""}</> : `Submit Rev ${nextRev} to Incharge`)
            : ready.length && ready.length < mineNow.length ? `Submit ${ready.length} article${ready.length > 1 ? "s" : ""}` : "Submit"}</Button>;
  // Page 1 of a full order: "Save & continue" in Submit's place (owner 2026-11-20).
  const mainButton = twoStep && pg === 1
    ? <Button variant="primary" small={plain && !!slot} className={plain && slot ? "!py-2 min-w-20 justify-center" : ""} busy={continuing}
        disabled={pending || !shareFiles.length || !machine} title={!shareFiles.length ? "Upload the print files first" : !machine ? "Choose the machine first" : undefined}
        onClick={() => void saveAndContinue()}>Save &amp; continue →</Button>
    : submitButton;
  // The side panel (plain) gets more room between parts (owner 2026-11-12: it looked crowded).
  return (
    <div className={plain ? "flex flex-col gap-6 text-[15.5px] [&_.text-xs]:text-[13.5px] [&_.text-sm]:text-[15.5px]" : "flex flex-col gap-2.5 rounded-lg border border-brand bg-accent-soft p-3.5"}>
      {/* In the side panel the title is in its head bar (owner 2026-11-12: like the order's panel). */}
      {!plain && <h3 className="text-[17px]">Your action</h3>}
      {error && <ErrorBox>{error}</ErrorBox>}

      {(has("produce") || has("release")) && <RouteBox d={d} routes={routes} setRoutes={setRoutes} />}

      {has("assign") && (
        <Field label="Assign to designer">
          <Select value={designer} onChange={(e) => setDesigner(e.target.value)}>
            {d.designers.length === 0 && <option value="">No {isO ? "Filing" : "Mockup"} Designers yet</option>}
            <DesignerOptions list={d.designers} />
          </Select>
        </Field>
      )}

      {has("submit") && byArticle && (
        <div className="flex flex-col gap-2.5">
          {r.items.map((it, idx) => {
            const title = `Article ${idx + 1} · ${itemTitle(r.items, it.id)}${it.neckStyle ? ` · ${it.neckStyle}` : ""}`;
            if (!isMine(it)) {
              const who = it.stage === "designer" ? r.team.find((t) => t.id === it.designerId)?.name : null;
              const pics = articlePictures(r.files, it.id, it.stage === "approved" ? it.approvedRev : r.rev);
              return (
                <div key={it.id} className="flex flex-col gap-2 rounded-lg border border-line bg-surface p-2.5 opacity-75">
                  <span className="text-sm"><b>{title}</b> <span className="text-xs font-semibold text-muted">
                    {who ? `✏ With ${who}` : it.stage === "incharge" && !kept(it.id).length ? "Not assigned yet" : stageChip(it.stage)?.label} · Rev {articleVersion(r.files, r.history, it.id, r.rev) ?? "–"} · not with you</span></span>
                  {pics.length > 0 && <div className="flex flex-wrap gap-2">{pics.map((f) => <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} href={f.url} />)}</div>}
                </div>
              );
            }
            const mine = ups.filter((u) => u.itemId === it.id);
            const next = nextVersionOf(r.files, r.history, it.id);
            return (
              <div key={it.id} className={`flex flex-col gap-2 rounded-lg border bg-surface p-2.5 ${ready.includes(it) ? "border-ok" : "border-line"}`}>
                <span className="text-sm"><b>{title}</b>{" "}
                  <span className="text-xs text-muted">→ Rev {next} (new pictures)</span>
                </span>
                {ready.length > 0 && !ready.includes(it) && <span className="text-xs text-muted">No new picture · stays with you for now</span>}
                {/* What to change (owner 2026-11-04: no last-revision pictures or number, only an empty upload box). */}
                {it.stageNoteBy && <span className="rounded-md bg-bad-soft px-2 py-1 text-xs whitespace-pre-wrap"><b>↩ {it.stageNoteBy === "customer" ? "Customer" : it.stageNoteBy === "admin" ? "Admin" : "Incharge"} asked for changes{it.stageNote ? ":" : ""}</b> {it.stageNote || "· see the chat"}</span>}
                {/* Changes on an older Rev (owner 2026-11-04): only that Rev's pictures, to start from. */}
                {it.baseRev && (() => {
                  const base = articlePictures(r.files, it.id, it.baseRev);
                  return base.length > 0 && (
                    <div className="flex flex-col gap-1.5 rounded-md border border-line bg-sunken/40 p-2">
                      <span className="text-xs font-semibold">Changes on <span className="rounded bg-surface px-1.5 py-0.5 font-mono">Rev {articleVersion(r.files, r.history, it.id, it.baseRev)}</span> · start from these</span>
                      <div className="flex flex-wrap gap-2">{base.map((f) => <FileTile key={f.id} name={f.name} mime={f.mime} url={f.url} href={f.url} />)}</div>
                    </div>
                  );
                })()}
                <div className="flex flex-wrap gap-2">
                  {mine.map((u) => (
                    <FileTile key={u.tmp} name={u.name} mime={u.mime} url={u.preview} href={u.preview}
                      progress={u.done || (u.picked && !u.sending) ? undefined : u.progress} error={u.error}
                      onRemove={pending ? undefined : () => { dropUp(u); }}
                      main={mainOf(it.id) === (u.draftId ?? u.tmp)} onMain={pending ? undefined : () => makeMain(it.id, u.tmp)} />
                  ))}
                  <AddFileTile label="Upload" onPick={(fs) => fs.forEach((f) => upload(f, it.id))} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {has("submit") && !byArticle && (
        <>
          {isO && r.testPrint !== "needed" && (!twoStep || pg === 1) && (() => {
            // Why it came back (owner 2026-11-07: the Checker, or the Incharge), like the test print's red line.
            const last = r.history.filter((h) => h.toLabel !== "Deadline").at(-1);
            if (!last || kindOf(last) !== "sent_back" || !last.note) return null;
            return (
              <p className="m-0 border-l-[3px] border-bad bg-bad-soft px-3 py-2 text-sm whitespace-pre-wrap">
                <b className="text-xs">↩ {last.fromLabel} sent it back:</b> {last.note}
              </p>
            );
          })()}
          {isO && (!twoStep || pg === 1) && (
            <ShareUpload req={{ department: "filing", designer: r.designer ?? "Designer", customer: r.customerName, code: r.code, title: r.title }}
              rev={inTestPrint(r.testPrint) ? nextRev : undefined} files={shareFiles} onChange={setShareFiles} disabled={pending}
              // A test print: files, not a folder (owner 2026-11-16); every file ticked for Printing or not, JPEGs as parts.
              // The full order: just the files, no part list (owner 2026-11-16: the artwork is generated).
              filesOnly={inTestPrint(r.testPrint)} parts={inTestPrint(r.testPrint) ? partNames ?? undefined : undefined}
              // A test print keeps a folder per Rev the customer gets (owner 2026-11-11); redos before that replace it.
              folder={inTestPrint(r.testPrint) ? testPrintDir(testPrintRounds(r.history).filter((t) => t.result === "changes").length + 1) : undefined} />
          )}
          {/* The artwork is generated, not uploaded (owner 2026-11-16): a test print takes one picture per part; the full
              order's artwork is built from them (missing parts are added there) and saved for the job sheet. */}
          {twoStep && pg === 2 && !(plain && slot) && (
            // A real button (owner 2026-11-20), just "Back".
            <Button small className="self-start" disabled={pending} title="Back to the print files and machine" onClick={() => { setError(""); setPage(1); }}>← Back</Button>
          )}
          {needArt && (!twoStep || pg === 2) && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-sm font-bold">Artwork <span className="ml-1 text-xs font-normal italic text-muted">(Optional)</span>
                {artReady && <span className="ml-1 text-xs font-semibold text-ok">✓ Saved</span>}</span>
              <span className="flex flex-wrap gap-2">
                <Button small variant={artReady ? "default" : "primary"} onClick={() => setArtOpen(true)}>{artReady ? "✎ Edit artwork" : "Generate artwork"}</Button>
                {/* The job sheet once the artwork is saved (owner 2026-11-20); also still at the top of the order. */}
                {artReady && <a href={`/print/${encodeURIComponent(r.code)}`} target="_blank" rel="noreferrer" className={buttonClass("default", true)}>🖨 Print job sheet</a>}
              </span>
            </div>
          )}
          {artOpen && <ArtworkEditor code={r.code} onClose={() => setArtOpen(false)} onSaved={() => setArtReady(true)} />}
          {!isO && <div className="flex flex-wrap gap-2">
            {ups.map((u) => (
              <FileTile key={u.tmp} name={u.name} mime={u.mime} url={u.preview} href={u.preview} progress={u.done ? undefined : u.progress} error={u.error}
                onRemove={() => { URL.revokeObjectURL(u.preview); setUps((x) => x.filter((y) => y.tmp !== u.tmp)); }} />
            ))}
            <AddFileTile label={isO ? "Artwork" : `Rev ${nextRev}`} accept={isO ? "image/*" : undefined} onPick={(fs) => fs.forEach((f) => upload(f))} />
          </div>}
          {!isO && <Note>Upload mockup images or a zip · Rev {nextRev}. One image per category (front and back views) or a single zip. These are what the customer will see.</Note>}
          {isO && r.testPrint === "needed" && <Note><b>Test print:</b> make the file for <b>one size only</b>. It is printed as a sample and shown to the customer first.</Note>}
          {isO && r.testPrint === "needed" && (() => {
            // The latest changes asked, like a mockup article's red line: the Incharge's on the sample, or the customer's.
            const last = [...r.history].reverse().find((h) => kindOf(h) === "customer_changes" || (kindOf(h) === "sent_back" && h.fromLabel === "Filing Incharge"));
            if (!last) return null;
            const byCustomer = kindOf(last) === "customer_changes";
            const n = testPrintRounds(r.history).filter((t) => t.result === "changes").length + (byCustomer ? 0 : 1);
            return (
              <p className="m-0 rounded-md bg-bad-soft px-2.5 py-1.5 text-sm whitespace-pre-wrap">
                <b className="text-xs">↩ {byCustomer ? "Customer" : "Incharge"} asked for changes on TP Rev {n}{last.note ? ":" : ""}</b> {last.note}
              </p>
            );
          })()}
          {isO && r.testPrint === "approved" && (
            <p className="m-0 border-l-[3px] border-ok bg-ok-soft px-3 py-2 text-sm"><b>✓ Test print approved</b> · now make the files for <b>all sizes</b>.</p>
          )}
        </>
      )}

      {noteLabel && (
        <Field label={noteLabel} optional>
          <Textarea value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
      )}

      {/* Submit beside "Send to" (owner 2026-11-11): the two boxes and the button in one row, bottoms lined up. */}
      <div className={has("submit") && isO ? "flex flex-wrap items-end gap-x-4 gap-y-4" : "contents"}>
      {/* An order's Submit (owner 2026-11-11): Machine, and under it Send to; then the button. */}
      {has("submit") && isO && (() => {
        const team = d.checkTeam ?? [];
        return (
          <div className="grid w-full grid-cols-[auto_1fr] items-center gap-x-4 gap-y-3.5 text-xs font-semibold text-muted">
            {(!twoStep || pg === 1) && <>
            {/* A full order: required, on page 1 (owner 2026-11-20: the job sheet prints it). A test print: optional. */}
            <label htmlFor="submit-machine">Machine {!twoStep && <span className="font-normal italic">(Optional)</span>}</label>
            <Select id="submit-machine" value={machine} disabled={pending || continuing} onChange={(e) => { setMachine(e.target.value); setError(""); }} className="w-full" aria-invalid={twoStep && !machine}>
              <option value="">{twoStep ? "Choose…" : "Not chosen"}</option>
              {d.machines.map((m) => <option key={m}>{m}</option>)}
            </Select>
            {/* A different machine than last time (owner 2026-11-17): said under it, never blocks. */}
            {d.machineRef && machine && machine !== d.machineRef.machine && <>
              <span />
              <Warn className="-mt-2" label={d.machineRef.label} value={d.machineRef.machine} />
            </>}
            </>}
            {(!twoStep || pg === 2) && <>
            <label htmlFor="submit-send-to">Send to</label>
            <SendToSelect id="submit-send-to" team={team} value={checkTo} disabled={pending} onChange={setCheckTo} />
            </>}
          </div>
        );
      })()}

      <div className="flex flex-wrap items-center gap-2.5">
        {has("forward") && <Button variant="primary" busy={pending} onClick={() => run("forward", `${r.code} sent to ${inch}`)}>{isO ? ORDER_ACTION_LABEL.forward : ACTION_LABEL.forward}</Button>}
        {has("send") && <Button variant="primary" busy={pending} onClick={() => run("send", `${r.code} mockup sent to customer`)}>{ACTION_LABEL.send}</Button>}
        {has("release") && <Button variant="primary" busy={pending} onClick={() => run("release", `${r.code} released to production`)}>{ORDER_ACTION_LABEL.release}</Button>}
        {has("assign") && <Button variant="primary" spinner={false} busy={pending} disabled={!designer} onClick={() => run("assign", `${r.code} assigned`)}>{ACTION_LABEL.assign}</Button>}
        {has("test_print") && <Button variant="primary" busy={pending} onClick={() => run("test_print", `${r.code} test print sent to Printing`)}>🖨 {ORDER_ACTION_LABEL.test_print}</Button>}
        {has("produce") && <Button variant="primary" busy={pending} onClick={() => run("produce", `${r.code} sent to production`)}>{ORDER_ACTION_LABEL.produce}</Button>}
        {has("approve") && <Button variant={isO ? "default" : "primary"} busy={pending} onClick={() => run("approve", `${r.code} Rev ${r.rev} sent to Admin`)}>{isO ? ORDER_ACTION_LABEL.approve : ACTION_LABEL.approve}</Button>}
        {has("submit") && byArticle && (
          <label className="flex items-center gap-2 text-xs font-semibold text-muted">
            Send to
            <Select aria-label="Send to" value={sendTo} disabled={pending} onChange={(e) => setSendTo(e.target.value as typeof sendTo)} className="w-auto!">
              <optgroup label="Mockup team"><option value="incharge">{d.incharges?.mockup ? `${d.incharges.mockup} · ` : "Mockup "}Incharge</option></optgroup>
              <optgroup label="Filing team"><option value="filing">{d.incharges?.filing ? `${d.incharges.filing} · ` : "Filing "}Incharge</option></optgroup>
              <option value="admin">Admin</option>
            </Select>
          </label>
        )}
        {has("submit") && !(plain && slot) && mainButton}
        {has("back") && !backing && <Button busy={pending} onClick={() => setBacking(true)}>{back}</Button>}
      </div>
      </div>
      {/* Cancel and Submit in the side panel's head bar (owner 2026-11-12). */}
      {plain && slot && has("submit") && createPortal(<>
        {/* Page 2: Back where Cancel is (owner 2026-11-20). */}
        {twoStep && pg === 2
          ? <Button small className="!py-2 w-20 justify-center" disabled={pending} title="Back to the print files and machine" onClick={() => { setError(""); setPage(1); }}>← Back</Button>
          : <Button small className="!py-2 w-20 justify-center" onClick={onCancel}>Cancel</Button>}
        {mainButton}
      </>, slot)}
      {backing && (
        <div className="flex flex-col gap-2 rounded-lg border border-bad bg-surface p-3">
          <Field label="Why are you sending it back?">
            <Textarea autoFocus value={reason} onChange={(e) => setReason(e.target.value)} />
          </Field>
          <div className="flex flex-wrap gap-2">
            <Button variant="primary" busy={pending} disabled={!reason.trim()} onClick={() => run("back", `${r.code} sent back`, reason)}>{back}</Button>
            <Button busy={pending} onClick={() => { setBacking(false); setReason(""); }}>Cancel</Button>
          </div>
        </div>
      )}
    </div>
  );
}
