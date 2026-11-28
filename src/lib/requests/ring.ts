import { after } from "next/server";
import { signal } from "@/lib/realtime/signal";

/**
 * Tells Admin's open screens to refetch after the response (owner 2026-11-28): Admin oversees every move, so Overview's
 * cards, Fabric use and the sidebar counts stay live. Only Admin's screens refresh (at most once per 2 s each).
 * Outside a request (a script) it does nothing.
 */
export function ringAdmin(): void {
  try { after(() => signal("admin")); } catch { /* not in a request */ }
}
