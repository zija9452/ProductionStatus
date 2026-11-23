import { PendingLink } from "@/components/ui/PendingLink";
import { buttonClass } from "@/components/ui/button-class";

const ICONS = {
  pencil: "M4 20h4L19 9l-4-4L4 16v4zM13.5 6.5l4 4",
  box: "M3 7l9-4 9 4-9 4-9-4zM3 7v10l9 4 9-4V7M12 11v10",
  list: "M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01",
};

/**
 * An empty list (owner 2026-11-13: friendly, eye-catching): a soft accent badge with an icon, a short title, one line
 * of help and, when given, the button that starts the first item. Flat, no box around it.
 */
export function EmptyState({ icon = "list", title, text, action }: {
  icon?: keyof typeof ICONS;
  title: string;
  text?: string;
  action?: { href: string; label: string };
}) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <div className="relative mb-5 grid h-20 w-20 place-items-center">
        <span className="absolute inset-0 rounded-full bg-accent-soft" />
        <span className="absolute inset-2.5 rounded-full bg-accent/15" />
        <svg viewBox="0 0 24 24" className="relative h-8 w-8 text-accent" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={ICONS[icon]} />
        </svg>
      </div>
      <h2 className="m-0 text-lg font-bold text-ink">{title}</h2>
      {text && <p className="mt-1.5 mb-0 max-w-sm text-sm text-muted">{text}</p>}
      {action && <PendingLink href={action.href} className={buttonClass("primary", false, "mt-5")}>{action.label}</PendingLink>}
    </div>
  );
}
