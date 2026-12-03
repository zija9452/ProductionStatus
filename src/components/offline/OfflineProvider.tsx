"use client";

import { SerwistProvider } from "@serwist/next/react";
import type { ReactNode } from "react";

/**
 * Staff-only offline support (spec 019). Registers the service worker for /app/ only (the customer portal is never
 * controlled). Off in development so hot reload is never served from a cache. Later tasks add the owner check and the
 * sync runner here (T022–T024).
 */
export function OfflineProvider({ children }: { children: ReactNode }) {
  return (
    // reloadOnOnline off (owner 2026-12-03): Serwist reloads the whole page when the internet comes back, which threw
    // away a half-filled form (a Shipment typed while offline). OfflineSession refreshes the page's data instead.
    <SerwistProvider swUrl="/sw.js" options={{ scope: "/app/" }} reloadOnOnline={false} disable={process.env.NODE_ENV === "development"}>
      {children}
    </SerwistProvider>
  );
}
