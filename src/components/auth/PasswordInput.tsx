"use client";

import { useState, type InputHTMLAttributes } from "react";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Input } from "@/components/ui/Field";
import { passwordStrength } from "@/lib/domain/password-strength";

/**
 * A password box (owner 2026-11-25: the customer login): 👁 shows or hides it, a Caps Lock warning, and on a new
 * password a strength bar.
 */
export function PasswordInput({ meter = false, ...p }: InputHTMLAttributes<HTMLInputElement> & { meter?: boolean }) {
  const [shown, setShown] = useState(false);
  const [caps, setCaps] = useState(false);
  const [value, setValue] = useState("");
  const s = passwordStrength(value);
  const capsCheck = (e: React.KeyboardEvent<HTMLInputElement>) => setCaps(e.getModifierState("CapsLock"));
  const tone = ["bg-line", "bg-bad", "bg-warn", "bg-ok", "bg-ok"][s.score];
  return (
    <span className="flex flex-col gap-1.5">
      <span className="relative block">
        <Input {...p} type={shown ? "text" : "password"} className={`pr-10 ${p.className ?? ""}`} onKeyUp={capsCheck} onKeyDown={capsCheck}
          onBlur={() => setCaps(false)} onChange={(e) => { setValue(e.target.value); p.onChange?.(e); }} />
        <button type="button" onClick={() => setShown(!shown)} aria-label={shown ? "Hide password" : "Show password"} aria-pressed={shown}
          className="absolute inset-y-0 right-0 grid w-10 cursor-pointer place-items-center text-muted hover:text-ink">
          {shown ? <FiEyeOff aria-hidden size={16} /> : <FiEye aria-hidden size={16} />}
        </button>
      </span>
      {caps && <span role="status" className="text-[12px] font-normal text-warn">Caps Lock is on.</span>}
      {meter && value && (
        <span className="flex items-center gap-2" aria-live="polite">
          <span aria-hidden className="grid flex-1 grid-cols-4 gap-1">
            {[1, 2, 3, 4].map((i) => <span key={i} className={`h-1 ${i <= s.score ? tone : "bg-line"}`} />)}
          </span>
          <span className="w-16 text-right text-[12px] font-semibold text-muted">{s.label}</span>
        </span>
      )}
    </span>
  );
}
