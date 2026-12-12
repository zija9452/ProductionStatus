/**
 * Owner 2026-12-11: `.filter(cond).at(-1)` became `.findLast(cond)` in 12 places. Each condition, copied from its file,
 * runs both ways on 3000 random histories (seeded, so the same every run); the answer must be the very same entry.
 */
import { describe, expect, it } from "vitest";
import { kindOf } from "@/lib/domain/history-kind";
import { teamTarget } from "@/lib/domain/notifications";
import { nextExtraSize } from "@/lib/domain/prices";

type H = { requestId: string; itemId: string; action: string; kind: string | null; fromLabel: string; toLabel: string; note: string | null; at: Date };

let seed = 42;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const pick = <T,>(xs: T[]): T => xs[Math.floor(rnd() * xs.length)];

const LABELS = ["Admin", "Deadline", "Camera", "Filing Incharge", "Filing Designer", "Printing Incharge", "Mockup Incharge", "Mockup Designer", "Customer", "Stitching Incharge"];
const ACTIONS = ["moved", "forwarded", "note", "on_hold", "released", "change_requested", "deadline_changed", "approved"];
const KINDS = [null, "forwarded", "on_hold", "released", "change_requested", "deadline_changed", "moved"];

function history(): H[] {
  return Array.from({ length: Math.floor(rnd() * 40) }, (_, i) => ({
    requestId: pick(["r1", "r2", "r3"]), itemId: pick(["i1", "i2"]), action: pick(ACTIONS), kind: pick(KINDS),
    fromLabel: pick(LABELS), toLabel: pick(LABELS), note: pick([null, "", "  ", "please check", "rush"]), at: new Date(2026, 0, 1, 0, i),
  }));
}

const conds: [string, (h: H) => unknown][] = [
  ["CustomerRequests:52 on_hold", (h) => kindOf(h) === "on_hold"],
  ["CustomerRequests:52 released", (h) => kindOf(h) === "released"],
  ["ActionBox:425", (h) => h.toLabel !== "Deadline"],
  ["QuickForward:143", (x) => x.fromLabel === "Admin" && teamTarget(x.toLabel)?.role === "incharge" && x.note?.trim()],
  ["QuickForward:161", (h) => h.fromLabel === "Admin" && /^Filing (Incharge|Designer)/.test(h.toLabel)],
  ["StaffChat:54", (h) => kindOf(h) === "forwarded" && h.note],
  ["TestPrintPhotos:21", (h) => h.toLabel === "Camera"],
  ["customer-approvals:87", (h) => h.itemId === "i1" && kindOf(h) === "change_requested"],
  ["queries:319", (x) => x.requestId === "r1" && x.toLabel !== "Deadline"],
  ["queries:326", (x) => x.requestId === "r1" && x.kind === "deadline_changed"],
];

describe("findLast gives the same entry as filter().at(-1)", () => {
  it.each(conds)("%s", (_, cond) => {
    let found = 0;
    for (let n = 0; n < 3000; n++) {
      const hs = history();
      const old = hs.filter(cond).at(-1);
      expect(hs.findLast(cond)).toBe(old); // the same object, not just equal
      if (old) found++;
    }
    expect(found).toBeGreaterThan(50); // the condition really matched often
  });

  it("test print rounds (Conversation:80, order-flow:402)", () => {
    for (let n = 0; n < 3000; n++) {
      const rounds = Array.from({ length: Math.floor(rnd() * 8) }, (_, i) => ({ n: i + 1, result: pick([null, undefined, "approved", "rejected"]) }));
      expect(rounds.findLast((t) => !t.result)?.n ?? null).toBe(rounds.filter((t) => !t.result).at(-1)?.n ?? null);
      expect(rounds.findLast((t) => t.result === "approved") ?? null).toBe(rounds.filter((t) => t.result === "approved").at(-1) ?? null);
    }
  });

  it("prices:16 nextExtraSize, old way vs new", () => {
    const old = (sizes: string[]) => sizes.map((s) => s.trim().toUpperCase()).filter(Boolean).at(-1);
    for (let n = 0; n < 3000; n++) {
      const sizes = Array.from({ length: Math.floor(rnd() * 6) }, () => pick(["", " ", "S", "m", " xl ", "XXL", "2xl", "3XL", "Youth L"]));
      expect(sizes.map((s) => s.trim().toUpperCase()).findLast(Boolean)).toBe(old(sizes));
    }
    expect(nextExtraSize([])).toBe("2XL");
    expect(nextExtraSize(["S", "M", "XL", "  "])).toBe("2XL");
    expect(nextExtraSize(["XXL", ""])).toBe("3XL");
  });
});
