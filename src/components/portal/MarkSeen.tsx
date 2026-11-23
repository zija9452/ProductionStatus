"use client";

import { useEffect } from "react";
import { readCustomerRequestNotifications } from "@/app/(portal)/portal/notification-actions";
import { NOTIFS_SEEN } from "@/components/ui/NotificationBell";

/**
 * The customer opened a request page by hand (not from the bell): its notifications count as seen (owner 2026-11-03)
 * and the bell's count updates. `stamp` changes when the page gets new data, so new rows seen here are marked too.
 */
export function MarkSeen({ code, stamp }: { code: string; stamp: string }) {
  useEffect(() => {
    void readCustomerRequestNotifications(code)
      .then((n) => { if (n) window.dispatchEvent(new Event(NOTIFS_SEEN)); })
      .catch(() => {});
  }, [code, stamp]);
  return null;
}
