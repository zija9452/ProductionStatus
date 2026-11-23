import { describe, expect, it } from "vitest";
import { historyKind } from "@/lib/domain/history-kind";
import { planMove, type MockupAction, type MockupState } from "@/lib/domain/mockup-flow";
import { planOrderMove, testPrintReturn, type OrderAction, type OrderState } from "@/lib/domain/order-flow";
import { planComplete } from "@/lib/domain/production";
import { STAGES } from "@/lib/domain/roles";
import type { Holder } from "@/lib/domain/request";

/*
 * Typed history (owner 2026-11-17): every move a planner makes names its own kind. It must be the kind its action text
 * means (the same check `withKinds` makes before a row is stored), for every action in every state a request can be in.
 */
const HOLDERS: Holder[] = ["admin", "incharge", "designer", "client", "client_q", "checker", "camera", "done", ...STAGES];
const MOCKUP: MockupAction[] = ["forward", "ask", "send", "admin_approve", "assign", "approve", "submit", "back", "c_approve", "c_changes", "c_reply"];
const ORDER: OrderAction[] = ["forward", "ask", "assign", "submit", "approve", "back", "produce", "reuse", "release", "checked", "c_reply",
  "test_print", "tp_photos", "tp_ok", "tp_send", "c_approve", "c_changes", "admin_approve"];
const TP = ["none", "needed", "printing", "ready", "customer", "approved"] as const;
const items = [{ id: "j", categoryName: "Jersey" }, { id: "s", categoryName: "Shorts" }];

const checkMove = (m: object) => {
  if ("error" in m) return 0;
  const move = m as { kind: string; action: string; fromLabel: string; toLabel: string };
  // The action stored for a submit is "Submitted Rev <n>" (the planner says "Submitted Rev").
  expect(historyKind(move.action, move.fromLabel, move.toLabel).kind, move.action).toBe(move.kind);
  return 1;
};

describe("each planned move's kind = the kind of its action text", () => {
  it("mockup moves", () => {
    let n = 0;
    for (const at of HOLDERS) for (const action of MOCKUP) for (const pendingRev of [null, 2]) for (const selfReview of [false, true]) {
      const s: MockupState = { at, pendingRev, designerId: "d1" };
      n += checkMove(planMove(action, s, { note: "Change the logo", selfReview } as never, { designer: "Ali", newDesigner: "Sara" }));
    }
    expect(n).toBeGreaterThan(10);
  });

  it("order moves", () => {
    let n = 0;
    for (const at of HOLDERS) for (const action of ORDER) for (const testPrint of TP) for (const pendingRev of [null, 2]) {
      const s: OrderState = { at, pendingRev, designerId: "d1", rev: 2, kind: "addon", canReuse: true, testPrint };
      for (const stage of ["printing", "cutting"] as const) for (const backTo of [undefined, "camera", "designer", "incharge"] as const) {
        n += checkMove(planOrderMove(action, s, { note: "Change the logo", items, routes: { j: "printing", s: "printing" }, stage, backTo, files: 1, tpRev: 1 } as never,
          { designer: "Ali", newDesigner: "Sara", reuseFrom: "OR-1001-1" }));
      }
    }
    expect(n).toBeGreaterThan(20);
  });

  it("stage completion and the test print's return from Cutting", () => {
    for (const at of STAGES) checkMove(planComplete(at, at, 0));
    for (const tp of TP) {
      const back = testPrintReturn("cutting", tp);
      if (back) expect(historyKind(back.action).kind).toBe(back.kind);
    }
  });
});
