import { z } from "zod";

/**
 * Spec 019 sync contract v1 (specs/019-offline-sync/contracts/sync.openapi.yaml), shared by the device and the
 * `/api/sync` route. `input` is exactly what the online Server Action takes for that kind; the route re-checks it with
 * that action's own schema, so offline and online accept the same things.
 */
/** `staff_action`: any workflow move (forward, assign, approve, back, produce…), whatever the button is called. */
export const OFFLINE_KINDS = ["complete_stage", "complete_shortfall", "report_shortfall", "staff_action"] as const;
export type OfflineKind = (typeof OFFLINE_KINDS)[number];

export const SYNC_VERSION = 1;
export const MAX_SYNC_ITEMS = 50;

export const SyncItem = z.object({
  id: z.string().uuid(),
  /** Same group = one order's actions, applied all or nothing (research R11c). */
  group: z.string().min(1).max(80),
  seq: z.number().int().nonnegative(),
  userId: z.string().min(1).max(64),
  kind: z.enum(OFFLINE_KINDS),
  /** The order code (complete_stage, report_shortfall) or the shortfall code (complete_shortfall). */
  code: z.string().min(1).max(40),
  /** Where the worker saw it: an order's stage, or a shortfall's holder. */
  expectAt: z.string().min(1).max(20),
  /** staff_action: the request's Rev the person saw (a move is applied only to the same version). */
  expectRev: z.number().int().nonnegative().optional(),
  /** staff_action: the role the person acted as (Admin may act on a request that is with the customer). */
  role: z.string().max(20).optional(),
  doneAt: z.string().datetime(),
  input: z.unknown(),
});
export type SyncItem = z.infer<typeof SyncItem>;

export const SyncRequest = z.object({
  v: z.literal(SYNC_VERSION),
  items: z.array(SyncItem).min(1).max(MAX_SYNC_ITEMS),
});
export type SyncRequest = z.infer<typeof SyncRequest>;

export type RefuseReason = "shortfall_open" | "taken_back" | "moved" | "not_found" | "invalid" | "cancelled" | "pieces";
export type SyncResult = {
  id: string;
  ok: boolean;
  outcome: "applied" | "already_done" | "refused";
  message?: string;
  reason?: RefuseReason;
};
export type SyncResponse = { results: SyncResult[] };
