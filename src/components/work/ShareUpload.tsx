"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ErrorBox } from "@/components/ui/Field";
import { Spinner } from "@/components/ui/Loaders";
import { useToast } from "@/components/ui/Toast";
import type { DraftFile } from "@/lib/domain/request";
import { downloadFolder, folderRoot, makeShareFolder, readShareFiles, removeShareFolder, requestShareAccess, shareStatus, shareSupported, writeShareFile } from "@/lib/storage/share-client";
import { commonFolder, PORTAL_DIR, PRINT_FILES_DIR, safeSegment, shareFolder, shareUnc, type ShareRequest } from "@/lib/storage/share-paths";
import { FolderPicker } from "./FolderPicker";

type State = "loading" | "unsupported" | "none" | "prompt" | "connected";

/**
 * The saved folder's status, but never waiting forever (owner 2026-11-20): with the server or USB not reachable the
 * browser can take very long to answer, and the upload box stayed empty. After this long it counts as not reachable.
 */
const STATUS_WAIT_MS = 5000;
const shareStatusSoon = () => Promise.race([
  shareStatus(),
  new Promise<never>((_, no) => setTimeout(() => no(new Error("timeout")), STATUS_WAIT_MS)),
]);

/** Said when the office server is not connected or not reachable (owner 2026-11-07). */
export const CONNECT_FIRST = "Connect your local server first";

/** Hidden Windows / Mac files and Office lock files a picked folder may hold. */
const JUNK = /^(desktop\.ini|thumbs\.db|\.ds_store|~\$.*|.*\.tmp)$/i;

/** Files copied to the server at the same time (owner 2026-11-13: 8 made Chrome stop responding, so one by one again). */
const COPY_AT_ONCE = 1;
/** Longest Windows path the server takes. */
const MAX_PATH = 259;

/** Why one file did not save, in a few words. */
function whyNot(e: unknown, f: File): string {
  if (e instanceof RangeError) return "path too long, use shorter folder names";
  if (e instanceof TypeError) return "name not allowed, rename it";
  // NotFound / NotReadable on a reachable server: the file on this PC could not be read (moved, or a OneDrive
  // file not downloaded yet).
  if (e instanceof DOMException && (e.name === "NotFoundError" || e.name === "NotReadableError")) {
    return f.size === 0 ? "empty or not on this PC" : "cannot read it on this PC (moved, or OneDrive online-only)";
  }
  return e instanceof Error ? e.message : String(e);
}


/**
 * Where this PC's folder is, for Copy path (owner 2026-11-16): the path written when the folder was changed, else
 * the server's. `again` re-reads it after a change.
 */
function useFolderRoot(again: unknown = null): string | undefined {
  const [root, setRoot] = useState<string | undefined>(undefined);
  useEffect(() => {
    let live = true;
    folderRoot().then((r) => { if (live) setRoot(r ?? undefined); });
    return () => { live = false; };
  }, [again]);
  return root;
}

/** Can this browser reach the office server folder right now? Throws when not. */
async function reach(dir: FileSystemDirectoryHandle) {
  await dir.getDirectoryHandle(PORTAL_DIR, { create: true });
}

/**
 * An order's print files go to the office server \\srv-1\F, not the cloud (owner 2026-11-07: a folder of 100+ CDR / AI
 * files). The designer picks the whole folder (its folders inside are kept) or some files; the browser writes them to
 * "JNS Portal\Filing Incharge\<designer>\<customer>\<code> - <title>\print-files-rev-<n>\…". Only the paths are saved.
 */
export function ShareUpload({ req, rev, files, onChange, disabled = false, folder = PRINT_FILES_DIR, filesOnly = false, parts, title = "Print files" }: {
  req: ShareRequest; rev?: string; files: DraftFile[]; onChange: (files: DraftFile[]) => void; disabled?: boolean;
  /**
   * The print folder: `print-files`, a test print's `test-print-rev-n` (owner 2026-11-11), or a shortfall's
   * `shortfalls/<code>` as segments (owner 2026-11-18: the fixed files, same flow as an order's).
   */
  folder?: string | string[];
  /** The heading ("Fixed files" for a shortfall). */
  title?: string;
  /** A test print (owner 2026-11-16): the designer gives files, not a folder; the app still makes the folder. */
  filesOnly?: boolean;
  /** The article's parts: each file can be ticked for Printing and chosen as a part's artwork picture (owner 2026-11-16). */
  parts?: string[];
}) {
  const [state, setState] = useState<State>("loading");
  const [error, setError] = useState("");
  // The folder this PC connected (owner 2026-11-07: files went somewhere else); the browser only knows its name.
  const [dirName, setDirName] = useState("");
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const [over, setOver] = useState(false);
  // Picking or changing the folder asks Admin's PIN first (owner 2026-11-16).
  const [picking, setPicking] = useState(false);
  const [picks, setPicks] = useState(0);
  const rootPath = useFolderRoot(picks);
  const folderInput = useRef<HTMLInputElement>(null);
  const filesInput = useRef<HTMLInputElement>(null);
  // One "print-files" folder per order, no Rev folders (owner 2026-11-07): every new upload replaces it, so the
  // server always has only the latest files.
  const base = [PORTAL_DIR, ...shareFolder(req), ...[folder].flat()];

  // The newest list and a queue (owner 2026-11-16): a part's file can be added while another one still saves; they
  // are saved one after the other, each on top of the list the one before left.
  const filesRef = useRef(files);
  useEffect(() => { filesRef.current = files; }, [files]);
  const queue = useRef<Promise<unknown>>(Promise.resolve());
  const enqueue = <T,>(job: () => Promise<T>): Promise<T> => {
    const run = queue.current.then(job, job);
    queue.current = run.catch(() => {});
    return run;
  };

  // The saved folder not answering in time: the same "Connect local server" box as no folder (owner 2026-11-20).
  useEffect(() => {
    let live = true;
    (shareSupported() ? shareStatusSoon() : Promise.reject(new Error("unsupported")))
      .then((s) => { if (live) { setDirName(s.dir?.name ?? ""); setState(s.permission === "none" ? "none" : s.permission === "granted" ? "connected" : "prompt"); } })
      .catch(() => { if (live) setState(shareSupported() ? "none" : "unsupported"); });
    return () => { live = false; };
  }, []);
  // React has no prop for picking a folder.
  useEffect(() => { folderInput.current?.setAttribute("webkitdirectory", ""); }, [state]);

  /**
   * First time or Change: the PIN, then pick any folder (owner 2026-11-16: the server, or a USB when it is down).
   * Otherwise the saved folder is allowed again for this session (one click, no PIN).
   */
  // Connect / Allow access running (owner 2026-11-20): a spinner on the button, so a second click does not happen.
  const [connecting, setConnecting] = useState(false);
  async function connect(fresh = false) {
    setError("");
    setConnecting(true);
    try {
      if (fresh) return setPicking(true);
      // Not answering: pick a folder again (the PIN, then the server or a USB), like the first time.
      const s = await shareStatusSoon().catch(() => null);
      if (!s) return setPicking(true);
      if (!s.dir || s.permission === "none") return setPicking(true);
      if (s.permission !== "granted" && (await requestShareAccess(s.dir)) !== "granted") return setError(`${CONNECT_FIRST}: allow access to ${s.dir.name}.`);
      await reach(s.dir);
      setDirName(s.dir.name);
      setState("connected");
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      setError(`${CONNECT_FIRST}: the folder is not reachable. Check the network or the USB.`);
    } finally {
      setConnecting(false);
    }
  }
  async function picked(dir: Awaited<ReturnType<typeof shareStatus>>["dir"] & object) {
    setPicks((n) => n + 1);
    await reach(dir);
    setDirName(dir.name);
    setState("connected");
  }

  /** `replace`: the picked files take the place of every file saved before (owner 2026-11-12); `add`: they join them. */
  async function save(picked: Picked[], mode: "replace" | "add" = "replace", opts: { part?: string | null } = {}): Promise<DraftFile[]> {
    if (!picked.length) return [];
    setError("");
    const s = await shareStatus().catch(() => null);
    if (!s?.dir || s.permission !== "granted") { setState(s?.dir ? "prompt" : "none"); setError(CONNECT_FIRST); return []; }
    try { await reach(s.dir); } catch { setError(`${CONNECT_FIRST}: ${s.dir.name} is not reachable. Check the network or the USB.`); return []; }
    // A fresh upload replaces what is in the order's folder (the files sent back), so only the latest set stays.
    const cur = filesRef.current;
    const fresh = mode === "replace" || !cur.length;
    if (fresh) {
      try { await removeShareFolder(s.dir, base); } catch { /* nothing there yet */ }
    }
    // Windows' own hidden files in a folder (desktop.ini, Thumbs.db…) and Office lock files are not print files.
    const todo = picked.filter((x) => !JUNK.test(x.file.name));
    setBusy({ done: 0, total: todo.length });
    const out: DraftFile[] = [];
    // A file that will not save (a name the browser refuses, a path too long for Windows, a file that cannot be read
    // on this PC) is skipped and named, with why; the rest still go (owner 2026-11-07). Only a lost server stops it.
    const skipped: string[] = [];
    let lost = "";
    try {
      // Several files on their way at once (owner 2026-11-13: one by one was slow): the browser waits on the network
      // for each file, so the waits overlap. The folders are made first, one by one, so the copies don't race on them.
      const items = todo.map(({ file: f, rel: path }) => {
        // A picked folder keeps its own folders inside ("Order files/Front/logo.cdr").
        const rel = path.split("/").filter(Boolean);
        const dirs = rel.slice(0, -1).map(safeSegment);
        const name = safeSegment(rel[rel.length - 1] ?? f.name);
        return { f, dirs, name, full: shareUnc([...base, ...dirs, name].join("/")) };
      });
      for (const key of [...new Set(items.map((x) => x.dirs.join("/")))].sort()) {
        await makeShareFolder(s.dir, [...base, ...(key ? key.split("/") : [])]);
      }
      const root = s.dir;
      const saved: (DraftFile | null)[] = items.map(() => null);
      let next = 0;
      let done = 0;
      let stop: unknown = null;
      const worker = async () => {
        while (stop === null && next < items.length) {
          const k = next++;
          const { f, dirs, name, full } = items[k];
          try {
            // Windows paths over 260 characters cannot be written on the server.
            if (full.length > MAX_PATH) throw new RangeError("path too long");
            await writeShareFile(root, [...base, ...dirs], name, f);
            saved[k] = { id: crypto.randomUUID(), provider: "share", key: [...base, ...dirs, name].join("/"), name: [...dirs, name].join("/"),
              mime: f.type || "application/octet-stream", size: f.size, part: opts.part ?? null, shareRoot: rootPath ?? null };
          } catch (e) {
            // Is the server still there? If not, every copy stops and it is said; if it is, only this file failed.
            if (!(e instanceof RangeError) && !(await reach(root).then(() => true, () => false))) { stop ??= e; return; }
            skipped.push(`${[...dirs, name].join("/")} (${whyNot(e, f)})`);
          }
          done += 1;
          setBusy({ done, total: todo.length });
        }
      };
      await Promise.all(Array.from({ length: Math.min(COPY_AT_ONCE, items.length) }, worker));
      // In the order they were picked, whichever finished first.
      out.push(...saved.filter((x): x is DraftFile => x !== null));
      if (stop !== null) throw stop;
    } catch (e) {
      lost = `Saving to the folder stopped after ${out.length} of ${todo.length} files (${e instanceof Error ? e.message : String(e)}). Check the network or the USB and pick them again; saved files are replaced.`;
    } finally {
      setError([lost, skipped.length ? `Not saved (${skipped.length}): ${skipped.join(", ")}. Fix them and pick again; saved files are replaced.` : ""].filter(Boolean).join(" "));
      setBusy(null);
      // Same path again (picked twice): one entry.
      const keys = new Set(out.map((x) => x.key));
      // A part's new file takes the place of its old one (off the list and off the folder).
      const replaced = out.length && opts.part ? cur.filter((x) => x.part === opts.part && !keys.has(x.key)) : [];
      replaced.forEach((x) => void removeShareFile(x.key));
      if (out.length || fresh) {
        const next = [...(fresh ? [] : cur.filter((x) => !keys.has(x.key) && !replaced.includes(x))), ...out];
        filesRef.current = next;
        onChange(next);
      }
    }
    return out;
  }

  // The path written when this PC's folder was changed, else the server's (owner 2026-11-16).
  const path = shareUnc(base.join("/"), rootPath);
  // A test print (owner 2026-11-16): one line per part, the designer adds each part's file one by one.
  const perPart = filesOnly && !!parts;
  // Any folder (owner 2026-11-16): the server, or a USB when it is down; only Admin's PIN changes it.
  const blocked = disabled || !!busy;
  const pct = busy && busy.total ? Math.round((busy.done / busy.total) * 100) : 0;

  async function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setOver(false);
    if (blocked || state !== "connected") return;
    void save(await droppedFiles(e.dataTransfer));
  }

  // Checking the folder (owner 2026-11-20): a spinner, not an empty space, until the answer or the 5 seconds.
  if (state === "loading") return (
    <section aria-label="Print files" className="flex flex-col gap-4">
      <span className="text-sm font-bold">{title}{rev && <span className="ml-1 font-mono text-xs font-semibold text-muted">Rev {rev}</span>}</span>
      <div className="flex items-center justify-center gap-3 bg-sunken px-4 py-6 text-sm text-muted"><Spinner className="size-5" /> Connecting to the local server…</div>
    </section>
  );
  if (state === "unsupported") return <ErrorBox>This browser cannot save to the local server. Use Chrome or Edge on an office PC.</ErrorBox>;
  return (
    <section aria-label="Print files" className="flex flex-col gap-4">
      {picking && <FolderPicker onPicked={picked} onClose={() => setPicking(false)} />}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <span className="text-sm font-bold">{title}{rev && <span className="ml-1 font-mono text-xs font-semibold text-muted">Rev {rev}</span>}</span>
        {/* Where they go (owner 2026-11-16): the folder this PC was set to, by name. */}
        {state === "connected" && (
          <span className="flex items-center gap-2 text-xs text-muted">
            <span aria-hidden className="keep-round size-2 rounded-full bg-ok" />
            <>Saving to <b className="font-mono text-ink">{dirName || "the chosen folder"}</b></>
            <button type="button" disabled={!!busy} className="cursor-pointer font-semibold text-accent hover:underline disabled:opacity-50" onClick={() => void connect(true)}>Change</button>
          </span>
        )}
      </div>

      {error && <ErrorBox>{error}</ErrorBox>}

      {state !== "connected" ? (
        <div className="flex flex-col items-center gap-3 bg-bad-soft px-4 py-6 text-center">
          <span aria-hidden className="text-2xl">🔌</span>
          <b className="text-sm text-bad">{CONNECT_FIRST}</b>
          <span className="max-w-sm text-xs text-muted">{state === "none"
            ? <>Order files are saved in an office folder, not the cloud. Admin picks it once with the folder PIN: the local server <b className="font-mono text-ink">\\srv-1\F</b>, or a USB when the server is down.</>
            : "Allow access to the local server again for this session."}</span>
          <Button variant="primary" small busy={connecting} onClick={() => void connect()}>{state === "none" ? "Connect local server" : "Allow access"}</Button>
        </div>
      ) : (
        <>
          <input ref={folderInput} type="file" multiple hidden onChange={(e) => { void save(fromInput(e.target.files), "replace"); e.target.value = ""; }} />
          <input ref={filesInput} type="file" multiple hidden onChange={(e) => { void save(fromInput(e.target.files), "replace"); e.target.value = ""; }} />
          {/* Drop the order folder here, or choose it (owner 2026-11-07: one folder with many folders inside). Once saved,
              only the green box stays, with Replace folder · Replace files · Remove (owner 2026-11-12: no Add files). */}
          {!perPart && (!files.length || busy) && <div onDragOver={(e) => { e.preventDefault(); if (!blocked) setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => void onDrop(e)}
            className={`flex flex-col items-center gap-3 border-2 border-dashed px-4 py-6 text-center transition-colors ${
              over ? "border-brand bg-accent-soft" : "border-line bg-sunken"} ${blocked && !busy ? "opacity-60" : ""}`}>
            {busy ? (
              <div className="flex w-full max-w-sm flex-col gap-2">
                <span className="text-sm font-semibold">Saving to {dirName || "the folder"}…</span>
                <div className="h-2 w-full overflow-hidden bg-line" role="progressbar" aria-label="Saving" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full bg-brand transition-[width]" style={{ width: `${pct}%` }} />
                </div>
                <span className="font-mono text-xs text-muted">{busy.done} of {busy.total} files · {pct}%</span>
              </div>
            ) : (
              <>
                <FolderIcon className="size-9 text-muted" />
                <span className="text-sm"><b>{filesOnly ? "Drop the files here" : "Drop the order folder here"}</b> <span className="text-muted">or</span></span>
                <div className="flex flex-wrap justify-center gap-2">
                  {!filesOnly && <Button variant="primary" small disabled={blocked} onClick={() => folderInput.current?.click()}>Choose folder</Button>}
                  <Button variant={filesOnly ? "primary" : "default"} small disabled={blocked} onClick={() => filesInput.current?.click()}>{filesOnly ? "Choose files" : "Add files"}</Button>
                </div>
                <span className="text-xs text-muted">CDR, AI, PDF… any size. Folders inside are kept. Replaces the files sent back before.</span>
              </>
            )}
          </div>}
        </>
      )}

      {!perPart && files.length > 0 && !busy && (
        <div onDragOver={(e) => { e.preventDefault(); if (!blocked && state === "connected") setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => void onDrop(e)}
          className={over ? "ring-2 ring-brand" : ""}>
          <FileSummary files={files} path={path} done action={blocked || state !== "connected" ? undefined : (
            <span className="flex items-center gap-3 text-xs font-semibold">
              {!filesOnly && <button type="button" className="cursor-pointer text-accent hover:underline" onClick={() => folderInput.current?.click()}>Replace folder</button>}
              <button type="button" className="cursor-pointer text-accent hover:underline" onClick={() => filesInput.current?.click()}>Replace files</button>
              <button type="button" className="cursor-pointer text-bad hover:underline" onClick={() => onChange([])}>Remove</button>
            </span>
          )} />
        </div>
      )}
      {!perPart && parts && files.length > 0 && !busy && <PrintPicks code={req.code} files={files} parts={parts} onChange={onChange} disabled={disabled} />}
      {perPart && state === "connected" && (
        <PartFiles code={req.code} files={files} parts={parts!} onChange={(f) => { filesRef.current = f; onChange(f); }} disabled={disabled} saving={!!busy}
          latest={filesRef} add={(file, part) => enqueue(() => save([{ file, rel: file.name }], "add", { part }))} />
      )}
    </section>
  );
}

/** Takes one file off the local folder (a part's file replaced or removed). Quiet when it is already gone. */
async function removeShareFile(key: string) {
  try {
    const s = await shareStatus();
    if (!s.dir || s.permission !== "granted") return;
    const path = key.split("/");
    let dir: FileSystemDirectoryHandle = s.dir;
    for (const seg of path.slice(0, -1)) dir = await dir.getDirectoryHandle(seg);
    await dir.removeEntry(path.at(-1)!);
  } catch { /* already gone */ }
}

/**
 * A test print's files, one line per part (owner 2026-11-16): "+ Add file" saves that part's JPEG in the order's
 * folder and makes it the part's artwork picture; ☑ = Printing downloads it. Other files (not a part) go under.
 */
function PartFiles({ files, parts, onChange, add, disabled, saving, latest }: {
  code: string; files: DraftFile[]; parts: string[]; onChange: (files: DraftFile[]) => void; disabled: boolean; saving: boolean;
  add: (file: File, part: string | null) => Promise<DraftFile[]>;
  /** The newest list (saves finish after this render). */
  latest: React.RefObject<DraftFile[]>;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState<string | null | undefined>(undefined);
  // The lines still saving (several at once, owner 2026-11-16: one file saving doesn't stop the others).
  const [working, setWorking] = useState<Set<string>>(new Set());
  const busyOn = (k: string, on: boolean) => setWorking((x) => { const n = new Set(x); if (on) n.add(k); else n.delete(k); return n; });
  const [error, setError] = useState("");
  // Previews of the pictures picked on this PC (the files themselves are on the local folder).
  const [previews, setPreviews] = useState<Record<string, string>>({});

  const done = parts.filter((p) => files.some((f) => f.part === p)).length;
  const others = files.filter((f) => !f.part || !parts.includes(f.part));
  const pick = (part: string | null) => { setTarget(part); setError(""); input.current?.click(); };

  async function picked(file: File) {
    const part = target ?? null;
    setTarget(undefined);
    if (part && !isPicture({ name: file.name, mime: file.type })) return setError(`${part}: use a JPEG or PNG picture.`);
    const line = part ?? "other";
    busyOn(line, true);
    const [saved] = await add(file, part).catch(() => [] as DraftFile[]);
    // The part's file is the artwork's picture as it is on the office server (owner 2026-11-17: no cloud copy).
    if (saved) setPreviews((x) => ({ ...x, [saved.key]: URL.createObjectURL(file) }));
    busyOn(line, false);
  }
  function remove(f: DraftFile) {
    void removeShareFile(f.key);
    onChange(latest.current.filter((x) => x.key !== f.key));
  }

  const row = (label: string, f: DraftFile | undefined, part: string | null) => (
    <li key={label} className="flex min-h-14 flex-wrap items-center gap-3 border-b border-line py-2 text-sm">
      <input type="checkbox" aria-label={`Print ${label}`} title="Ticked: Printing downloads it" className="size-4 accent-[var(--brand)]"
        checked={!!f && !f.noPrint} disabled={!f || disabled} onChange={(e) => f && onChange(latest.current.map((x) => (x.key === f.key ? { ...x, noPrint: !e.target.checked } : x)))} />
      {part !== null && <b className="w-24 flex-none">{label}</b>}
      {f ? (
        <span className="flex min-w-0 flex-1 items-center gap-2">
          {/* eslint-disable-next-line @next/next/no-img-element -- a local preview */}
          {previews[f.key] && <img src={previews[f.key]} alt="" className="size-10 flex-none border border-line object-cover" />}
          <span className={`min-w-0 truncate ${f.noPrint ? "text-muted line-through" : ""}`}>{f.name}</span>
        </span>
      ) : <span className="flex-1" />}
      {working.has(part ?? "other") && !f ? <span className="text-xs text-muted">Saving…</span> : f ? (
        <span className="flex gap-3 text-xs font-semibold">
          {part !== null && (working.has(part) ? <span className="text-muted">Saving…</span>
            : <button type="button" disabled={disabled} className="cursor-pointer text-accent hover:underline disabled:opacity-50" onClick={() => pick(part)}>Replace</button>)}
          <button type="button" disabled={disabled} className="cursor-pointer text-bad hover:underline disabled:opacity-50" onClick={() => remove(f)}>✕</button>
        </span>
      ) : (
        <Button small disabled={disabled} onClick={() => pick(part)}>+ Add file</Button>
      )}
    </li>
  );

  return (
    <div className="flex flex-col gap-2">
      <input ref={input} type="file" hidden accept={target ? "image/jpeg,image/png" : undefined}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) void picked(f); e.target.value = ""; }} />
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-bold">Test print files</span>
        <span className={`text-xs font-semibold ${done === parts.length ? "text-ok" : "text-bad"}`}>Parts: {done} of {parts.length}</span>
      </div>
      {parts.length === 0 && <span className="text-xs text-muted">This article has no parts in its style (Administration → Styles).</span>}
      <ul className="m-0 flex list-none flex-col p-0">
        {parts.map((p) => row(p, files.find((f) => f.part === p), p))}
      </ul>
      <div className="mt-2 flex items-center justify-between gap-2">
        <span className="text-sm font-semibold">Other files <span className="text-xs font-normal text-muted">optional</span></span>
        <Button small disabled={disabled} onClick={() => pick(null)}>{working.has("other") ? "Saving…" : "+ Add file"}</Button>
      </div>
      {others.length > 0 && <ul className="m-0 flex list-none flex-col p-0">{others.map((f) => row(f.key, f, null))}</ul>}
      {saving && <span className="text-xs text-muted">Saving to the folder…</span>}
      {error && <ErrorBox>{error}</ErrorBox>}
    </div>
  );
}

const isPicture = (f: { name: string; mime: string }) => f.mime.startsWith("image/") || /\.(jpe?g|png)$/i.test(f.name);

/**
 * Every uploaded file (owner 2026-11-16): ☑ = Printing downloads it; a JPEG can be chosen as one part's picture, which
 * the job sheet's artwork shows from the office server (one file per part; owner 2026-11-17: not copied to the cloud).
 * The designer gives the files once, nothing twice.
 */
function PrintPicks({ files, parts, onChange, disabled }: { code: string; files: DraftFile[]; parts: string[]; onChange: (files: DraftFile[]) => void; disabled: boolean }) {
  const chosen = parts.filter((p) => files.some((f) => f.part === p)).length;
  function setPart(f: DraftFile, part: string) {
    onChange(files.map((x) => (x.key === f.key ? { ...x, part: part || null } : x.part === part && part ? { ...x, part: null } : x)));
  }
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <span className="text-sm font-bold">Files for printing &amp; parts</span>
        {parts.length > 0 && <span className={`text-xs font-semibold ${chosen === parts.length ? "text-ok" : "text-bad"}`}>Parts chosen: {chosen} of {parts.length}</span>}
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {files.map((f) => (
          <li key={f.key} className="flex flex-wrap items-center gap-3 border-b border-line py-2 text-sm">
            <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2" title="Ticked: Printing downloads it">
              <input type="checkbox" className="size-4 accent-[var(--brand)]" checked={!f.noPrint} disabled={disabled}
                onChange={(e) => onChange(files.map((x) => (x.key === f.key ? { ...x, noPrint: !e.target.checked } : x)))} />
              <span className={`min-w-0 truncate ${f.noPrint ? "text-muted line-through" : ""}`}>{f.name}</span>
            </label>
            {isPicture(f) && parts.length > 0 && (
              <select aria-label={`Part for ${f.name}`} value={f.part ?? ""} disabled={disabled}
                onChange={(e) => setPart(f, e.target.value)}
                className="h-8 w-40 border border-line bg-surface px-2 text-sm">
                <option value="">No part</option>
                {parts.map((p) => <option key={p} value={p}>{p}{files.some((x) => x.part === p && x.key !== f.key) ? " (taken)" : ""}</option>)}
              </select>
            )}
          </li>
        ))}
      </ul>
      {parts.some((p) => !files.some((f) => f.part === p)) && (
        <span className="text-xs text-muted">Not chosen yet: {parts.filter((p) => !files.some((f) => f.part === p)).join(", ")}</span>
      )}
    </div>
  );
}

/** A folder icon (line drawing, follows the text colour). */
const FolderIcon = ({ className = "" }: { className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinejoin="round">
    <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6h4.4l2 2h8.6A1.5 1.5 0 0 1 21 9.5v8A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" />
  </svg>
);

const sizeText = (b: number) => (b >= 1073741824 ? `${(b / 1073741824).toFixed(1)} GB` : b >= 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);


/** A folder's Windows path with Copy path (the files box, and an add-on's last-time folder). */
export function PathLine({ path }: { path: string }) {
  const toast = useToast();
  return (
    <div className="flex items-center gap-2 bg-surface px-2.5 py-1.5">
      <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-muted" title={path}>{path}</span>
      <button type="button" className="flex-none cursor-pointer text-xs font-semibold text-accent hover:underline"
        onClick={() => void navigator.clipboard.writeText(path).then(() => toast("Path copied · paste it in File Explorer"))}>Copy path</button>
    </div>
  );
}

/**
 * "142 files · 3 folders · 1.2 GB", the folder's path with Copy path, and the files grouped by folder. `done` (the
 * designer's own upload) shows it in green with ✓.
 */
function FileSummary({ files, path, onClear, done = false, action, children }: {
  files: { key: string; name: string; size?: number }[]; path: string; onClear?: () => void; done?: boolean;
  /** A button at the right of the heading (Printing's Download, owner 2026-11-11: one box, not two). */
  action?: React.ReactNode;
  /** Lines under the heading inside the box (the Download's note and error). */
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const folderOf = (n: string) => n.split("/").slice(0, -1).join("/");
  const groups = [...new Set(files.map((f) => folderOf(f.name)))].sort();
  const nFolders = groups.filter(Boolean).length;
  const total = files.reduce((a, f) => a + (f.size ?? 0), 0);
  return (
    <div className={`flex flex-col gap-2 border-l-[3px] px-3.5 py-3 ${done ? "border-ok bg-ok-soft" : "border-accent bg-accent-soft"}`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* "Show files" on the left, next to the count (owner 2026-11-11). */}
        <span className="flex flex-wrap items-center gap-2 text-sm">
          <FolderIcon className={`size-5 ${done ? "text-ok" : "text-accent"}`} />
          <b>{done ? "✓ " : ""}{files.length} file{files.length > 1 ? "s" : ""}</b>
          <span className="text-muted">{nFolders ? `· ${nFolders} folder${nFolders > 1 ? "s" : ""}` : ""}{total ? ` · ${sizeText(total)}` : ""}{done ? " · on the local server" : ""}</span>
          <button type="button" className="ml-1 cursor-pointer text-xs font-semibold text-accent hover:underline" onClick={() => setOpen(!open)}>{open ? "Hide files" : "Show files"}</button>
        </span>
        {onClear && <button type="button" className="cursor-pointer text-xs font-semibold text-bad hover:underline" onClick={onClear}>Remove</button>}
        {action}
      </div>
      {children}
      {path && <PathLine path={path} />}
      {open && (
        <div className="max-h-56 overflow-y-auto bg-surface px-2.5 py-2 font-mono text-[11px]">
          {groups.map((g) => (
            <div key={g || "."} className="flex flex-col py-0.5">
              {g && <span className="font-semibold text-ink">{g}/</span>}
              {files.filter((f) => folderOf(f.name) === g).map((f) => (
                <span key={f.key} className={`flex justify-between gap-3 text-muted ${g ? "pl-3" : ""}`}>
                  <span className="min-w-0 truncate">{f.name.split("/").pop()}</span>
                  {f.size !== undefined && <span className="flex-none">{sizeText(f.size)}</span>}
                </span>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** A picked or dropped file with its path inside what was picked ("Order files/Front/logo.cdr"). */
type Picked = { file: File; rel: string };

const fromInput = (list: FileList | null): Picked[] => [...(list ?? [])].map((file) => ({ file, rel: file.webkitRelativePath || file.name }));

/** Files of a drop, folders opened all the way down (their paths kept). */
async function droppedFiles(dt: DataTransfer): Promise<Picked[]> {
  const out: Picked[] = [];
  const walk = async (entry: FileSystemEntry, at: string): Promise<void> => {
    if (entry.isFile) {
      const file = await new Promise<File>((ok, no) => (entry as FileSystemFileEntry).file(ok, no));
      out.push({ file, rel: `${at}${entry.name}` });
    } else if (entry.isDirectory) {
      const reader = (entry as FileSystemDirectoryEntry).createReader();
      // A folder is read in batches until an empty one.
      for (;;) {
        const batch = await new Promise<FileSystemEntry[]>((ok, no) => reader.readEntries(ok, no));
        if (!batch.length) break;
        for (const e of batch) await walk(e, `${at}${entry.name}/`);
      }
    }
  };
  // Entries must be taken before the first await (the drop's data goes away after it).
  const entries = [...dt.items].map((i) => i.webkitGetAsEntry()).filter((e): e is FileSystemEntry => !!e);
  for (const e of entries) await walk(e, "");
  return out;
}

/** Staff view of an order's office server files (owner 2026-11-07): how many, the folder path to open, the list. */
export function ShareFiles({ files, download }: {
  files: { key: string; name: string; size?: number; shareRoot?: string | null }[];
  /** Printing (owner 2026-11-11): a Download button, copying the files into this folder ("OR-1003-1 - Customer"). */
  download?: string;
}) {
  if (!files.length) return null;
  // Where the files were saved (owner 2026-11-16: a USB's "E:\" too), the same on every PC; none = the server.
  const root = files.find((f) => f.shareRoot)?.shareRoot ?? undefined;
  return (
    // Printing: the Download inside the same box, no server path (owner 2026-11-11).
    download ? <ShareDownload files={files} folder={download} /> : <FileSummary files={files} path={shareUnc(commonFolder(files), root)} />
  );
}

/**
 * "⬇ Download" for Printing (owner 2026-11-11): the browser reads the files from the office server and saves them in
 * Downloads (picked once) in a folder per order, "<order> - <customer>", sub-folders kept. Chrome / Edge only.
 */
function ShareDownload({ files, folder }: { files: { key: string; name: string; size?: number }[]; folder: string }) {
  const toast = useToast();
  const [busy, setBusy] = useState<number | null>(null);
  const [error, setError] = useState("");
  const name = safeSegment(folder);
  async function run() {
    setError("");
    // Not connected (no server picked, no access, or another folder picked) says so (owner 2026-11-11: it said a file
    // was gone instead); only a file missing on a reachable server is "upload again".
    const notConnected = `${CONNECT_FIRST}.`;
    const fail = setError;
    let copying = false;
    try {
      const s = await shareStatus();
      if (!s.dir || s.permission === "none") return fail(notConnected);
      if (s.permission !== "granted" && (await requestShareAccess(s.dir)) !== "granted") return fail(notConnected);
      try { await s.dir.getDirectoryHandle(PORTAL_DIR); } catch { return fail(notConnected); }
      // One folder per order inside Downloads (owner 2026-11-11), sub-folders kept; Downloads is picked once. Asked
      // before reading, while the click still counts (the browser opens the picker only right after a click).
      const dest = await downloadFolder();
      setBusy(0);
      copying = true;
      const read = await readShareFiles(s.dir, files, setBusy);
      for (const f of read) {
        const to = f.name.split("/");
        await writeShareFile(dest, [name, ...to.slice(0, -1)], to.at(-1)!, f.file);
      }
      toast(`${read.length} file${read.length > 1 ? "s" : ""} saved in ${dest.name}/${name}`);
    } catch (e) {
      if (e instanceof DOMException && e.name === "AbortError") return;
      fail(copying && e instanceof DOMException && e.name === "NotFoundError"
        ? "A file is not on the local server any more. Ask the designer to upload the print files again."
        : copying ? `Could not download the files: ${e instanceof Error ? e.message : String(e)}` : notConnected);
    } finally {
      setBusy(null);
    }
  }
  const ok = shareSupported();
  return (
    <FileSummary files={files} path="" action={ok && (
      <Button variant="primary" spinner={false} disabled={busy !== null} onClick={() => void run()}
        className="min-w-[170px] justify-center !px-4 whitespace-nowrap tabular-nums shadow-[0_3px_10px_rgba(35,31,32,.12)] max-sm:w-full">
        <svg viewBox="0 0 24 24" aria-hidden className="size-4" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
        </svg>
        {/* Short in both states, so the button keeps its size (owner 2026-11-11). */}
        {busy !== null ? `Downloading ${busy}/${files.length}` : `Download ${files.length} file${files.length > 1 ? "s" : ""}`}
      </Button>
    )}>
      {/* No note (owner 2026-11-11): the order number says it; only when the browser can't download. */}
      {!ok && <span className="text-xs text-muted">Download works in Chrome or Edge on an office PC.</span>}
      {error && <ErrorBox>{error}</ErrorBox>}
    </FileSummary>
  );
}

