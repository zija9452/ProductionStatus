import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";

export const inputClass =
  "w-full rounded-[2px] border border-line bg-surface px-2.5 py-2 text-sm font-normal text-ink";

/** Prototype `label.f`: small muted label above the control, "(Optional)" inline in italics. */
export function Field({ label, optional, children }: { label: string; optional?: boolean; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-muted">
      <span>
        {label}
        {optional && <span className="font-normal italic"> (Optional)</span>}
      </span>
      {children}
    </label>
  );
}

/** Like Field, for a group of buttons/chips (a <label> may only wrap one control). */
export function FieldGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className="flex min-w-0 flex-col gap-1 text-xs font-semibold text-muted">
      <span>{label}</span>
      {children}
    </div>
  );
}

/**
 * The control's classes: a width given by the caller (w-[72px], w-24, …) replaces the default full width. In the
 * built CSS `w-full` comes after `w-[72px]`, so both together always gave full width (the Qty box in a table showed
 * one digit, owner 2026-11-06).
 */
const controlClass = (extra = "") => `${/(^|\s)!?w-/.test(extra) ? inputClass.replace("w-full ", "") : inputClass} ${extra}`;

export const Input = (p: InputHTMLAttributes<HTMLInputElement>) => <input {...p} className={controlClass(p.className)} />;
export const Select = (p: SelectHTMLAttributes<HTMLSelectElement>) => <select {...p} className={controlClass(p.className)} />;
export const Textarea = (p: TextareaHTMLAttributes<HTMLTextAreaElement>) => (
  <textarea {...p} className={controlClass(`min-h-[60px] resize-y ${p.className ?? ""}`)} />
);

/** Prototype `.err` and `.callout`. */
export const ErrorBox = ({ children }: { children: ReactNode }) => (
  <div role="alert" className="rounded-md bg-bad-soft px-3 py-2 text-[13px] text-bad">{children}</div>
);
export const Callout = ({ children }: { children: ReactNode }) => (
  <div className="rounded-r-md border-l-[3px] border-kit bg-sunken px-3 py-2.5 text-[13px]">{children}</div>
);
export const Note = ({ children, className = "" }: { children: ReactNode; className?: string }) => (
  <p className={`m-0 text-xs text-muted ${className}`}>{children}</p>
);
