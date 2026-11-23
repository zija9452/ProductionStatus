"use client";

import { del, get, set } from "idb-keyval";

/**
 * Office share (\\srv-1\F\JNS Portal) access from the staff browser via the File System Access API.
 * Chrome/Edge only. The folder handle is kept in IndexedDB; the browser asks again for permission
 * once per session.
 */

type Dir = FileSystemDirectoryHandle & {
  queryPermission(o: { mode: "readwrite" }): Promise<PermissionState>;
  requestPermission(o: { mode: "readwrite" }): Promise<PermissionState>;
};
declare global {
  interface Window { showDirectoryPicker?: (o?: { id?: string; mode?: "readwrite" }) => Promise<FileSystemDirectoryHandle> }
}

const HANDLE_KEY = "jns-office-folder";

export const shareSupported = () => typeof window !== "undefined" && typeof window.showDirectoryPicker === "function";

export async function pickShareFolder(): Promise<Dir> {
  const dir = (await window.showDirectoryPicker!({ id: "jns-portal", mode: "readwrite" })) as Dir;
  await set(HANDLE_KEY, dir);
  return dir;
}

/**
 * The path of this PC's folder as people open it (owner 2026-11-16): written by whoever changes the folder (with the
 * PIN), e.g. "E:\" for a USB; none = the server. The browser never tells it, so it is typed; kept on this PC.
 */
const PATH_KEY = "jns-office-folder-path";
export async function folderRoot(): Promise<string | null> {
  try { return ((await get(PATH_KEY)) as string | undefined) || null; } catch { return null; }
}
export async function setFolderRoot(path: string) {
  if (path.trim()) await set(PATH_KEY, path.trim());
  else await del(PATH_KEY);
}

export async function forgetShareFolder() {
  await del(HANDLE_KEY);
}

/** Saved folder and whether we may write now ("granted"), must ask ("prompt"), or have none. */
export async function shareStatus(): Promise<{ dir: Dir | null; permission: PermissionState | "none" }> {
  const dir = ((await get(HANDLE_KEY)) as Dir | undefined) ?? null;
  if (!dir) return { dir: null, permission: "none" };
  return { dir, permission: await dir.queryPermission({ mode: "readwrite" }) };
}

/** Must be called from a click (browser rule). */
export async function requestShareAccess(dir: Dir) {
  return dir.requestPermission({ mode: "readwrite" });
}

/** Makes the folders (and their parents) on the server; files copied side by side then do not race to make them. */
export const makeShareFolder = (root: FileSystemDirectoryHandle, segments: string[]) => folderAt(root, segments);

async function folderAt(root: FileSystemDirectoryHandle, segments: string[]) {
  let dir = root;
  for (const s of segments) dir = await dir.getDirectoryHandle(s, { create: true });
  return dir;
}

export async function writeShareFile(root: FileSystemDirectoryHandle, segments: string[], name: string, data: Blob | string) {
  const dir = await folderAt(root, segments);
  const file = await dir.getFileHandle(name, { create: true });
  const w = await file.createWritable();
  await w.write(data);
  await w.close();
}

export async function readShareFile(root: FileSystemDirectoryHandle, segments: string[], name: string): Promise<File> {
  const dir = await folderAt(root, segments);
  return (await dir.getFileHandle(name)).getFile();
}

/** Deletes a folder and everything in it (a Rev's files sent back, before the new ones; owner 2026-11-07). */
export async function removeShareFolder(root: FileSystemDirectoryHandle, segments: string[]) {
  if (!segments.length) return;
  let dir = root;
  for (const s of segments.slice(0, -1)) dir = await dir.getDirectoryHandle(s);
  await dir.removeEntry(segments[segments.length - 1], { recursive: true });
}

/**
 * Reads office server files for Printing's download (owner 2026-11-11): `key` = path under the server (SHARE_ROOT). Read only:
 * nothing is created on the server while looking for a file.
 */
export async function readShareFiles<F extends { key: string }>(root: FileSystemDirectoryHandle, files: F[],
  onProgress: (done: number) => void): Promise<(F & { file: File })[]> {
  const out: (F & { file: File })[] = [];
  for (const f of files) {
    const from = f.key.split("/");
    let dir = root;
    for (const seg of from.slice(0, -1)) dir = await dir.getDirectoryHandle(seg);
    out.push({ ...f, file: await (await dir.getFileHandle(from.at(-1)!)).getFile() });
    onProgress(out.length);
  }
  return out;
}

const DOWNLOAD_KEY = "jns-download-folder";

/**
 * Printing's download (owner 2026-11-11): the folder on this PC (Downloads) that gets a folder per order. Asked only
 * the first time, then kept in IndexedDB; the browser may ask for permission again once per session. Must run from a click.
 */
export async function downloadFolder(): Promise<Dir> {
  const saved = ((await get(DOWNLOAD_KEY)) as Dir | undefined) ?? null;
  if (saved) {
    const p = await saved.queryPermission({ mode: "readwrite" });
    if (p === "granted" || (await saved.requestPermission({ mode: "readwrite" })) === "granted") return saved;
  }
  const dir = (await window.showDirectoryPicker!({ id: "jns-download", mode: "readwrite" })) as Dir;
  await set(DOWNLOAD_KEY, dir);
  return dir;
}
