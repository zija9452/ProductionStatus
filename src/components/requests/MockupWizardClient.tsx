"use client";

import dynamic from "next/dynamic";
import { PageSpinner } from "@/components/ui/Loaders";

/** The wizard reads its saved draft from this device, so it renders in the browser only. */
export const MockupWizardClient = dynamic(() => import("./MockupWizard"), {
  ssr: false,
  loading: () => <PageSpinner />,
});
