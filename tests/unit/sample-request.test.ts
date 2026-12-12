import { describe, expect, it } from "vitest";
import { formatSampleCode } from "@/lib/domain/request";
import { listFilter } from "@/lib/requests/lists";
import { canAccess } from "@/lib/domain/access";
import { navFor, PORTAL_TABS } from "@/lib/domain/nav";
import { REQUEST_PREFIXES } from "@/lib/domain/search";

describe("spec 020 sample request", () => {
  it("numbers samples SR-00001", () => {
    expect(formatSampleCode(1)).toBe("SR-00001");
    expect(formatSampleCode(123)).toBe("SR-00123");
    expect(REQUEST_PREFIXES).toContain("SR");
  });

  it("Admin has Samples under All Orders; the customer has Sample request under Order request", () => {
    const pages = navFor("admin", null).map((n) => n.page);
    expect(pages.indexOf("samples")).toBe(pages.indexOf("orders") + 1);
    const tabs = PORTAL_TABS.map((t) => t.tab);
    expect(tabs.indexOf("sample")).toBe(tabs.indexOf("order") + 1);
  });

  it("keeps samples out of Mockups and All Orders, and lists only samples on Samples", () => {
    expect(listFilter("admin", null, "u", "mockups")).toEqual({ type: "mockup", sample: false });
    expect(listFilter("admin", null, "u", "orders")).toEqual({ type: "order", sample: false });
    expect(listFilter("admin", null, "u", "samples")).toEqual({ sample: true });
  });

  it("lets only Admin open + New sample", () => {
    const staff = (roles: never[]) => ({ kind: "staff" as const, roles, department: null, status: "active" as const });
    expect(canAccess(staff(["admin"] as never[]), "admin", "/app/new-sample")).toBe(true);
    expect(canAccess(staff(["printing"] as never[]), "printing", "/app/new-sample")).toBe(false);
  });
});

import { declineReason } from "@/lib/domain/request";
import { historyKind, SAMPLE_APPROVED, SAMPLE_DECLINED } from "@/lib/domain/history-kind";

describe("spec 020 Admin decision", () => {
  it("types the approve and decline rows", () => {
    expect(historyKind(SAMPLE_APPROVED).kind).toBe("sample_approved");
    expect(historyKind(SAMPLE_DECLINED).kind).toBe("sample_declined");
  });
  it("reads the last decline reason", () => {
    expect(declineReason([{ kind: "submitted", note: "x" }, { kind: "sample_declined", note: "No fabric" }])).toBe("No fabric");
    expect(declineReason([{ kind: "submitted", note: "x" }])).toBe("");
  });
});
