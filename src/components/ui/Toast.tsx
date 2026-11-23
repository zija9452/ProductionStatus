"use client";

import { createContext, use, useCallback, useEffect, useState, type ReactNode } from "react";
import { NET_ERROR } from "@/lib/domain/request";

/** A network failure, not a bug: an Event thrown as an error (a socket or image), or the browser's failed fetch. */
export function isConnectionError(reason: unknown): boolean {
  if (typeof Event !== "undefined" && reason instanceof Event) return true;
  const msg = reason instanceof Error ? reason.message : typeof reason === "string" ? reason : "";
  return /failed to fetch|networkerror|load failed|fetch failed|network request failed|connection (closed|lost|refused)|websocket/i.test(msg);
}

const ToastContext = createContext<(text: string) => void>(() => {});

/** Prototype `.toast`: dark pill at the bottom centre, hides after 3.2 s. */
export function ToastProvider({ children }: { children: ReactNode }) {
  const [text, setText] = useState<string | null>(null);
  const show = useCallback((t: string) => {
    setText(t);
    setTimeout(() => setText((cur) => (cur === t ? null : cur)), 3200);
  }, []);
  // A dropped connection that no screen caught (owner 2026-11-19: "Error event" → say it is the internet): a bare
  // Event or a failed fetch shows the connection message instead of nothing (or a technical text).
  useEffect(() => {
    const onRejection = (e: PromiseRejectionEvent) => {
      if (!isConnectionError(e.reason)) return;
      e.preventDefault();
      show(NET_ERROR);
    };
    window.addEventListener("unhandledrejection", onRejection);
    return () => window.removeEventListener("unhandledrejection", onRejection);
  }, [show]);
  return (
    <ToastContext value={show}>
      {children}
      {text && (
        <div role="status" className="fixed bottom-[calc(16px+env(safe-area-inset-bottom,0px))] left-1/2 z-20 max-w-[calc(100%-32px)] -translate-x-1/2 rounded-md bg-ink px-4 py-2.5 text-sm text-bg">
          {text}
        </div>
      )}
    </ToastContext>
  );
}

export const useToast = () => use(ToastContext);
