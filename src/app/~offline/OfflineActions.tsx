"use client";

import { Button } from "@/components/ui/Button";

/**
 * The offline page's buttons (owner 2026-12-02: "back jane ka button bhi do"): back to the page before (a saved one
 * opens without internet), else the staff app's start; and try again once the internet is back.
 */
export function OfflineActions() {
  const back = () => {
    if (window.history.length > 1) window.history.back();
    // A full page load on purpose: offline, the service worker answers it from the saved copy.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    else window.location.assign("/app");
  };
  return (
    <div className="mt-5 flex flex-wrap justify-center gap-2.5">
      <Button onClick={back}>← Go back</Button>
      <Button variant="primary" onClick={() => window.location.reload()}>Try again</Button>
    </div>
  );
}
