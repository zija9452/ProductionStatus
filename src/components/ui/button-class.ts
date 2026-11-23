/** Button looks, usable from server and client files (Button.tsx is a client component). */
export type Variant = "default" | "primary" | "ok" | "ghost";

const VARIANTS: Record<Variant, string> = {
  default: "bg-surface text-ink border-line hover:border-muted",
  primary: "bg-gradient-to-r from-brand to-brand2 text-brand-ink border-brand hover:brightness-110 hover:border-accent",
  ok: "bg-ok text-surface border-ok hover:brightness-125",
  ghost: "bg-transparent border-transparent text-accent !px-1.5",
};

/** Prototype `button` / `.primary` / `.okbtn` / `.ghost` / `.small`. */
export function buttonClass(variant: Variant = "default", small = false, extra = "") {
  return [
    "inline-flex cursor-pointer items-center gap-1.5 rounded-md border font-semibold",
    "disabled:cursor-not-allowed disabled:opacity-45",
    small ? "px-2.5 py-[5px] text-xs" : "px-3.5 py-[9px] text-sm",
    VARIANTS[variant],
    extra,
  ].join(" ");
}
