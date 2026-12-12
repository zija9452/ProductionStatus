"use client";

import { useEffect, useState } from "react";

/**
 * After "Too many requests" (Better Auth allows 3 emails a minute): the seconds left before the next try, counting
 * down, so the page can say "Not sent… try again in 42 s" and keep the button off until then (owner 2026-12-12).
 */
export function useRetryWait() {
  const [until, setUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (until <= now) return;
    const t = setTimeout(() => setNow(Date.now()), 1000);
    return () => clearTimeout(t);
  }, [until, now]);
  const left = Math.max(0, Math.ceil((until - now) / 1000));
  /** fetchOptions for an authClient call: on a 429 it starts the wait from Better Auth's X-Retry-After header. */
  const fetchOptions = {
    onError({ response }: { response: Response }) {
      if (response.status !== 429) return;
      const secs = Number(response.headers.get("X-Retry-After")) || 60;
      const t = Date.now();
      setNow(t);
      setUntil(t + secs * 1000);
    },
  };
  return { left, fetchOptions };
}

/** The message for a wait: says plainly that nothing was sent. */
export const waitMessage = (left: number) => `Not sent: too many tries. Please try again in ${left} s.`;
