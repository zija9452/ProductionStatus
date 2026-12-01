import { localTime } from "./format";
import type { TrackResult, TrackStatus, Tracker } from "./types";

/**
 * FedEx Basic Integrated Visibility (formerly Track API), free (owner 2026-12-01). Checked against the sandbox
 * 2026-12-01: POST /oauth/token (client credentials) gives a bearer valid ~1 h; POST /track/v1/trackingnumbers with up
 * to 30 numbers gives output.completeTrackResults[].trackResults[] with latestStatusDetail, dateAndTimes and scanEvents.
 * The sandbox answers any number with canned ("virtual") sample data.
 * Server only (reads secret keys).
 */
const base = () => (process.env.FEDEX_ENV === "production" ? "https://apis.fedex.com" : "https://apis-sandbox.fedex.com");
export const fedexEnabled = () => Boolean(process.env.FEDEX_API_KEY && process.env.FEDEX_SECRET_KEY);

let token: { value: string; until: number } | null = null;

async function getToken() {
  if (token && token.until > Date.now()) return token.value;
  const r = await fetch(`${base()}/oauth/token`, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "client_credentials", client_id: process.env.FEDEX_API_KEY!, client_secret: process.env.FEDEX_SECRET_KEY! }),
    signal: AbortSignal.timeout(8000),
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`FedEx token ${r.status}`);
  const j = (await r.json()) as { access_token: string; expires_in: number };
  token = { value: j.access_token, until: Date.now() + (j.expires_in - 120) * 1000 };
  return token.value;
}

/** FedEx status codes to our steps. Unknown codes count as in transit. */
export function stepOf(code: string | undefined): TrackStatus {
  switch (code) {
    case "DL": return "delivered";
    case "OD": case "HL": case "HP": return "out_for_delivery"; // HL/HP: ready for pickup at a FedEx location
    case "OC": case "IN": case "PU": case "PM": return "booked";
    case "DE": case "SE": case "DY": case "CA": case "RS": case "CD": return "issue";
    default: return "in_transit";
  }
}

type Addr = { city?: string; stateOrProvinceCode?: string; postalCode?: string; countryName?: string; countryCode?: string; streetLines?: string[] };
type Result = {
  error?: { code?: string; message?: string };
  latestStatusDetail?: { code?: string; derivedCode?: string; description?: string; scanLocation?: Addr;
    ancillaryDetails?: { reasonDescription?: string; actionDescription?: string }[]; delayDetail?: { status?: string } };
  trackingNumberInfo?: { carrierCode?: string };
  additionalTrackingInfo?: { packageIdentifiers?: { type?: string; values?: string[] }[] };
  specialHandlings?: { description?: string }[];
  serviceCommitMessage?: { message?: string };
  originLocation?: { locationContactAndAddress?: { address?: Addr } };
  destinationLocation?: { locationContactAndAddress?: { address?: Addr } };
  lastUpdatedDestinationAddress?: Addr;
  standardTransitTimeWindow?: { window?: { ends?: string } };
  availableImages?: { type?: string }[];
  dateAndTimes?: { type: string; dateTime: string }[];
  scanEvents?: { date?: string; eventType?: string; eventDescription?: string; scanLocation?: Addr; derivedStatusCode?: string }[];
  estimatedDeliveryTimeWindow?: { window?: { ends?: string } };
  shipperInformation?: { address?: Addr };
  recipientInformation?: { address?: Addr };
  serviceDetail?: { description?: string; type?: string };
  packageDetails?: { packagingDescription?: { description?: string }; count?: string; sequenceNumber?: string;
    weightAndDimensions?: { weight?: { value?: string; unit?: string }[]; dimensions?: { length?: number; width?: number; height?: number; units?: string }[] } };
  deliveryDetails?: { deliveryAttempts?: string; receivedByName?: string; locationDescription?: string; actualDeliveryAddress?: Addr };
};

/**
 * Scan types in plain English (owner 2026-12-01: a professional tracking box), used when FedEx sends no text.
 */
const SCAN_TEXT: Record<string, string> = {
  OC: "Shipment information sent to FedEx", PU: "Picked up", AR: "Arrived at FedEx hub", DP: "Departed FedEx hub",
  IT: "In transit", AF: "At local FedEx facility", AA: "At airport", EA: "Left the airport", OF: "At FedEx origin facility",
  CC: "Cleared customs", CD: "Customs clearance delay", OD: "Out for delivery", DL: "Delivered", DE: "Delivery exception",
  SE: "Shipment exception", DY: "Delayed", RS: "Returning to sender", HL: "Ready for pickup at FedEx location",
  CA: "Shipment cancelled", PM: "In progress", AD: "At delivery address", RR: "Delivery updated",
};

const title = (s: string) => s.toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
const placeOf = (a?: Addr) => {
  const s = [a?.city && title(a.city), a?.countryName ?? a?.countryCode].map((x) => x?.trim()).filter(Boolean);
  return s.length ? s.join(", ") : null;
};
/** A full address line: street, city, state, postcode, country. */
const addressOf = (a?: Addr) => {
  const s = [...(a?.streetLines ?? []), a?.city && title(a.city), a?.stateOrProvinceCode, a?.postalCode, a?.countryName ?? a?.countryCode]
    .map((x) => x?.trim()).filter(Boolean);
  return s.length ? s.join(", ") : null;
};
const CARRIER: Record<string, string> = { FDXE: "FedEx Express", FDXG: "FedEx Ground", FXSP: "FedEx SmartPost", FDXC: "FedEx Cargo", FXFR: "FedEx Freight" };
const words = (s: string) => title(s.replace(/_/g, " ")).replace(/\bFedex\b/g, "FedEx");
const stamp = (iso: string | null) => iso && localTime(iso);

/** Every other field FedEx sent, label → value, empty ones left out (staff see it all). */
function factsOf(t: Result, dt: (type: string) => string | null) {
  const f: { k: string; v: string | null | undefined }[] = [
    { k: "FedEx network", v: CARRIER[t.trackingNumberInfo?.carrierCode ?? ""] ?? t.trackingNumberInfo?.carrierCode },
    { k: "Service type", v: t.serviceDetail?.type && words(t.serviceDetail.type) },
    { k: "FedEx message", v: t.serviceCommitMessage?.message },
    ...(t.latestStatusDetail?.ancillaryDetails ?? []).flatMap((a) => [{ k: "Reason", v: a.reasonDescription }, { k: "Action", v: a.actionDescription }]),
    { k: "On time?", v: t.latestStatusDetail?.delayDetail?.status && words(t.latestStatusDetail.delayDetail.status) },
    { k: "Sender address", v: addressOf(t.shipperInformation?.address) },
    { k: "Receiver address", v: addressOf(t.recipientInformation?.address) },
    { k: "Origin FedEx location", v: addressOf(t.originLocation?.locationContactAndAddress?.address) },
    { k: "Destination FedEx location", v: addressOf(t.destinationLocation?.locationContactAndAddress?.address) },
    { k: "Latest delivery address", v: addressOf(t.lastUpdatedDestinationAddress) },
    { k: "Label created", v: stamp(dt("ACTUAL_TENDER") ?? dt("ANTICIPATED_TENDER")) },
    { k: "Ship date", v: stamp(dt("SHIP")) },
    { k: "Picked up", v: stamp(dt("ACTUAL_PICKUP")) },
    { k: "Standard delivery by", v: stamp(when(t.standardTransitTimeWindow?.window?.ends)) },
    { k: "Packaging", v: t.packageDetails?.packagingDescription?.description },
    { k: "Package", v: t.packageDetails?.count && `${t.packageDetails.sequenceNumber ?? 1} of ${t.packageDetails.count}` },
    { k: "Weight", v: t.packageDetails?.weightAndDimensions?.weight?.filter((w) => Number(w.value) > 0).map((w) => `${w.value} ${w.unit?.toLowerCase()}`).join(" / ") },
    { k: "Dimensions", v: t.packageDetails?.weightAndDimensions?.dimensions?.filter((d) => d.length).map((d) => `${d.length} × ${d.width} × ${d.height} ${d.units?.toLowerCase()}`).join(" / ") },
    { k: "Special handling", v: t.specialHandlings?.map((h) => h.description).filter(Boolean).join(", ") },
    ...(t.additionalTrackingInfo?.packageIdentifiers ?? []).map((p) => ({ k: p.type ? words(p.type) : "Reference", v: p.values?.filter(Boolean).join(", ") })),
    { k: "Delivery attempts", v: t.deliveryDetails?.deliveryAttempts },
    { k: "Proof of delivery", v: t.availableImages?.length ? t.availableImages.map((i) => i.type && words(i.type)).filter(Boolean).join(", ") || "Available" : null },
  ];
  return f.filter((x): x is { k: string; v: string } => !!x.v && !!String(x.v).trim());
}
/** A FedEx time kept as sent (ISO with its own offset), or null when missing or not a time. */
const when = (s?: string) => (s && !Number.isNaN(Date.parse(s)) ? s : null);

async function track(numbers: string[]): Promise<TrackResult[]> {
  const r = await fetch(`${base()}/track/v1/trackingnumbers`, {
    method: "POST",
    headers: { "content-type": "application/json", "x-locale": "en_US", authorization: `Bearer ${await getToken()}` },
    body: JSON.stringify({ includeDetailedScans: true, trackingInfo: numbers.map((n) => ({ trackingNumberInfo: { trackingNumber: n } })) }),
    signal: AbortSignal.timeout(10000),
    cache: "no-store",
  });
  if (r.status === 401) token = null;
  if (!r.ok) throw new Error(`FedEx track ${r.status}`);
  const j = (await r.json()) as { output?: { completeTrackResults?: { trackingNumber: string; trackResults?: Result[] }[] } };
  const out: TrackResult[] = [];
  for (const c of j.output?.completeTrackResults ?? []) {
    const t = c.trackResults?.[0];
    if (!t || t.error || !t.latestStatusDetail) continue; // not found yet: keep showing the number only
    const s = t.latestStatusDetail;
    const status = stepOf(s.code ?? s.derivedCode); // the exact code first: derivedCode can say IT while the code says OD
    const dt = (type: string) => when(t.dateAndTimes?.find((d) => d.type === type)?.dateTime);
    const eventAt = (status === "delivered" ? dt("ACTUAL_DELIVERY") : null) ?? when(t.scanEvents?.[0]?.date) ?? dt("ACTUAL_PICKUP") ?? dt("SHIP");
    const eta = status === "delivered" ? null : (dt("ESTIMATED_DELIVERY") ?? when(t.estimatedDeliveryTimeWindow?.window?.ends));
    const events = (t.scanEvents ?? []).flatMap((e) => {
      const at = when(e.date);
      return at ? [{ at, text: e.eventDescription?.trim() || SCAN_TEXT[e.eventType ?? ""] || "Update", place: placeOf(e.scanLocation) }] : [];
    });
    const dd = t.deliveryDetails;
    const kg = t.packageDetails?.weightAndDimensions?.weight?.find((w) => w.unit === "KG")?.value;
    const attempts = Number(dd?.deliveryAttempts);
    out.push({
      trackingNo: c.trackingNumber, status, note: s.description?.trim() || null, place: placeOf(s.scanLocation), eventAt, eta, events,
      from: placeOf(t.shipperInformation?.address), to: placeOf(t.recipientInformation?.address),
      service: t.serviceDetail?.description?.trim() || null, weightKg: kg && Number(kg) > 0 ? kg : null,
      attempts: Number.isFinite(attempts) && attempts > 0 ? attempts : null,
      receivedBy: status === "delivered" ? dd?.receivedByName?.trim() || null : null,
      deliveredTo: status === "delivered" ? (dd?.locationDescription ? title(dd.locationDescription) : placeOf(dd?.actualDeliveryAddress)) : null,
      facts: factsOf(t, dt),
    });
  }
  return out;
}

export const fedex: Tracker = { track };
