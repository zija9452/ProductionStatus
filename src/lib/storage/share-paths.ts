import type { Department } from "@/lib/domain/roles";

const RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i;

/** One Windows-safe path segment: no <>:"/\|?* or control chars, no trailing dot/space, ≤ 80 chars. */
export function safeSegment(name: string): string {
  let s = name
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80)
    .replace(/[. ]+$/, "");
  if (RESERVED.test(s)) s += "_";
  return s || "_";
}

export type ShareRequest = {
  department: Department;
  designer: string;
  customer: string;
  code: string;
  title: string;
};

export type ShareFolder =
  | { kind: "root" }
  | { kind: "customer-files" }
  | { kind: "revision"; rev: number | string }
  | { kind: "sent-to-customer" }
  | { kind: "shortfall"; code: string };

/**
 * Folder segments under "JNS Portal":
 * <Mockup Incharge | Filing Incharge>/<Designer>/<Customer>/<code> - <title>/<folder>
 */
export function shareFolder(req: ShareRequest, folder: ShareFolder = { kind: "root" }): string[] {
  const base = [
    req.department === "filing" ? "Filing Incharge" : "Mockup Incharge",
    safeSegment(req.designer),
    safeSegment(req.customer),
    safeSegment(`${req.code} - ${req.title}`),
  ];
  switch (folder.kind) {
    case "root": return base;
    case "customer-files": return [...base, "customer-files"];
    case "revision": return [...base, `${req.department === "filing" ? "print-files" : "mockup"}-rev-${folder.rev}`];
    case "sent-to-customer": return [...base, "sent-to-customer"];
    case "shortfall": return [...base, "shortfalls", safeSegment(folder.code)];
  }
}

/**
 * The office server every PC and laptop connects to (owner 2026-11-07): `\\srv-1\F`. The portal's files go in its
 * "JNS Portal" folder. A share file's key is its path under the server, with "/" (e.g. "JNS Portal/Filing Incharge/…").
 */
export const SHARE_ROOT = "\\\\srv-1\\F";
export const PORTAL_DIR = "JNS Portal";
/** An order's print files on the server: one folder, replaced by every new upload (owner 2026-11-07: no Rev folders). */
export const PRINT_FILES_DIR = "print-files";
/**
 * A test print's files (owner 2026-11-11): one folder per test print the customer gets (Rev 1, 2, 3…), kept; a redo
 * before it reaches the customer replaces that Rev's folder. The full order's files stay in `print-files` (replaced).
 */
export const testPrintDir = (tpRev: number) => `test-print-rev-${tpRev}`;
/** Is this folder name one of an order's print file folders? */
export const isPrintDir = (name: string) => name === PRINT_FILES_DIR || /^test-print-rev-\d+$/.test(name);

/**
 * The Windows path people open: `<root>\JNS Portal\…`. `root` is where this PC's folder is (owner 2026-11-16: the
 * server, or a USB like E:\ when it is down); the server by default.
 */
export const shareUnc = (key: string, root: string = SHARE_ROOT) => `${root.replace(/\\+$/, "")}\\${key.split("/").join("\\")}`;

/** The common folder of every file's key on the server ("JNS Portal/…/print-files"). */
export function commonFolder(files: { key: string }[]): string {
  if (!files.length) return "";
  let common = files[0].key.split("/").slice(0, -1);
  for (const f of files) {
    const p = f.key.split("/");
    let i = 0;
    while (i < common.length && common[i] === p[i]) i++;
    common = common.slice(0, i);
  }
  return common.join("/");
}

/** A share key the server accepts: under "JNS Portal/", no ".." or empty parts. */
export const validShareKey = (key: string) => key.startsWith(`${PORTAL_DIR}/`) && key.split("/").every((p) => p && p !== "." && p !== "..");

export const DETAILS_FILE = "details.xlsx";
export const ORDER_SHEET_FILE = "order-sheet.xlsx";
