import Image from "next/image";
import type { ReactNode } from "react";
import { FiCheckCircle } from "react-icons/fi";

/** What the customer portal gives (the brand panel; owner 2026-11-25). */
const POINTS = [
  { title: "Approve mockups online", text: "See every design and ask for changes in one place." },
  // Tracking number today; live courier tracking (API) is planned (owner 2026-11-25).
  { title: "Follow each order", text: "Stage by stage while it is made, then its courier tracking number." },
  { title: "Your prices and history", text: "Your price list, terms and past orders, always at hand." },
];

/**
 * The customer pages' frame (owner 2026-11-25: login, sign-up, reset, verify): on a wide screen the J&S panel on the
 * left and the form on the right; on a phone the logo above the form.
 */
function SplitFrame({ children }: { children: ReactNode }) {
  // No year: the page is built ahead, and Next.js does not allow a value that changes (owner 2026-11-25).
  return (
    <main className="grid min-h-dvh bg-surface min-[900px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
      {/* No faint logo behind the text (owner 2026-11-25: on a short screen it ran into the points); a light J&S orange
          glow in the bottom corner instead. Nothing to collide with at any height. */}
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-sb bg-[radial-gradient(circle_at_100%_100%,rgba(243,154,14,.1),transparent_55%)] p-12 text-sbfg min-[900px]:flex">
        <div className="relative flex items-center gap-1.5">
          <Image style={{ width: 64, height: "auto" }} src="/jns_logo.svg" alt="J&S Sportswear" unoptimized width={64} height={64} priority />
          <span className="font-display text-[22px] font-extrabold uppercase tracking-[.04em]">J&amp;S <span className="text-brand">Sportswear</span></span>
        </div>
        <div className="relative flex max-w-[480px] flex-col gap-8">
          <h1 className="m-0 font-display text-[44px] leading-[1.05] font-extrabold uppercase tracking-[.01em]">
            Your team kit,<br /><span className="text-brand">from mockup to delivery.</span>
          </h1>
          <ul className="m-0 flex list-none flex-col gap-5 p-0">
            {POINTS.map((p) => (
              <li key={p.title} className="flex gap-3">
                <FiCheckCircle aria-hidden size={20} className="mt-0.5 flex-none text-brand" />
                <span><b className="block text-[15px]">{p.title}</b><span className="text-[14px] text-sbmuted">{p.text}</span></span>
              </li>
            ))}
          </ul>
        </div>
        <p className="relative m-0 text-xs text-sbmuted">© J&amp;S Sportswear</p>
      </aside>
      {/* From the same place at the top for every tab (owner 2026-11-25: nothing jumps up or down). */}
      <section className="flex flex-col items-center px-6 pt-[max(32px,7vh)] pb-8 max-sm:px-4">
        <div className="flex w-full max-w-[420px] flex-col gap-4">
          {/* Phones: the logo and name above the form (the panel is hidden). */}
          <div className="flex flex-col items-center gap-2 min-[900px]:hidden">
            <Image style={{ width: 96, height: "auto" }} src="/jns_logo.svg" alt="J&S Sportswear" unoptimized width={96} height={96} priority />
            <span className="font-display text-[24px] font-extrabold uppercase tracking-[.03em]">J&amp;S <em className="text-accent not-italic">Sportswear</em></span>
          </div>
          {children}
          <p className="m-0 text-center text-xs text-muted min-[900px]:hidden">© J&amp;S Sportswear</p>
        </div>
      </section>
    </main>
  );
}

/** Heading of a customer page's form: a title and a line under it. */
export const AuthHeading = ({ title, text }: { title: string; text?: string }) => (
  // Centred on phones under the logo (owner 2026-11-25), left beside the panel on a wide screen.
  <div className="flex flex-col gap-1 text-center min-[900px]:text-left">
    {/* Grows with the screen (owner 2026-11-25): one line on a 320px phone, 26px on a wide screen. */}
    <h2 className="m-0 font-display text-[clamp(20px,6.5vw,26px)] leading-tight font-extrabold">{title}</h2>
    {text && <p className="m-0 text-sm text-muted">{text}</p>}
  </div>
);

/**
 * Prototype `.login`: centred 380 px column with the J&S logo and brand line (staff). `split`: the customer pages'
 * frame with the J&S panel (owner 2026-11-25).
 */
export function AuthFrame({ brand = "Sportswear", split = false, children }: { brand?: string; split?: boolean; children: ReactNode }) {
  if (split) return <SplitFrame>{children}</SplitFrame>;
  return (
    <main className="min-h-screen bg-surface p-6 max-sm:p-4">
      <div className="mx-auto my-5 flex max-w-[380px] flex-col gap-3.5">
        <Image style={{ width: 160, height: "auto" }} src="/jns_logo.svg" alt="J&S Sportswear" unoptimized width={160} height={160} className="self-center" priority />
        <div className="text-center font-display text-[30px] font-extrabold uppercase tracking-[.03em]">
          J&amp;S <em className="text-accent not-italic">{brand}</em>
        </div>
        {children}
      </div>
    </main>
  );
}
