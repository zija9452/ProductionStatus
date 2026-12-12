"use client";

import { useRef, useState, type ButtonHTMLAttributes, type MouseEvent } from "react";
import { buttonClass, type Variant } from "./button-class";

export { buttonClass };

/** A small square spinner in the button's own text colour (owner 2026-11-13: box-shaped everywhere). */
/** The spinner's open side in a second colour so it shows on coloured buttons (owner 2026-11-13). */
const SPIN_SIDE: Record<Variant, string> = {
  primary: "border-t-white", // black on orange, one side white
  ok: "border-t-ink", // white on green, one side black
  // Black with one side orange (owner 2026-12-12: an empty side looked like a broken box).
  default: "border-t-brand",
  ghost: "border-t-brand",
};
export const ButtonSpinner = ({ variant = "default" }: { variant?: Variant }) => (
  <span aria-hidden className={`inline-block size-3.5 flex-none animate-spin border-2 border-current ${SPIN_SIDE[variant]}`} />
);

/**
 * A small save shows on the button itself (owner 2026-11-13): pass the save's running flag as `busy` (it also disables
 * the button); only the button that was clicked shows the spinner, the others sharing the flag are just disabled. No
 * `busy`, no spinner (chat Send: the message appears at once, owner 2026-11-13).
 */
export function Button({
  variant = "default", small = false, className = "", type = "button", busy = false, spinner = true, onClick, disabled, children, ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean; busy?: boolean; spinner?: boolean }) {
  const [clicked, setClicked] = useState(false);
  const [wasBusy, setWasBusy] = useState(busy);
  const ref = useRef<HTMLButtonElement>(null);
  // The save ended: clear the mark (set during render, React's "previous value" way).
  if (wasBusy !== busy) {
    setWasBusy(busy);
    if (!busy && clicked) setClicked(false);
  }
  // `spinner={false}`: the save already shows its own loader (the Sending box, a progress count), so one spinner only.
  const spinning = spinner && busy && clicked;
  return (
    <button
      type={type} disabled={disabled || busy} aria-busy={spinning || undefined}
      className={buttonClass(variant, small, `${className} ${spinning ? "disabled:opacity-80 disabled:cursor-wait" : ""}`)}
      ref={ref}
      onClick={(e: MouseEvent<HTMLButtonElement>) => {
        setClicked(true);
        onClick?.(e);
        // A click that did not start a save (not busy a moment later) clears the mark.
        setTimeout(() => { if (ref.current && !ref.current.disabled) setClicked(false); }, 60);
      }}
      {...props}
    >
      {/* Two colours: black + white on orange, white + black on green (owner 2026-11-13). */}
      {spinning && <ButtonSpinner variant={variant} />}
      {children}
    </button>
  );
}
