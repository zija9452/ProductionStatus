import type { FileScope, ProviderName } from "./provider";

/** Cloud provider in use; change to "r2" (plus its adapter) when storage grows. */
export const CLOUD: Extract<ProviderName, "cloudinary" | "r2"> = "cloudinary";

/**
 * The single place that decides where each kind of file is stored.
 * The first provider is the primary copy; "share" copies are written by the staff browser.
 */
export const ROUTES: Record<FileScope, ProviderName[]> = {
  "customer-file": [CLOUD, "share"],
  "mockup-image": [CLOUD, "share"],
  "print-file": ["share"],
  "shortfall-fix": ["share"],
  settings: [CLOUD],
};

export const providersFor = (scope: FileScope) => ROUTES[scope];
