"use client";

import { ErrorScreen } from "@/components/ui/ErrorScreen";

/** A page that could not load (connection dropped…): friendly message with Try again (owner 2026-11-03). */
export default function Error(props: { error: Error & { digest?: string }; reset: () => void }) {
  return <ErrorScreen {...props} />;
}
