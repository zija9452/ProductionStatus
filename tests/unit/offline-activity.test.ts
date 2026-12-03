import { afterEach, describe, expect, it, vi } from "vitest";
import { asSyncing, isSyncing } from "@/lib/offline/activity";

describe("Syncing… always ends (owner 2026-12-02: it spun for 6 minutes)", () => {
  afterEach(() => vi.useRealTimers());

  it("is on while work runs and off when it finishes", async () => {
    let finish!: () => void;
    const p = asSyncing(() => new Promise<void>((ok) => { finish = ok; }));
    expect(isSyncing()).toBe(true);
    finish();
    await p;
    expect(isSyncing()).toBe(false);
  });

  it("work that never finishes stops counting after 3 minutes", () => {
    vi.useFakeTimers();
    void asSyncing(() => new Promise<void>(() => {}));
    expect(isSyncing()).toBe(true);
    vi.advanceTimersByTime(3 * 60 * 1000 - 1);
    expect(isSyncing()).toBe(true);
    vi.advanceTimersByTime(2);
    expect(isSyncing()).toBe(false);
  });

  it("a failure also turns it off", async () => {
    await asSyncing(() => Promise.reject(new Error("x"))).catch(() => undefined);
    expect(isSyncing()).toBe(false);
  });
});
