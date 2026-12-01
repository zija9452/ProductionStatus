import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { localTime } from "@/lib/tracking/format";
import { fedex, stepOf } from "@/lib/tracking/fedex";
import { clearTrackingCache, trackDetail } from "@/lib/tracking";

/** A FedEx track answer, cut down to what the app reads (shapes as the sandbox sent them 2026-12-01). */
const result = (trackingNumber: string, extra: Record<string, unknown>) => ({ trackingNumber, trackResults: [{ trackingNumberInfo: { trackingNumber, carrierCode: "FDXG" }, ...extra }] });
const ANSWER = {
  output: {
    completeTrackResults: [
      result("111", {
        latestStatusDetail: { code: "HL", derivedCode: "HL", description: "Ready for pickup", scanLocation: { city: "GREENWOOD", countryName: "United States" } },
        scanEvents: [{ date: "2023-05-19T19:03:00-04:00", eventType: "HP", eventDescription: "Ready for recipient pickup", scanLocation: { city: "GREENWOOD", countryName: "United States" } }],
        shipperInformation: { address: { city: "Vancouver", stateOrProvinceCode: "WA", countryName: "United States" } },
        packageDetails: { weightAndDimensions: { weight: [{ value: "47.0", unit: "LB" }, { value: "21.32", unit: "KG" }] } },
      }),
      result("222", {
        latestStatusDetail: { code: "DL", derivedCode: "DL", description: "Delivered", scanLocation: { city: "NORTON", countryName: "United States" } },
        dateAndTimes: [{ type: "ACTUAL_DELIVERY", dateTime: "2014-01-09T13:31:00-05:00" }],
        deliveryDetails: { receivedByName: "ROLLINS", locationDescription: "SHIPPING/RECEIVING", deliveryAttempts: "0" },
      }),
      result("333", { latestStatusDetail: { code: "OD", derivedCode: "IT", description: "On FedEx vehicle for delivery" } }),
      result("444", { latestStatusDetail: { code: "DE", derivedCode: "DE", description: "Delivery exception" } }),
      { trackingNumber: "555", trackResults: [{ error: { code: "TRACKING.TRACKINGNUMBER.NOTFOUND" } }] },
    ],
  },
};

let trackCalls = 0;
beforeEach(() => {
  trackCalls = 0;
  vi.stubEnv("FEDEX_API_KEY", "test-key");
  vi.stubEnv("FEDEX_SECRET_KEY", "test-secret");
  vi.stubGlobal("fetch", vi.fn(async (url: string) => {
    if (url.endsWith("/oauth/token")) return Response.json({ access_token: "t", expires_in: 3600 });
    trackCalls++;
    return Response.json(ANSWER);
  }));
  clearTrackingCache();
});
afterEach(() => { vi.unstubAllEnvs(); vi.unstubAllGlobals(); });

describe("FedEx status codes → our 5 steps", () => {
  it.each([
    ["OC", "booked"], ["PU", "booked"], ["IT", "in_transit"], ["AR", "in_transit"], ["DP", "in_transit"],
    ["OD", "out_for_delivery"], ["HL", "out_for_delivery"], ["HP", "out_for_delivery"], ["DL", "delivered"],
    ["DE", "issue"], ["SE", "issue"], ["RS", "issue"], ["CD", "issue"], [undefined, "in_transit"],
  ])("%s → %s", (code, step) => expect(stepOf(code)).toBe(step));

  it("ready for pickup is never shown as delayed (found 2026-12-01)", () => expect(stepOf("HL")).not.toBe("issue"));
});

describe("FedEx answer", () => {
  it("reads status, words, place, times and details; unknown numbers are left out", async () => {
    const r = await fedex.track(["111", "222", "333", "444", "555"]);
    expect(r.map((x) => [x.trackingNo, x.status])).toEqual([["111", "out_for_delivery"], ["222", "delivered"], ["333", "out_for_delivery"], ["444", "issue"]]);
    const [pickup, delivered] = r;
    expect(pickup).toMatchObject({ note: "Ready for pickup", place: "Greenwood, United States", eventAt: "2023-05-19T19:03:00-04:00", from: "Vancouver, United States", weightKg: "21.32" });
    expect(pickup.facts).toContainEqual({ k: "Sender address", v: "Vancouver, WA, United States" });
    expect(pickup.facts).toContainEqual({ k: "FedEx network", v: "FedEx Ground" });
    expect(delivered).toMatchObject({ eventAt: "2014-01-09T13:31:00-05:00", receivedBy: "ROLLINS", deliveredTo: "Shipping/Receiving", attempts: null });
  });

  it("uses FedEx's exact code before the broader derived code (OD, not IT)", async () => {
    const [x] = (await fedex.track(["333"])).filter((y) => y.trackingNo === "333");
    expect(x.status).toBe("out_for_delivery");
  });
});

describe("times show where they happened, on any server", () => {
  it("formats from the text, not the server's time zone", () => {
    expect(localTime("2023-05-19T19:03:00-04:00")).toBe("Fri, 19 May 2023, 19:03");
    expect(localTime("2014-01-09T13:31:00-05:00", false)).toBe("Thu, 09 Jan 2014");
    expect(localTime("2026-12-01")).toBe("Tue, 01 Dec 2026");
  });

  it("is the same whatever the machine's zone is", () => {
    const at = "2023-05-19T23:30:00+05:00";
    const before = localTime(at);
    vi.stubEnv("TZ", "America/New_York");
    expect(localTime(at)).toBe(before);
    expect(before).toBe("Fri, 19 May 2023, 23:30");
  });
});

describe("cache", () => {
  it("opening the same tracking twice asks FedEx once", async () => {
    const a = await trackDetail({ courier: "Fedex", trackingNo: "111" });
    const b = await trackDetail({ courier: "FedEx", trackingNo: "1 1 1" });
    expect(trackCalls).toBe(1);
    expect(b.result?.status).toBe(a.result?.status);
  });

  it("does not keep a failure, so the next open asks again", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("down", { status: 503 })));
    expect((await trackDetail({ courier: "Fedex", trackingNo: "111" })).result).toBeNull();
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url.endsWith("/oauth/token") ? Response.json({ access_token: "t", expires_in: 3600 }) : (trackCalls++, Response.json(ANSWER)))));
    expect((await trackDetail({ courier: "Fedex", trackingNo: "111" })).result?.status).toBe("out_for_delivery");
  });

  it("couriers without live tracking are not asked", async () => {
    expect((await trackDetail({ courier: "DHL", trackingNo: "123" })).result).toBeNull();
    expect(trackCalls).toBe(0);
  });
});
