"use client";

import { useState, type InputHTMLAttributes } from "react";
import { Input } from "@/components/ui/Field";

/** A PIN / password box with an eye to see what is typed (owner 2026-11-16). */
export function SecretInput(p: Omit<InputHTMLAttributes<HTMLInputElement>, "type">) {
  const [shown, setShown] = useState(false);
  return (
    <div className="relative">
      <Input {...p} type={shown ? "text" : "password"} className={`pr-10 ${p.className ?? ""}`} />
      <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide" : "Show"} title={shown ? "Hide" : "Show"}
        className="absolute inset-y-0 right-0 grid w-10 cursor-pointer place-items-center text-muted hover:text-ink">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
          {!shown && <path d="M3 3l18 18" />}
        </svg>
      </button>
    </div>
  );
}
