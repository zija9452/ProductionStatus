import { safeSegment as shareSegment } from "./share-paths";

/**
 * A file name inside a cloud key. Cloudinary refuses a public id with & # % ? (400 "public_id is invalid", owner
 * 2026-11-07: a style upload failed), so those become "-".
 */
export const safeSegment = (name: string) => shareSegment(name.replace(/[&#%?]/g, "-")).replace(/-{2,}/g, "-");

export type CloudFolder = "designs" | "items" | "mockups" | "replies";

/** Cloud object key: customers/<folderSlug>/<code>/<folder>/<file>. The DB stores this key, never a URL. */
export function cloudKey(folderSlug: string, code: string, folder: CloudFolder, fileName: string): string {
  return ["customers", folderSlug, code, folder, safeSegment(fileName)].join("/");
}

export function settingsKey(area: "size-charts", fileName: string): string {
  return ["settings", area, safeSegment(fileName)].join("/");
}

/** A customer's size chart or spec file: customers/<folderSlug>/docs/<kind>/<time>-<file>. */
export function customerDocKey(folderSlug: string, kind: "size_chart" | "mockup_pattern" | "pattern" | "piece_photo" | "product_cover", fileName: string): string {
  return ["customers", folderSlug, "docs", kind, `${Date.now()}-${safeSegment(fileName)}`].join("/");
}

/** A company default size chart or pattern (spec 011): company/docs/<kind>/<time>-<file>. */
export function companyDocKey(kind: "size_chart" | "mockup_pattern" | "pattern" | "piece_photo" | "product_cover", fileName: string): string {
  return ["company", "docs", kind, `${Date.now()}-${safeSegment(fileName)}`].join("/");
}

/** An employee's picture or file (owner 2026-11-14): employees/<time>-<file>. */
export const employeeFileKey = (fileName: string) => ["employees", `${Date.now()}-${safeSegment(fileName)}`].join("/");

/** A customer's request file: customers/<folderSlug>/requests/<requestId>/<designs|items>/<time>-<file>. */
export function requestFileKey(folderSlug: string, requestId: string, folder: "designs" | "items" | "sheets", fileName: string): string {
  return [requestKeyPrefix(folderSlug, requestId) + folder, `${Date.now()}-${safeSegment(fileName)}`].join("/");
}

/** Every file of a request starts with this; submit refuses files outside it. */
export const requestKeyPrefix = (folderSlug: string, requestId: string) => `customers/${folderSlug}/requests/${requestId}/`;
