import Image from "next/image";
import type { ReactNode } from "react";

/** Prototype `.login`: centred 380 px column with the J&S logo and brand line. */
export function AuthFrame({ brand = "Sportswear", children }: { brand?: string; children: ReactNode }) {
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

/** Prototype `.or` divider. */
export const OrDivider = () => (
  <div className="flex items-center gap-2.5 text-xs text-muted before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">or</div>
);

export const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9 3.5l6.7-6.7C35.6 2.4 30.2 0 24 0 14.6 0 6.6 5.4 2.6 13.2l7.8 6C12.3 13.4 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.7c4.3-4 6.9-9.9 6.9-17.1z" />
    <path fill="#FBBC05" d="M10.4 28.8c-.5-1.4-.8-3-.8-4.8s.3-3.3.8-4.8l-7.8-6C1 16.5 0 20.1 0 24s1 7.5 2.6 10.8l7.8-6z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.7c-2.1 1.4-4.8 2.3-8.5 2.3-6.3 0-11.7-4-13.6-9.6l-7.8 6C6.6 42.6 14.6 48 24 48z" />
  </svg>
);
