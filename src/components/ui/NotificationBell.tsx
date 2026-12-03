"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import type { NotifTone } from "@/lib/domain/notifications";
import { listenSignal } from "@/lib/realtime/client";
import { isIdle, whenActive } from "@/lib/idle";
import { readStamp } from "@/lib/offline/read";
import type { SignalId } from "@/lib/realtime/signal";
import type { Notif } from "@/lib/requests/notifications";

/**
 * The bell list is reloaded at this pace only in case a signal was missed (owner 2026-11-28: 5 minutes, was 1; updates
 * come by signal at once, and fewer calls keep Vercel usage low).
 */
const FALLBACK_MS = 5 * 60_000;

type List = { items: Notif[]; unread: number };

const svg = "size-[18px] fill-none stroke-current stroke-2";
const ICONS: Record<NotifTone | "bell" | "check", ReactNode> = {
  bell: <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0" />,
  check: <path d="M20 6 9 17l-5-5" />,
  new: <path d="M14 3v4a1 1 0 0 0 1 1h4M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2zM12 11v6M9 14h6" />,
  msg: <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />,
  review: <path d="M22 11.1V12a10 10 0 1 1-5.9-9.1M22 4 12 14l-3-3" />,
  change: <path d="M12 20h9M16.5 3.5a2.1 2.1 0 1 1 3 3L7 19l-4 1 1-4z" />,
};
const Icon = ({ name, className = svg }: { name: keyof typeof ICONS; className?: string }) => (
  <svg aria-hidden viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round" className={className}>{ICONS[name]}</svg>
);
const TONE: Record<NotifTone, string> = {
  new: "bg-accent-soft text-accent", msg: "bg-bad-soft text-bad", review: "bg-ok-soft text-ok", change: "bg-warn-soft text-warn",
};

const day = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Today" / "Yesterday" / "Earlier" for the list groups. */
function group(at: Date, now: Date) {
  const diff = Math.round((day(now) - day(at)) / 86_400_000);
  return diff <= 0 ? "Today" : diff === 1 ? "Yesterday" : "Earlier";
}

/** Short time at the row's right edge: now, 5m, 3h, then the date. */
function short(at: Date, now: Date) {
  const m = Math.floor((now.getTime() - at.getTime()) / 60_000);
  if (m < 1) return "now";
  if (m < 60) return `${m}m`;
  if (m < 24 * 60 && group(at, now) === "Today") return `${Math.floor(m / 60)}h`;
  return at.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/**
 * Notifications bell for Admin and customers (spec 009). Refetches when the server writes the Firestore signal
 * (instant) or every minute as a fallback; on a signal it also refreshes the page so counts, lists and the open
 * conversation move without a reload. `list` / `read` are the audience's server actions.
 */
/** Browser event: some notifications were marked read outside the bell (a request opened by hand). */
export const NOTIFS_SEEN = "notifs-seen";

export function NotificationBell({ list, read: markRead, signalId, showCustomer = false, footer, openRight = false, staff = false }: {
  list: () => Promise<List>; read: (id?: string) => Promise<void>;
  /**
   * Staff (owner 2026-12-03, "Vercel / Neon kam se kam"): the 5-minute check first asks the small "anything changed?"
   * call (the one offline saving uses) and reloads the list only when something did.
   */
  staff?: boolean;
  /** The bell sits in the left sidebar: its list opens to the right of it. */
  openRight?: boolean;
  /** One or more signals to listen to (an Incharge who designs listens to both). */
  signalId: SignalId | SignalId[];
  /** Admin sees which customer each row is about; customers don't need their own name. */
  showCustomer?: boolean;
  footer?: { href: string; label: string };
}) {
  const router = useRouter();
  // A string key so a new array with the same ids does not re-subscribe.
  const signalKey = (Array.isArray(signalId) ? signalId : [signalId]).join(",");
  const [data, setData] = useState<List | null>(null);
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState<{ left?: number; right?: number; top: number } | null>(null);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [fresh, setFresh] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  // The server action prop may be a new function after each refresh; keep one stable loader so the listener and
  // timer are set up once.
  const listRef = useRef(list);
  useEffect(() => { listRef.current = list; }, [list]);
  const load = useCallback(() => {
    listRef.current().then((next) => {
      setData((prev) => {
        if (prev && next.unread > prev.unread) setFresh(true);
        return next;
      });
    }).catch(() => {});
  }, []);

  useEffect(() => {
    load();
    // At most one page refresh every 2 s, whatever the listeners report (guards against any refresh loop). A signal
    // inside the 2 s is not dropped (owner 2026-11-28): one more refresh runs when the 2 s are over, so a change saved
    // just after the first refresh read the page still shows.
    let lastRefresh = 0;
    let trailing: ReturnType<typeof setTimeout> | null = null;
    const refresh = () => { lastRefresh = Date.now(); router.refresh(); };
    const change = () => {
      load();
      const wait = 2000 - (Date.now() - lastRefresh);
      if (wait <= 0) return refresh();
      trailing ??= setTimeout(() => { trailing = null; refresh(); }, wait);
    };
    // Owner 2026-12-02 (Neon free plan counts the hours the database is awake): a device nobody used for 15 minutes
    // does not reload; a change that came meanwhile is loaded the moment someone uses it again.
    const onChange = () => whenActive(change);
    const stops = signalKey.split(",").filter(Boolean).map((id) => listenSignal(id as SignalId, onChange));
    let lastStamp: string | null = null;
    // The list was just loaded: remember the count it goes with, so the first check does not load it again.
    if (staff) void readStamp().then((s) => { lastStamp ??= s; });
    const check = async () => {
      if (isIdle()) return;
      if (staff) {
        const stamp = await readStamp();
        if (stamp && stamp === lastStamp) return;
        lastStamp = stamp;
      }
      load();
    };
    const timer = setInterval(() => void check(), FALLBACK_MS);
    // A request opened by hand marked its notifications read: reload the count (no page refresh).
    window.addEventListener(NOTIFS_SEEN, load);
    return () => { stops.forEach((stop) => stop()); clearInterval(timer); if (trailing) clearTimeout(trailing); window.removeEventListener(NOTIFS_SEEN, load); };
  }, [load, router, signalKey, staff]);

  useEffect(() => {
    if (!fresh) return;
    const t = setTimeout(() => setFresh(false), 2400);
    return () => clearTimeout(t);
  }, [fresh]);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const read = (id?: string) => {
    setData((d) => d && ({
      items: d.items.map((n) => (!id || n.id === id ? { ...n, read: true } : n)),
      unread: id ? Math.max(0, d.unread - (d.items.find((n) => n.id === id && !n.read) ? 1 : 0)) : 0,
    }));
    void markRead(id).then(load);
  };

  const unread = data?.unread ?? 0;
  const now = new Date();
  const shown = (data?.items ?? []).filter((n) => tab === "all" || !n.read);
  const groups = shown.reduce<{ label: string; items: Notif[] }[]>((acc, n) => {
    const label = group(new Date(n.at), now);
    const last = acc.at(-1);
    if (last?.label === label) last.items.push(n); else acc.push({ label, items: [n] });
    return acc;
  }, []);

  return (
    // The bell and its list keep their rounding (owner 2026-11-06); the rest of the app is square. Smaller on phones
    // (owner 2026-11-25): 32px, the bell 16px.
    <div ref={box} className="keep-round relative">
      <button ref={trigger} type="button" title="Notifications" aria-label={`Notifications${unread ? `, ${unread} unread` : ""}`}
        aria-expanded={open} aria-haspopup="dialog" onClick={() => {
          // In the sidebar (which scrolls and clips), the list is placed on the screen beside the bell.
          // Right under the bell, down to the bottom of the screen (owner 2026-11-07).
          if (!open) { const b = trigger.current!.getBoundingClientRect(); setAt(openRight ? { left: b.right + 10, top: 8 } : window.innerWidth > 520 ? { right: 0, top: b.bottom + 4 } : null); }
          setOpen(!open); if (!open) load();
        }}
        className={`relative grid size-10 cursor-pointer place-items-center rounded-full border phone:size-8 bg-surface text-ink transition-colors hover:border-brand hover:bg-sunken ${open ? "border-brand bg-sunken" : "border-line"}`}>
        <Icon name="bell" className={`size-5 phone:size-4 fill-none stroke-current stroke-2 ${fresh ? "animate-[bell-ring_.8s_ease-in-out_2]" : ""}`} />
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 grid h-5 min-w-5 place-items-center rounded-full border-2 border-surface bg-bad px-1 font-mono text-[10px] font-bold leading-none text-surface">
            {unread > 99 ? "99+" : unread}
          </span>
        )}
        {fresh && <span aria-hidden className="absolute -top-1 -right-1 size-5 animate-ping rounded-full bg-bad/60" />}
      </button>

      {open && (
        <div role="dialog" aria-label="Notifications" style={at ? { left: at.left, right: at.right, top: at.top, height: `calc(100dvh - ${at.top + 8}px)` } : undefined}
          className={`${openRight ? "fixed max-[820px]:absolute max-[820px]:!top-12 max-[820px]:!right-0 max-[820px]:!left-auto" : "fixed"} z-40 flex ${openRight ? "h-[calc(100dvh-16px)] max-[820px]:h-[calc(100dvh-64px)]" : "h-[calc(100dvh-16px)]"} w-[400px] flex-col overflow-hidden rounded-md border border-line bg-surface shadow-[0_18px_48px_rgba(0,0,0,.18),0_2px_6px_rgba(0,0,0,.06)] max-[520px]:fixed max-[520px]:inset-x-3 max-[520px]:!top-16 max-[520px]:w-auto max-[520px]:h-[calc(100dvh-76px)]`}>
          <header className="flex flex-col gap-2.5 border-b border-line px-3 pt-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <h2 className="m-0 text-[15px] font-bold">Notifications</h2>
                {unread > 0 && <span className="rounded-full bg-bad-soft px-2 py-0.5 text-[11px] font-semibold text-bad">{unread} new</span>}
              </div>
              {unread > 0 && (
                <button type="button" onClick={() => read()}
                  className="inline-flex cursor-pointer items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold text-accent hover:bg-accent-soft">
                  <Icon name="check" className="size-3.5 fill-none stroke-current stroke-[2.5]" /> Mark all as read
                </button>
              )}
            </div>
            <div role="tablist" className="flex gap-4 text-[13px]">
              {(["all", "unread"] as const).map((t) => (
                <button key={t} role="tab" type="button" aria-selected={tab === t} onClick={() => setTab(t)}
                  className={`-mb-px cursor-pointer border-b-2 pb-2 font-semibold ${tab === t ? "border-brand text-ink" : "border-transparent text-muted hover:text-ink"}`}>
                  {t === "all" ? "All" : "Unread"}
                  {t === "unread" && unread > 0 && <span className="ml-1.5 rounded-full bg-sunken px-1.5 font-mono text-[11px]">{unread}</span>}
                </button>
              ))}
            </div>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto">
            {data === null ? (
              <div className="flex flex-col gap-3 p-3" aria-label="Loading">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex animate-pulse gap-3">
                    <span className="size-9 flex-none rounded-full bg-sunken" />
                    <span className="flex flex-1 flex-col gap-2 pt-1"><span className="h-3 w-3/5 rounded bg-sunken" /><span className="h-3 w-4/5 rounded bg-sunken" /></span>
                  </div>
                ))}
              </div>
            ) : groups.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                <span className="grid size-12 place-items-center rounded-full bg-sunken text-muted"><Icon name={tab === "all" ? "bell" : "check"} className="size-6 fill-none stroke-current stroke-2" /></span>
                <b className="text-sm">{tab === "all" ? "No notifications yet" : "You're all caught up"}</b>
                <span className="text-xs text-muted">{tab === "all" ? "New requests and messages will show up here." : "No unread notifications."}</span>
              </div>
            ) : groups.map((g) => (
              <section key={g.label}>
                <h3 className="sticky top-0 z-[1] m-0 bg-surface/95 px-3 pt-3 pb-1.5 font-mono text-[10.5px] font-semibold uppercase tracking-[.08em] text-muted backdrop-blur">{g.label}</h3>
                <ul className="m-0 list-none p-0">
                  {g.items.map((n) => (
                    <li key={n.id} className="group relative">
                      <Link href={n.href} onClick={() => { if (!n.read) read(n.id); setOpen(false); }}
                        className={`flex gap-2.5 px-3 py-2.5 transition-colors hover:bg-sunken ${n.read ? "" : "bg-accent-soft"}`}>
                        <span aria-hidden className={`grid size-9 flex-none place-items-center rounded-full ${TONE[n.tone]}`}><Icon name={n.tone} /></span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                          <span className="flex items-baseline gap-2">
                            <span className={`min-w-0 flex-1 text-[13.5px] leading-snug ${n.read ? "font-medium text-ink/80" : "font-bold text-ink"}`}>{n.text}</span>
                            <time dateTime={new Date(n.at).toISOString()} title={new Date(n.at).toLocaleString()} className="flex-none text-[11px] text-muted">{short(new Date(n.at), now)}</time>
                          </span>
                          <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted">
                            <span className="flex-none rounded bg-sunken px-1.5 py-px font-mono text-[11px] font-semibold text-ink">{n.code}</span>
                            <span className="truncate">{showCustomer ? `${n.customerName} · ${n.title}` : n.title}</span>
                          </span>
                          {n.note && <span className="line-clamp-2 border-l-2 border-line pl-2 text-[12.5px] leading-snug text-ink/75">{n.note}</span>}
                        </span>
                        {!n.read && <span aria-label="Unread" className="mt-1.5 size-2.5 flex-none rounded-full bg-brand" />}
                      </Link>
                      {!n.read && (
                        <button type="button" title="Mark as read" aria-label={`Mark ${n.code} as read`} onClick={() => read(n.id)}
                          className="absolute right-2.5 bottom-2 hidden cursor-pointer rounded-md border border-line bg-surface p-1 text-muted shadow-sm group-hover:block hover:text-ok focus-visible:block">
                          <Icon name="check" className="size-3.5 fill-none stroke-current stroke-[2.5]" />
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          {footer && (
            <Link href={footer.href} onClick={() => setOpen(false)}
              className="border-t border-line px-3 py-2.5 text-center text-[13px] font-semibold text-accent hover:bg-sunken">
              {footer.label} →
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
