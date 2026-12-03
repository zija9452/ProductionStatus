import { describe, expect, it } from "vitest";
import {
  afterResult, backoffMs, BACKOFF_MAX_MS, due, groupFor, nextSeq, recoverStale, retryNow, type OutboxItem,
} from "@/lib/domain/outbox";

const item = (p: Partial<OutboxItem> = {}): OutboxItem => ({
  id: "a", seq: 1, group: "OR-1#1", userHash: "u", kind: "complete_stage", code: "OR-1", expectAt: "cutting",
  doneAt: "2026-12-02T10:00:00.000Z", input: {}, state: "waiting", tries: 0, nextTryAt: 0, ...p,
});

describe("backoff (research R7)", () => {
  it("starts at 5 s, doubles, stops at 60 s, with at most ±20 % jitter", () => {
    expect(backoffMs(1, () => 0.5)).toBe(5_000);
    expect(backoffMs(2, () => 0.5)).toBe(10_000);
    expect(backoffMs(3, () => 0.5)).toBe(20_000);
    expect(backoffMs(10, () => 0.5)).toBe(BACKOFF_MAX_MS);
    expect(backoffMs(1, () => 0)).toBe(4_000);
    expect(backoffMs(1, () => 1)).toBe(6_000);
  });
});

describe("state after a send", () => {
  const now = 1_000_000;
  it("ok → done with the server's words", () => {
    expect(afterResult(item({ state: "sending" }), { kind: "ok", outcome: "already_done", message: "Already completed by Sara" }, now))
      .toMatchObject({ state: "done", message: "Already completed by Sara" });
  });
  it("refused → needs attention with the reason; never retried by itself", () => {
    const r = afterResult(item({ state: "sending" }), { kind: "refused", message: "Only 2 pieces are left" }, now);
    expect(r).toMatchObject({ state: "attention", message: "Only 2 pieces are left" });
  });
  it("network or server error → waiting again, one more try, later", () => {
    const r = afterResult(item({ state: "sending", tries: 1 }), { kind: "network" }, now, () => 0.5);
    expect(r).toMatchObject({ state: "waiting", tries: 2, nextTryAt: now + 10_000 });
  });
  it("signed out → waiting, not counted as a try, paused until the same user signs in", () => {
    expect(afterResult(item({ state: "sending", tries: 3 }), { kind: "signed_out" }, now)).toMatchObject({ state: "waiting", tries: 3, paused: true });
  });
});

describe("which items to send", () => {
  it("waiting, due, not paused, by seq, at most the limit", () => {
    const list = [
      item({ id: "c", seq: 3, group: "C" }), item({ id: "a", seq: 1, group: "A" }), item({ id: "late", seq: 2, group: "L", nextTryAt: 9e15 }),
      item({ id: "p", seq: 4, group: "P", paused: true }), item({ id: "d", seq: 5, group: "D", state: "done" }),
    ];
    expect(due(list, 1000, 50).map((x) => x.id)).toEqual(["a", "c"]);
    expect(due(list, 1000, 1).map((x) => x.id)).toEqual(["a"]);
  });
  it("a group waits while one of its items is not due yet (one order's actions travel together)", () => {
    const list = [item({ id: "1", seq: 1, group: "A" }), item({ id: "2", seq: 2, group: "A", nextTryAt: 9e15 })];
    expect(due(list, 0, 50)).toEqual([]);
  });
  it("a group is sent whole or not at all (never split by the limit)", () => {
    const list = [item({ id: "1", seq: 1, group: "A" }), item({ id: "2", seq: 2, group: "B" }), item({ id: "3", seq: 3, group: "B" })];
    expect(due(list, 0, 2).map((x) => x.id)).toEqual(["1"]);
  });
  it("internet back: every waiting item is due now (SC-003)", () => {
    const list = retryNow([item({ nextTryAt: 9e15, tries: 4 }), item({ id: "x", state: "attention", nextTryAt: 9e15 })], 50);
    expect(list[0].nextTryAt).toBe(50);
    expect(list[1].nextTryAt).toBe(9e15);
  });
  it("after a crash, a `sending` item older than 60 s goes back to waiting", () => {
    const [a, b] = recoverStale([item({ state: "sending", sentAt: 0 }), item({ id: "b", state: "sending", sentAt: 100_000 })], 120_000);
    expect(a.state).toBe("waiting");
    expect(b.state).toBe("sending");
  });
});

describe("groups (research R11c)", () => {
  it("an order's shortfall joins its open group and its Complete closes it", () => {
    const sf = groupFor([], { kind: "report_shortfall", orderCode: "OR-5" });
    expect(sf).toBe("OR-5#1");
    const list = [item({ group: sf, kind: "report_shortfall", code: "OR-5" })];
    expect(groupFor(list, { kind: "complete_stage", orderCode: "OR-5" })).toBe("OR-5#1");
    const closed = [...list, item({ id: "b", group: "OR-5#1", kind: "complete_stage", code: "OR-5" })];
    expect(groupFor(closed, { kind: "report_shortfall", orderCode: "OR-5" })).toBe("OR-5#2");
  });
  it("other orders and finished items never share a group", () => {
    const list = [item({ group: "OR-5#1", kind: "report_shortfall", code: "OR-5", state: "done" })];
    expect(groupFor(list, { kind: "complete_stage", orderCode: "OR-5" })).toBe("OR-5#2");
    expect(groupFor(list, { kind: "complete_stage", orderCode: "OR-6" })).toBe("OR-6#1");
  });
  it("seq keeps growing", () => {
    expect(nextSeq([])).toBe(1);
    expect(nextSeq([item({ seq: 7 }), item({ seq: 3 })])).toBe(8);
  });
});

describe("workflow moves (staff_action)", () => {
  it("always start their own group, even with an open one on the same request", () => {
    const list = [item({ group: "OR-7#1", kind: "report_shortfall", code: "OR-7" })];
    expect(groupFor(list, { kind: "staff_action", orderCode: "OR-7" })).toBe("OR-7#2");
  });
});
