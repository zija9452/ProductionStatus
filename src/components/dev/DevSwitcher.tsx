"use client";

import { useEffect, useRef, useState } from "react";
import { devAccounts, devSwitch, type DevAccount } from "@/app/dev/switch-actions";

const GROUPS = ["Super Admin", "Admin", "Mockup team", "Filing team", "Production", "Customers"];

/** DEVELOPMENT ONLY: floating menu at the top to open any account in one click (`next dev`, or an unlocked test deploy). */
export function DevSwitcher() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<{ me: string | null; list: DevAccount[] } | null>(null);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => { devAccounts().then(setData).catch(() => {}); }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("mousedown", onDown); document.removeEventListener("keydown", onKey); };
  }, [open]);

  const me = data?.list.find((a) => a.id === data.me);
  const shown = (data?.list ?? []).filter((a) => `${a.name} ${a.label}`.toLowerCase().includes(q.trim().toLowerCase()));

  const go = async (a: DevAccount) => {
    setBusy(a.id); setError("");
    const res = await devSwitch(a.id);
    if (!res.ok) { setError(res.error); setBusy(null); return; }
    window.location.assign(res.to);
  };

  // Test deploy: nothing shows until this browser is unlocked (the server sends no accounts).
  if (!data?.list.length) return null;

  return (
    // Never on paper (owner 2026-11-16: the signed-in name printed on the job sheet).
    <div ref={box} className="fixed top-2 left-1/2 z-50 -translate-x-1/2 font-body print:hidden">
      <button type="button" onClick={() => { setOpen(!open); if (!open) devAccounts().then(setData).catch(() => {}); }}
        className="flex cursor-pointer items-center gap-2 rounded-full border border-dashed border-warn bg-warn-soft px-3 py-1 text-xs font-semibold text-ink shadow-sm">
        <span className="rounded bg-warn px-1 font-mono text-[10px] text-surface">DEV</span>
        {me ? me.name : "Not signed in"} ▾
      </button>
      {open && (
        <div className="absolute top-9 left-1/2 flex max-h-[70vh] w-[320px] -translate-x-1/2 flex-col overflow-hidden rounded-md border border-line bg-surface shadow-[0_12px_32px_rgba(0,0,0,.2)]">
          <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search accounts…"
            className="border-b border-line bg-surface px-3 py-2 text-sm outline-none" />
          {error && <p className="m-0 px-3 py-2 text-xs text-bad">{error}</p>}
          <div className="overflow-y-auto">
            {GROUPS.map((g) => {
              const items = shown.filter((a) => a.group === g);
              return items.length ? (
                <section key={g}>
                  <h3 className="m-0 bg-sunken px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[.08em] text-muted">{g}</h3>
                  {items.map((a) => (
                    <button key={a.id} type="button" disabled={!!busy} onClick={() => go(a)}
                      className={`flex w-full cursor-pointer flex-col items-start px-3 py-1.5 text-left hover:bg-accent-soft disabled:cursor-wait ${a.id === data?.me ? "bg-accent-soft" : ""}`}>
                      <span className="text-[13px] font-semibold">{a.name}{a.id === data?.me && " ✓"}{busy === a.id && " …"}</span>
                      <span className="text-[11px] text-muted">{a.label}</span>
                    </button>
                  ))}
                </section>
              ) : null;
            })}
          </div>
        </div>
      )}
    </div>
  );
}
