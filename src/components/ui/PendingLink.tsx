"use client";

import Link, { useLinkStatus } from "next/link";
import { useEffect, useRef, type ComponentProps, type MouseEvent } from "react";
import { ButtonSpinner } from "./Button";
import type { Variant } from "./button-class";

/**
 * The spinner, only while this link's page is loading (it must sit inside the Link); once the load ends the link can
 * be clicked again.
 */
function LinkSpinner({ variant }: { variant: Variant }) {
  const { pending } = useLinkStatus();
  const mark = useRef<HTMLSpanElement>(null);
  const was = useRef(false);
  useEffect(() => {
    if (was.current && !pending) delete mark.current?.closest("a")?.dataset.opening;
    was.current = pending;
  }, [pending]);
  return <><span ref={mark} hidden />{pending && <ButtonSpinner variant={variant} />}</>;
}

/**
 * A link that looks like a button and shows it is opening (owner 2026-11-20: "New order" clicked twice while its page
 * loaded): a spinner on it while the page loads, and further clicks do nothing until then.
 */
export function PendingLink({ variant = "primary", children, onClick, ...props }: ComponentProps<typeof Link> & { variant?: Variant }) {
  return (
    <Link {...props} onClick={(e: MouseEvent<HTMLAnchorElement>) => {
      // Already opening: ignore the second click.
      if (e.currentTarget.dataset.opening) { e.preventDefault(); return; }
      if (!e.metaKey && !e.ctrlKey && !e.shiftKey && e.button === 0) {
        e.currentTarget.dataset.opening = "1";
        const a = e.currentTarget;
        // Opened in place: the link usually goes away; if it stays (same page), allow it again soon.
        setTimeout(() => { delete a.dataset.opening; }, 8000);
      }
      onClick?.(e);
    }}>
      <LinkSpinner variant={variant} />
      {children}
    </Link>
  );
}
