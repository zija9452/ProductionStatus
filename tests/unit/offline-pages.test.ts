import { describe, expect, it } from "vitest";
import { offlinePages } from "@/lib/offline/pages";

describe("pages kept on the device (spec 019 R8/R9)", () => {
  it("keeps the account's menu pages, never Administration or Reports, each once", () => {
    expect(offlinePages(["/app/inbox", "/app/orders", "/app/administration", "/app/administration/users", "/app/reports", "/app/inbox", "/app/production/cutting"]))
      .toEqual(["/app/inbox", "/app/orders", "/app/production/cutting"]);
  });
  it("ignores anything outside the staff app", () => {
    expect(offlinePages(["/portal/status", "https://x.test/app/inbox", "/app/queue#top"])).toEqual(["/app/queue"]);
  });
});
