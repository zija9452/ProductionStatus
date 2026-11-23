"use client";

import dynamic from "next/dynamic";

/** The wizard reads its saved draft from this device, so it renders in the browser only. */
export const MockupWizardClient = dynamic(() => import("./MockupWizard"), {
  ssr: false,
  loading: () => <p className="m-0 text-xs text-muted">Loading…</p>,
});
