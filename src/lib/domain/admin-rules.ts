import { roleName, STAGES, type Department, type Role } from "./roles";

export const LAST_ADMIN_MSG = "At least one active Super Admin is required.";
export const MAIN_ADMIN_MSG = "The main admin account cannot be disabled or lose the Super Admin role.";

/** The protected main admin (SUPER_ADMIN_USERNAME): always active, always Admin. */
export const isMainAdmin = (username: string | null | undefined, mainUsername: string | undefined) =>
  !!username && !!mainUsername && username.toLowerCase() === mainUsername.trim().toLowerCase();

/** `superAdmin` (owner 2026-12-11): an Admin who also has Administration. */
type AdminState = { roles: Role[]; status: "active" | "disabled"; superAdmin: boolean };

/** An active Super Admin: there must always be one (they alone manage users and Administration). */
export const isActiveAdmin = (u: AdminState) => u.roles.includes("admin") && u.superAdmin && u.status === "active";

/** True when a change takes Super Admin power away from an active Super Admin (needs the last-admin guard). */
export const wouldRemoveAdmin = (before: AdminState, after: AdminState) => isActiveAdmin(before) && !isActiveAdmin(after);

export const normalizeUsername = (u: string) => u.trim().toLowerCase();

/**
 * Role choices offered in Administration. Each maps to the roles + department stored on the user;
 * the only double role is Incharge + Designer of one department.
 */
export const ROLE_OPTIONS: { key: string; roles: Role[]; department: Department | null; superAdmin?: true }[] = [
  // Owner 2026-12-11: Super Admin has everything; Admin has everything but Administration (only its Product pages).
  { key: "super-admin", roles: ["admin"], department: null, superAdmin: true },
  { key: "admin", roles: ["admin"], department: null },
  { key: "mockup-incharge", roles: ["incharge"], department: "mockup" },
  { key: "mockup-designer", roles: ["designer"], department: "mockup" },
  { key: "mockup-both", roles: ["incharge", "designer"], department: "mockup" },
  { key: "filing-incharge", roles: ["incharge"], department: "filing" },
  { key: "filing-designer", roles: ["designer"], department: "filing" },
  { key: "filing-both", roles: ["incharge", "designer"], department: "filing" },
  // Checks the Filing Designers' order files before the Filing Incharge (owner 2026-11-07).
  { key: "filing-checker", roles: ["checker"], department: "filing" },
  // Photographs the printed test print on a phone (owner 2026-11-11).
  { key: "camera", roles: ["camera"], department: null },
  ...STAGES.map((s) => ({ key: s, roles: [s] as Role[], department: null })),
  // Adds the shipment picture and box image to saved shipments (owner 2026-11-23).
  { key: "shipment_photos", roles: ["shipment_photos"], department: null },
];

export function roleOptionLabel(key: string): string {
  const o = ROLE_OPTIONS.find((x) => x.key === key);
  if (!o) return key;
  if (o.superAdmin) return "Super Admin";
  if (o.roles.length === 2) return `${o.department === "filing" ? "Filing" : "Mockup"} Incharge + Designer`;
  return roleName(o.roles[0], o.department);
}

/** The role picker lists single roles; an Incharge gets an "Also works as a designer" tick instead of a third option. */
export const PICKER_OPTIONS = ROLE_OPTIONS.filter((o) => o.roles.length === 1);
const BOTH: Record<string, string> = { "mockup-incharge": "mockup-both", "filing-incharge": "filing-both" };
/** Picker value for a stored role key ("mockup-both" → "mockup-incharge"). */
export const pickerRole = (key: string) => Object.keys(BOTH).find((k) => BOTH[k] === key) ?? key;
/** True when the key is an Incharge that also designs. */
export const alsoDesigner = (key: string) => Object.values(BOTH).includes(key);
/** Stored role key from the picker value and the tick (the tick only applies to an Incharge). */
export const roleKeyOf = (picked: string, designer: boolean) => (designer && BOTH[picked] ? BOTH[picked] : picked);
export const canAlsoDesign = (picked: string) => picked in BOTH;

export function roleOptionOf(roles: Role[], department: Department | null, superAdmin = false): string {
  const sorted = [...roles].sort().join(",");
  return ROLE_OPTIONS.find((o) => [...o.roles].sort().join(",") === sorted && o.department === department
    && (!roles.includes("admin") || !!o.superAdmin === superAdmin))?.key ?? "";
}

export const MAX_PRICE = 10_000_000;
export const priceOk = (p: number) => Number.isInteger(p) && p >= 0 && p <= MAX_PRICE;

export const CHART_MAX_BYTES = 20 * 1024 * 1024;
export const chartMimeOk = (mime: string) => mime === "application/pdf" || mime.startsWith("image/");

export type DocKind = "size_chart" | "mockup_pattern" | "pattern" | "piece_photo" | "product_cover";

/** Mockup patterns and patterns also accept design and archive files. Checked by extension: browsers often send no type. */
const SPEC_EXT = /\.(pdf|png|jpe?g|webp|gif|svg|ai|eps|dxf|zip|rar|7z)$/i;
export function docFileOk(kind: DocKind, fileName: string, mime: string) {
  if (kind === "piece_photo" || kind === "product_cover") return mime.startsWith("image/") || /\.(png|jpe?g|webp|gif)$/i.test(fileName);
  return kind === "size_chart" ? chartMimeOk(mime) : SPEC_EXT.test(fileName) || chartMimeOk(mime);
}

export const DOC_ACCEPT: Record<DocKind, string> = {
  size_chart: "application/pdf,image/*",
  mockup_pattern: "application/pdf,image/*,.ai,.eps,.dxf,.zip,.rar,.7z",
  pattern: "application/pdf,image/*,.ai,.eps,.dxf,.zip,.rar,.7z",
  piece_photo: "image/*",
  product_cover: "image/*",
};
