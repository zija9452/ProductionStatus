import { afterEach, describe, expect, it, vi } from "vitest";

describe("idle devices make no background requests (owner 2026-12-02, Neon free plan)", () => {
  afterEach(() => { vi.useRealTimers(); vi.resetModules(); vi.unstubAllGlobals(); });

  const setup = async () => {
    vi.useFakeTimers();
    const handlers: Record<string, (() => void)[]> = {};
    vi.stubGlobal("window", { addEventListener: (ev: string, f: () => void) => { (handlers[ev] ??= []).push(f); } });
    vi.stubGlobal("document", { visibilityState: "visible", addEventListener: (ev: string, f: () => void) => { (handlers[ev] ??= []).push(f); } });
    const m = await import("@/lib/idle");
    return { m, touch: () => handlers.pointerdown?.forEach((f) => f()) };
  };

  it("in use at first, idle after 15 minutes without a touch", async () => {
    const { m } = await setup();
    expect(m.isIdle()).toBe(false);
    vi.advanceTimersByTime(m.IDLE_MS + 1);
    expect(m.isIdle()).toBe(true);
  });

  it("work that came while idle runs once, when someone uses the device again", async () => {
    const { m, touch } = await setup();
    vi.advanceTimersByTime(m.IDLE_MS + 1);
    const fn = vi.fn();
    m.whenActive(fn);
    m.whenActive(fn);
    expect(fn).not.toHaveBeenCalled();
    touch();
    expect(fn).toHaveBeenCalledTimes(1);
    expect(m.isIdle()).toBe(false);
    m.whenActive(fn);
    expect(fn).toHaveBeenCalledTimes(2);
  });
});
