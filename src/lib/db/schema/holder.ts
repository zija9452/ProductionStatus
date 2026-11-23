import { pgEnum } from "drizzle-orm/pg-core";

// Its own file (owner 2026-11-18) so shortfall.ts can use it without loading request.ts first (they link both ways).
/** Who holds the request now (spec §9 state machine). */
export const holderEnum = pgEnum("holder", [
  "admin", "incharge", "designer", "client", "client_q", "done",
  "printing", "transfer", "cutting", "stitching", "finishing", "packing",
  // 014 order parts: waiting for its article's design approval / cancelled by Admin while held.
  "hold", "cancelled",
  // The Filing Checker checks the designer's order files before the Filing Incharge (owner 2026-11-07).
  "checker",
  // The printed test print sample is with Camera for photos (owner 2026-11-11).
  "camera",
  // After Cutting / after Packed (owner 2026-11-12).
  "received", "shipment",
]);
