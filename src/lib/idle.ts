"use client";

/**
 * Is anyone using this device? (owner 2026-12-02: Neon's free plan counts the hours the database is awake.) A device
 * nobody touched for 15 minutes, such as a kiosk tablet or an office PC left open at night, makes no background
 * requests; work that was skipped catches up the moment someone uses it again.
 */
export const IDLE_MS = 15 * 60 * 1000;

let lastUse = Date.now();
const waiting = new Set<() => void>();
let wired = false;

function wire() {
  if (wired || typeof window === "undefined") return;
  wired = true;
  const used = () => {
    const was = isIdle();
    lastUse = Date.now();
    if (was) { const run = [...waiting]; waiting.clear(); run.forEach((f) => f()); }
  };
  for (const ev of ["pointerdown", "keydown", "touchstart", "wheel"] as const) window.addEventListener(ev, used, { passive: true });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") used(); });
}

/** True when nobody used this device for 15 minutes. */
export function isIdle(): boolean {
  wire();
  return Date.now() - lastUse > IDLE_MS;
}

/** Runs `fn` now if the device is in use, else once someone uses it again (repeats are merged). */
export function whenActive(fn: () => void): void {
  if (!isIdle()) fn();
  else waiting.add(fn);
}
