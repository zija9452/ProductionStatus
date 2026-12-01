/**
 * Live courier tracking (owner 2026-12-01: the customer only cares about the status, not which courier): every
 * courier's answer is turned into these few steps, so the customer sees the same status whichever courier carried it.
 */
export type TrackStatus = "booked" | "in_transit" | "out_for_delivery" | "delivered" | "issue";

export const TRACK_LABEL: Record<TrackStatus, string> = {
  booked: "Booked",
  in_transit: "In transit",
  out_for_delivery: "Out for delivery",
  delivered: "Delivered",
  issue: "Delayed",
};

/**
 * Times stay as the courier sent them, ISO with the place's own offset ("2023-05-19T19:03:00-04:00"), and are shown as
 * that local time (format.ts), like the courier's own site, the same on every server and browser.
 */
export type TrackEvent = { at: string; text: string; place: string | null };

/** One tracking number's latest state. `place` is the last scan's city and country; `events` every scan, newest first. */
export type TrackResult = {
  trackingNo: string; status: TrackStatus;
  /** The courier's own words, e.g. "Ready for pickup". */
  note: string | null;
  place: string | null; eventAt: string | null; eta: string | null; events: TrackEvent[];
  /** More from the courier for the tracking page (owner 2026-12-01), each null when not sent. */
  from: string | null; to: string | null; service: string | null; weightKg: string | null;
  attempts: number | null; receivedBy: string | null; deliveredTo: string | null;
  /** Everything else the courier sent, as label → value, for staff (owner 2026-12-01: "sb details jo fedex se a rhi hen"). */
  facts: { k: string; v: string }[];
};

/** A courier that can be asked; numbers it doesn't know are left out of the answer. Throws when the courier fails. */
export type Tracker = { track: (numbers: string[]) => Promise<TrackResult[]> };

/** What the tracking page shows. `result` null = no live tracking for this courier yet, or the courier doesn't know it yet. */
export type TrackDetail = { trackingNo: string; courier: string; result: TrackResult | null };
