import Link from "next/link";
import { ADMIN_SECTIONS, type AdminSection } from "@/lib/domain/nav";

/** Prototype `.ptabs`: underline tabs, active tab has the brand underline. */
export function SectionTabs({ active }: { active: AdminSection }) {
  return (
    <nav aria-label="Administration" className="flex gap-0.5 overflow-x-auto border-b border-line">
      {ADMIN_SECTIONS.map((s) => {
        const on = s.section === active;
        return (
          <Link key={s.section} href={`/app/administration/${s.section}`} aria-current={on ? "page" : undefined}
            className={`border-b-[3px] px-3.5 py-2.5 text-sm whitespace-nowrap ${on ? "border-brand font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink"}`}>
            {s.label}
          </Link>
        );
      })}
    </nav>
  );
}
