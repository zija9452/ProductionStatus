"use client";

import { PendingLink } from "@/components/ui/PendingLink";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Fragment, useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { LogoutButton } from "@/components/auth/LogoutButton";

/** One menu entry. `icon` is an SVG path (24px box, stroke). */
export type SideItem = {
  /** May carry a query (`/app/administration/departments?dept=printing`); with no such query on the page, the first child of its parent is the one open. */
  href: string; label: string;
  /** Top-level items only; nested ones have none. */
  icon?: string;
  /** Nested items under a ▾ (owner 2026-11-14: Administration's sections, Employees' departments). */
  children?: SideItem[];
  /** Badge (work waiting). */
  count?: number;
  /** Indented sub-item (production stages). */
  sub?: boolean;
  /** Small heading shown above this item. */
  section?: string;
  /** Also active on pages under it (e.g. Administration's sections). */
  prefix?: boolean;
  /** A group with no page of its own (Product ▾, owner 2026-12-11): clicking its name opens or closes its list. */
  group?: boolean;
  /** Open only on its page with no filter in the address (Employees ▾ › Departments, owner 2026-12-11). */
  plain?: boolean;
};

/**
 * How the sidebar is drawn: `full` (names), `compact` (icons only), or `auto` (full on wide screens, icons only on
 * tablets). The phone menu is always full.
 */
type Mode = "full" | "compact" | "auto";

/** The class for a mode: always (compact), only on tablets (auto), never (full). */
/** Log out: a door with an arrow going out. */
const LOGOUT = "M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 17l-5-5 5-5M5 12h11";

const by = (mode: Mode, c: { compact: string; auto: string }) => (mode === "full" ? "" : mode === "compact" ? c.compact : c.auto);

/**
 * The open page's orange bar: on the item's left edge; on the closed sidebar at the sidebar's own left edge (owner
 * 2026-11-17), 6px left of the centred 40px button (52px sidebar, 4px padding).
 */
// Written out in full: Tailwind only makes classes it finds as they are.
const activeBar = (mode: Mode) => (mode === "full" ? "shadow-[inset_3px_0_0_var(--brand)]"
  : mode === "compact" ? "before:absolute before:inset-y-0 before:-left-1.5 before:w-[3px] before:bg-brand"
  : "shadow-[inset_3px_0_0_var(--brand)] rail:shadow-none rail:before:absolute rail:before:inset-y-0 rail:before:-left-1.5 rail:before:w-[3px] rail:before:bg-brand");

/**
 * A menu button on the closed sidebar: a 40px square in the middle, the icon in its middle. Important (!) so the open
 * row's padding and edge margin (px-3, pl-[15px], -ml-3) never win over it (owner 2026-11-17: icons sat off-centre).
 */
const CLOSED_BTN = "mx-auto! size-10! flex-none! justify-center! p-0! rounded-md!";
const RAIL_BTN = "rail:mx-auto! rail:size-10! rail:flex-none! rail:justify-center! rail:p-0! rail:rounded-md!";

/** Menu icons: one size open or closed (owner 2026-11-17). */
const ICON = "size-[22px]";

/**
 * Open sidebar: a menu row reaches the sidebar's left edge and its icon sits 15px in (owner 2026-11-17), the same place
 * as on the closed sidebar (the 40px button centred in 52px, icon centred in it), so icons don't move; the orange bar
 * is on the edge in both. Written out in full for Tailwind.
 */
const rowEdge = (mode: Mode) => (mode === "full" ? "-ml-3 pl-[15px] rounded-l-none" : mode === "compact" ? ""
  : "-ml-3 pl-[15px] rounded-l-none rail:rounded-l-md");

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";

const Svg = ({ d, className = "size-[18px]" }: { d: string; className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" className={`${className} flex-none fill-none stroke-current stroke-[1.8] [stroke-linecap:round] [stroke-linejoin:round]`}>
    <path d={d} />
  </svg>
);

const MENU = "M4 7h16M4 12h16M4 17h16";
const CHEVRON = "M6 9l6 6 6-6";

/** Split an href into its path and its query. */
const parts = (href: string) => { const [p, q = ""] = href.split("?"); return { p, q: new URLSearchParams(q) }; };

/**
 * Whether `n` is the open page. A nested item with a query is open when the page has that query, or, when the page
 * has none of it, when it is the first of its parent's children (the parent's page opens on it).
 */
function isOn(n: SideItem, path: string, query: URLSearchParams, first: boolean): boolean {
  const { p, q } = parts(n.href);
  if (n.plain) return path === p && !query.size;
  // A plain nested item is also open on the pages under it (a customer's page under Customers).
  if (!q.size) return path === p || path.startsWith(`${p}/`);
  if (path !== p) return false;
  return [...q.entries()].every(([k, v]) => query.get(k) === v || (first && !query.has(k)));
}

/**
 * The first child stands for its parent's page only when the parent has no page of its own there (Departments ▾ is its
 * own list page, owner 2026-11-14, so none of its departments is open on it).
 */
const firstOf = (parent: SideItem, child: SideItem, i: number) => i === 0 && parts(child.href).p !== parts(parent.href).p;

/** The page is `n` or under it (its path or a deeper one), or one of its nested items' (Product ▾'s Sizes, owner 2026-12-11). */
const isUnder = (n: SideItem, path: string): boolean => {
  const { p } = parts(n.href);
  return path === p || path.startsWith(`${p}/`) || !!n.children?.some((c) => isUnder(c, path));
};

/** The deepest menu item of the open page, for the top bar's name. */
function findHere(items: SideItem[], path: string, query: URLSearchParams): SideItem | undefined {
  for (const n of items) {
    if (!(n.prefix || n.children ? isUnder(n, path) : path === parts(n.href).p)) continue;
    if (n.children) {
      const inner = n.children.map((c, i) => (c.children ? findHere([c], path, query) : isOn(c, path, query, firstOf(n, c, i)) ? c : undefined)).find(Boolean);
      if (inner) return inner;
    }
    return n;
  }
  return undefined;
}

/** One nested menu entry (and its own nested ones under a ▾). */
function SubItem({ n, depth, first, path, query, onPick }: {
  n: SideItem; depth: number; first: boolean; path: string; query: URLSearchParams; onPick?: () => void;
}) {
  const under = isUnder(n, path);
  const [manual, setManual] = useState<boolean | null>(null);
  const open = manual ?? under;
  // A menu with its own page (Departments): open there when none of its items is.
  const on = n.group ? false : n.children ? path === parts(n.href).p && !n.children.some((c) => isOn(c, path, query, false)) : isOn(n, path, query, first);
  const pad = depth === 1 ? "pl-[38px]" : "pl-[52px]";
  return (
    <>
      {n.section && <span className={`mt-2 ${pad} pb-0.5 font-mono text-[10px] font-semibold uppercase tracking-[.08em] text-sbmuted`}>{n.section}</span>}
      {n.group ? (
        // A group (Product ▾): the whole row opens or closes the list; it is no page.
        <button type="button" aria-expanded={open} onClick={() => setManual(!open)}
          className={`flex w-full cursor-pointer items-center rounded-md bg-transparent py-[6px] pr-1.5 ${pad} text-left text-[13px] whitespace-nowrap hover:bg-sb2 hover:text-sbfg ${under ? "text-sbfg" : "text-sbmuted"}`}>
          <span className="flex-1">{n.label}</span>
          <span aria-hidden className="grid size-6 flex-none place-items-center">
            <Svg d={CHEVRON} className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </span>
        </button>
      ) : n.children ? (
        // A menu with its own items and page (Departments ▾, owner 2026-11-14): one row; the name opens its page (All
        // departments) and the list under it, the ▾ only opens or closes the list.
        <Link href={n.href} aria-current={on ? "page" : undefined} aria-expanded={open} onClick={() => { setManual(on ? !open : true); onPick?.(); }}
          className={`flex w-full items-center rounded-md py-[6px] pr-1.5 ${pad} text-[13px] whitespace-nowrap hover:bg-sb2 hover:text-sbfg ${
            on ? "bg-sb2 font-semibold text-sbfg shadow-[inset_3px_0_0_var(--brand)]" : under ? "text-sbfg" : "text-sbmuted"}`}>
          <span className="flex-1">{n.label}</span>
          <span role="button" aria-label={`${open ? "Close" : "Open"} ${n.label}`} onClick={(e) => { e.preventDefault(); e.stopPropagation(); setManual(!open); }}
            className="grid size-6 flex-none place-items-center">
            <Svg d={CHEVRON} className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </span>
        </Link>
      ) : (
        <Link href={n.href} aria-current={on ? "page" : undefined} onClick={() => onPick?.()}
          className={`block rounded-md py-[6px] pr-2 ${pad} text-[13px] whitespace-nowrap hover:bg-sb2 hover:text-sbfg ${
            on ? "bg-sb2 font-semibold text-sbfg shadow-[inset_3px_0_0_var(--brand)]" : under ? "text-sbfg" : "text-sbmuted"}`}>
          {n.label}
        </Link>
      )}
      {n.children && open && n.children.map((c, i) => (
        <SubItem key={c.href} n={c} depth={depth + 1} first={firstOf(n, c, i)} path={path} query={query} onPick={onPick} />
      ))}
    </>
  );
}

/** A top-level menu entry; with nested ones, a ▾ opens them under it (names shown only; icons-only keeps the link). */
function TopItem({ n, mode, hide, tip, path, query, onPick, railCount }: {
  n: SideItem; mode: Mode; hide: string; tip?: boolean; path: string; query: URLSearchParams; onPick?: () => void;
  /** Icons only (owner 2026-11-16): the production stages are hidden, so Production shows their counts too. */
  railCount?: number;
}) {
  const under = isUnder(n, path);
  const on = path === n.href || (!!(n.prefix || n.children) && under);
  const [manual, setManual] = useState<boolean | null>(null);
  const open = !!n.children && (manual ?? under);
  return (
    <>
      <div className="flex items-center">
        <Link href={n.href} aria-current={on && !n.children ? "page" : undefined} aria-expanded={n.group ? open : undefined} title={tip ? n.label : undefined}
          onClick={(e) => {
            // A group (Administration ▾, Product ▾, owner 2026-12-11): with names showing, its name only opens or closes
            // the list; icons only (no list to open), it still opens its first page.
            const label = e.currentTarget.querySelector<HTMLElement>("[data-label]");
            if (n.group && label && getComputedStyle(label).display !== "none") { e.preventDefault(); setManual(!open); return; }
            if (n.children) setManual(true);
            onPick?.();
          }}
          className={`relative flex flex-1 items-center gap-2.5 rounded-md px-3 text-sm font-medium whitespace-nowrap hover:bg-sb2 hover:text-sbfg ${
            n.sub ? "py-[7px] pl-[26px] text-[13px]" : `py-[9px] ${rowEdge(mode)}`} ${by(mode, { compact: CLOSED_BTN, auto: RAIL_BTN })} ${
            on ? `text-sbfg ${n.children && open ? "" : `bg-sb2 ${activeBar(mode)}`}` : "text-sbmuted"}`}>
          {n.icon && <Svg d={n.icon} className={n.sub ? "size-4" : ICON} />}
          <span data-label className={`flex-1 ${hide}`}>{n.label}</span>
          {n.count ? (
            <span className={`keep-round rounded-full bg-brand px-[7px] font-mono text-[11px] font-bold text-brand-ink ${
              by(mode, { compact: "hidden", auto: "rail:hidden" })}`}>{n.count}</span>
          ) : null}
          {/* Icons only (owner 2026-11-16): one small badge, the same place on every icon. */}
          {railCount ? (
            <span className={`keep-round pointer-events-none absolute top-[3px] left-1/2 ml-[3px] h-4 min-w-4 place-items-center rounded-full bg-brand px-1 font-mono text-[9.5px] leading-none font-bold text-brand-ink ${
              mode === "full" ? "hidden" : by(mode, { compact: "grid", auto: "hidden rail:grid" })}`}>{railCount > 99 ? "99+" : railCount}</span>
          ) : null}
          {/* A group's ▾ sits inside its row, so the whole row lights up as one on hover (owner 2026-12-11). */}
          {n.group && (
            <span aria-hidden className={`-mr-1.5 grid size-6 flex-none place-items-center ${hide}`}>
              <Svg d={CHEVRON} className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
            </span>
          )}
        </Link>
        {n.children && !n.group && (
          <button type="button" aria-label={`${open ? "Close" : "Open"} ${n.label}`} aria-expanded={open} onClick={() => setManual(!open)}
            className={`grid size-8 flex-none cursor-pointer place-items-center rounded-md text-sbmuted hover:bg-sb2 hover:text-sbfg ${hide}`}>
            <Svg d={CHEVRON} className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        )}
      </div>
      {open && (
        <div className={`flex flex-col gap-0.5 ${hide}`}>
          {n.children!.map((c, i) => <SubItem key={c.href} n={c} depth={1} first={i === 0} path={path} query={query} onPick={onPick} />)}
        </div>
      )}
    </>
  );
}

/** The sidebar's content: ☰ and brand, the signed-in card, an optional main action, the menu and Log out. */
function SideContent({ brand, user, action, items, logoutTo, mode, onToggle, onPick, sideTop }: {
  brand: { title: string; subtitle: string };
  user: { name: string; line: string; extra?: ReactNode };
  action?: { href: string; label: string };
  items: SideItem[];
  logoutTo: string;
  mode: Mode;
  /** Desktop ☰: switch between names and icons only. */
  onToggle?: () => void;
  /** Phone menu: close it when a link is picked. */
  onPick?: () => void;
  /** Shown in the top row next to ☰ (the customer's bell), on computers. */
  sideTop?: ReactNode;
}) {
  const path = usePathname();
  const query = useSearchParams();
  const hide = by(mode, { compact: "hidden", auto: "rail:hidden" });
  const tip = mode === "full" ? undefined : true;
  return (
    <>
      {/* Stays at the top while the menu scrolls (owner 2026-12-12): ☰, logo, name and the user card. It covers the
          sidebar's 18px top padding and sticks at its very top edge (-18px: the browser counts from inside the padding, so
          top-0 left an 18px gap the menu showed through, owner 2026-12-12). */}
      {/* Over the sidebar's side padding too (owner 2026-12-12: the menu showed left and right of it): 12px open, 4px
          icons only, the same as the sidebar's own px-3 / px-1. pb-3 -mb-3: covers 12px below without adding space (the gap
          under ☰ stays 16px, owner 2026-12-12). */}
      <div className={`sticky -top-[18px] z-10 -mt-[18px] flex flex-col gap-4 bg-sb pt-[18px] pb-3 -mb-3 ${mode === "full" ? "-mx-3 px-3" : by(mode, { compact: "-mx-1 px-1", auto: "-mx-3 px-3 rail:-mx-1 rail:px-1" })}`}>
      {/* ☰ at the same place open or closed (owner 2026-11-17: where the closed one is): 8px from the left. Closed:
          centred in the 52px sidebar ((52 − 36) / 2); open: the sidebar's 12px padding pulled back 4px. */}
      <div className={`flex items-center gap-2 ${mode === "full" ? "-ml-1" : by(mode, { compact: "flex-col", auto: "-ml-1 rail:ml-0 rail:flex-col" })}`}>
        {/* Not on the closed (icons-only) sidebar (owner 2026-11-17): only ☰ there. */}
        {/* Bigger (owner 2026-11-25: the J&S SVG logo), closer to the name (4px apart). */}
        <Image style={{ width: 52, height: "auto" }} src="/jns_logo.svg" alt="J&S Sportswear" unoptimized width={52} height={52} className={`-mr-1 flex-none ${hide}`} />
        <div className={`min-w-0 ${hide}`}>
          <b className="block truncate font-display text-[18px] uppercase tracking-[.03em]">{brand.title}</b>
          <span className="block truncate text-[11px] text-sbmuted">{brand.subtitle}</span>
        </div>
        {sideTop && <div className={`ml-auto text-ink ${by(mode, { compact: "ml-0", auto: "rail:ml-0" })}`}>{sideTop}</div>}
        {/* ☰ first, on the left (owner 2026-11-17; was on the right), white and bold. */}
        {onToggle && (
          <button type="button" onClick={onToggle} aria-label="Show or hide menu names" title="Show or hide menu names"
            className="order-first grid size-9 flex-none cursor-pointer place-items-center rounded-md text-sbfg hover:bg-sb2 [&_svg]:stroke-[2.6]">
            <Svg d={MENU} className="size-6" />
          </button>
        )}
      </div>

      {/* The user's card; none on the closed sidebar (owner 2026-11-17: not even the round letter). */}
      <div className={`flex flex-col gap-2 rounded-lg bg-sb2 p-3 ${hide}`}>
        <div className="flex items-center gap-2.5" title={tip && `${user.name} · ${user.line}`}>
          <span aria-hidden className="grid size-9 flex-none place-items-center rounded-full bg-brand font-display text-sm font-bold text-brand-ink">{initials(user.name)}</span>
          <div className={`min-w-0 ${hide}`}>
            <b className="block truncate text-sm">{user.name}</b>
            <span className="block truncate text-[11px] text-sbmuted">{user.line}</span>
          </div>
        </div>
        {user.extra && <div className={`[&_button]:text-sbmuted [&_button:hover]:text-sbfg ${hide}`}>{user.extra}</div>}
      </div>
      </div>

      {action && (
        <PendingLink href={action.href} onClick={onPick} title={tip && action.label}
          className="flex items-center justify-center gap-1.5 rounded-md bg-brand px-3 py-2.5 text-sm font-semibold text-brand-ink hover:brightness-95">
          <span aria-hidden className="text-base leading-none">+</span>
          <span className={hide}>{action.label}</span>
        </PendingLink>
      )}

      <nav aria-label="Menu" className="flex flex-col gap-0.5">
        {items.map((n, i) => {
          // Icons only: the indented stages under an item are hidden; their counts go on that item's badge.
          // An item with its own count already totals its stages (Production = every order in production), so it
          // keeps that number, the same as open (owner 2026-11-28: closed showed 59, open 29); only an item with no
          // count of its own adds its stages up.
          let railCount = n.count ?? 0;
          if (!n.sub && !n.count) for (let j = i + 1; j < items.length && items[j].sub; j++) railCount += items[j].count ?? 0;
          return (
            <Fragment key={n.href}>
              {n.section && (
                <span className={`mt-3 pr-3 pl-[3px] pb-1 font-mono text-[10.5px] font-semibold uppercase tracking-[.08em] text-sbmuted first:mt-0 ${hide}`}>
                  {n.section}
                </span>
              )}
              {n.sub
                ? <div className={hide}><TopItem n={n} mode={mode} hide={hide} tip={tip} path={path} query={query} onPick={onPick} /></div>
                : <TopItem n={n} mode={mode} hide={hide} tip={tip} path={path} query={query} onPick={onPick} railCount={railCount} />}
            </Fragment>
          );
        })}
      </nav>

      {/* Log out (owner 2026-11-16): set apart at the bottom, an icon, red on hover, a spinner while it signs out. */}
      <div className="mt-auto border-t border-white/10 pt-3">
        <LogoutButton to={logoutTo} title={tip && "Log out"}
          label={<><Svg d={LOGOUT} className={ICON} /><span className={hide}>Log out</span></>}
          busyLabel={<><span aria-hidden className="keep-round size-[18px] flex-none animate-spin rounded-full border-2 border-current border-t-transparent" /><span className={hide}>Logging out…</span></>}
          className={`group flex ${mode === "compact" ? "" : "w-[calc(100%+12px)]"} cursor-pointer items-center gap-2.5 rounded-md px-3 py-[9px] text-left text-sm font-medium text-sbmuted transition-colors hover:bg-bad/15 hover:text-bad disabled:cursor-wait disabled:opacity-70 ${rowEdge(mode)} ${
            by(mode, { compact: CLOSED_BTN, auto: RAIL_BTN })}`} />
      </div>
    </>
  );
}

/**
 * App frame shared by staff and customers (owner 2026-10-27): on computers a sidebar with ☰ to switch between names
 * and icons only (remembered on this device; tablets start with icons only), and on phones a top bar with ☰ that
 * slides the full menu in. `top` (the bell) sits top right: over the page heading row (`topOverlay`, staff pages
 * start with a heading) or on its own row (customer pages have buttons on the right).
 */
export function AppShell({ brand, user, action, items, logoutTo, top, topOverlay = false, topInSidebar = false, topFixed = false, topBar = false, topSearch = false, surface = false, sidePad = "22px", children }: {
  brand: { title: string; subtitle: string };
  user: { name: string; line: string; extra?: ReactNode };
  action?: { href: string; label: string };
  items: SideItem[];
  logoutTo: string;
  top?: ReactNode;
  topOverlay?: boolean;
  /** Computers: `top` goes in the sidebar's top row, leaving the page's top free (customer pages, owner 2026-10-27). */
  topInSidebar?: boolean;
  /** Room left and right of the page on bigger screens (owner 2026-12-09: staff less than customers); phones keep 8px. */
  sidePad?: string;
  /** Computers: `top` stays fixed at the top right while the page scrolls; the page starts under it (customer pages). */
  topFixed?: boolean;
  /**
   * A bar fixed at the top of the page (owner 2026-10-29, staff): the page's name on the left (from the menu item of the
   * open page) and `top` (the bell) on the right.
   */
  topBar?: boolean;
  /** Staff (owner 2026-11-19): the page's search goes in the top bar's centre; not on customer pages. */
  topSearch?: boolean;
  /** White page background (customer and staff pages, owner 2026-10-29) instead of grey. */
  surface?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  // Icons only on every page load and refresh (owner 2026-11-16); ☰ opens the names until the next load.
  const [picked, setPicked] = useState<Mode | null>(null);
  const mode = picked ?? "compact";
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  /** ☰ on a computer: names ↔ icons only, from what the screen shows now (tablets show icons only in auto). */
  const toggle = () => {
    const iconsNow = mode === "compact" || (mode === "auto" && window.matchMedia("(max-width: 1100px)").matches);
    setPicked(iconsNow ? "full" : "compact");
  };
  const side = { brand, user, action, items, logoutTo };
  const path = usePathname();
  const query = useSearchParams();
  const here = findHere(items, path, query);
  const last = path.split("/").filter(Boolean).pop() ?? "";
  const menuName = here?.label ?? (last.charAt(0).toUpperCase() + last.slice(1)).replace(/-/g, " ");
  // Under a menu page (owner 2026-11-06): ".../new" is "New <page>", a request's page shows its code (MR-1001).
  // "+ Add article" (owner 2026-11-06): /portal/mockup/new?to=MR-1001 is "Add article · MR-1001".
  const addTo = last === "new" ? query.get("to") : null;
  const pageName = addTo ? `Add article · ${addTo}` : here && path !== here.href
    ? last === "new" ? `New ${menuName.toLowerCase()}` : /^[A-Z]{2}-\d+/.test(decodeURIComponent(last)) ? decodeURIComponent(last) : menuName
    : menuName;
  const waiting = items.reduce((a, n) => a + (n.count ?? 0), 0);
  const cols = mode === "full" ? "grid-cols-[248px_minmax(0,1fr)]"
    // Closed (icons only) 52px (owner 2026-11-17: thinner; was 60px).
    : mode === "compact" ? "grid-cols-[52px_minmax(0,1fr)]"
    : "grid-cols-[248px_minmax(0,1fr)] rail:grid-cols-[52px_minmax(0,1fr)]";

  return (
    // Printed (a report, owner 2026-11-21): only the page, no sidebar or top bars.
    // Phones: the top bar takes only its own height and the page the rest; on a short page the screen-tall grid
    // shared the spare space and the top bar grew to ~200px (owner 2026-11-23).
    <div className={`grid min-h-screen ${cols} transition-[grid-template-columns] duration-300 ease-in-out phone:grid-cols-1 phone:grid-rows-[auto_1fr] print:block`}>
      {/* Computers and tablets: the sidebar stays in place while the page scrolls. */}
      {/* One side padding per mode (owner 2026-11-17): px-3 always plus px-1 closed let px-3 win, so the closed
          sidebar had 28px inside and its 40px buttons ran off to the right. */}
      <aside className={`sb-scroll sticky top-0 flex h-screen flex-col gap-4 overflow-x-hidden overflow-y-auto bg-sb py-[18px] text-sbfg phone:hidden print:hidden ${
        mode === "full" ? "px-3" : mode === "compact" ? "px-1" : "px-3 rail:px-1"}`}>
        <SideContent {...side} mode={mode} onToggle={toggle} sideTop={topInSidebar ? top : undefined} />
      </aside>

      {/* Phones: top bar with the menu button on the left, the logo and name in the middle (owner 2026-11-25), and
          `top` on the right. Both sides take the same width, so the middle stays centred. */}
      <header className="sticky top-0 z-30 hidden grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-2.5 bg-sb px-3 py-2 text-sbfg phone:grid print:hidden">
        <button type="button" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}
          className="relative grid size-10 cursor-pointer place-items-center justify-self-start rounded-md hover:bg-sb2">
          <Svg d={MENU} className="size-6" />
          {waiting > 0 && <span className="keep-round absolute top-1 right-1 size-2.5 rounded-full bg-brand" />}
        </button>
        {/* As before on phones (owner 2026-11-25), 4px from the name like the sidebar's. */}
        <div className="flex min-w-0 items-center gap-1">
          <Image style={{ width: 30, height: "auto" }} src="/jns_logo.svg" alt="J&S Sportswear" unoptimized width={30} height={30} className="flex-none" />
          {/* Only the company's logo and name (owner 2026-12-12, option A): a list says its own name above its cards. */}
          <b className="min-w-0 truncate font-display text-[17px] uppercase tracking-[.03em]">{brand.title}</b>
        </div>
        <div className="justify-self-end text-ink">{top}</div>
      </header>
      {open && (
        <div className="fixed inset-0 z-50 hidden phone:block" role="dialog" aria-modal="true" aria-label="Menu">
          <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="absolute inset-0 cursor-default bg-ink/50" />
          {/* Wider on phones (owner 2026-11-23): 85% of the screen, at most 340px (was 280px, ~72% on a 390px phone). */}
          <aside className="sb-scroll relative flex h-full w-[85vw] max-w-[340px] flex-col gap-4 overflow-y-auto bg-sb px-3 py-[18px] text-sbfg shadow-xl">
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)}
              className="absolute top-3 right-3 z-20 grid size-9 cursor-pointer place-items-center rounded-md text-sbmuted hover:bg-sb2 hover:text-sbfg">
              <Svg d="M6 6l12 12M18 6L6 18" className="size-5" />
            </button>
            <SideContent {...side} mode="full" onPick={() => setOpen(false)} />
          </aside>
        </div>
      )}

      {/* With the bell over the heading row, the page's first row keeps room on its right for it. */}
      {/* Side room in one value, --page-x (owner 2026-12-09): the staff layout sets it (sidePad), customer pages
          22px; the top bar, side panels and sticky bars line up with it. */}
      <main style={{ "--page-x": sidePad } as CSSProperties} className={`relative flex min-w-0 flex-col gap-4 px-[var(--page-x)] py-[22px] max-sm:p-2 ${surface ? "bg-surface" : "bg-bg"} ${
        top && topOverlay && !topFixed && !topBar ? "min-[821px]:[&>:nth-child(2)]:pr-14" : ""}`}>
        {topBar && (
          // Like a navigation bar: fixed at the top, a soft shadow under it, the bell up in it (owner 2026-10-29).
          // Phones: pulled out by exactly main's padding (8px); 14px made the page 12px wider than the screen, so it
          // panned sideways/up a little and the phone top bar seemed to move (owner 2026-11-23).
          // Phones: under the sticky phone header (both z-30, this one came later so it scrolled over it; owner 2026-11-23).
          <div className="relative z-30 phone:hidden -mx-[var(--page-x)] -mt-[22px] flex h-12 print:hidden items-center justify-between gap-3 bg-surface px-[22px] shadow-[0_2px_10px_rgba(0,0,0,0.08)] max-sm:-mx-2 max-sm:-mt-2 max-sm:px-3.5 min-[821px]:sticky min-[821px]:top-0">
            <h1 className="m-0 min-w-0 truncate font-display text-[22px] font-bold uppercase leading-none tracking-[.02em]">{pageName}</h1>
            {/* A page's search goes here (TopSearch, owner 2026-11-19); empty on pages without one. */}
            {topSearch && <div id="topbar-center" className="absolute top-1/2 left-1/2 w-[min(420px,40%)] -translate-x-1/2 -translate-y-1/2 phone:hidden" />}
            {top && <div className="flex-none phone:hidden">{top}</div>}
          </div>
        )}
        {top && !topInSidebar && !topBar && (topFixed
          ? <><div aria-hidden className="h-10 phone:hidden" /><div className="fixed top-[22px] right-[22px] z-30 phone:hidden print:hidden">{top}</div></>
          : topOverlay
          ? <div className="absolute top-[22px] right-[22px] z-10 max-sm:top-3.5 max-sm:right-3.5 phone:hidden">{top}</div>
          : <div className="flex justify-end phone:hidden">{top}</div>)}
        {children}
      </main>
    </div>
  );
}
