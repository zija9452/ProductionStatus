import { getSessionCookie } from "better-auth/cookies";
import { NextResponse, type NextRequest } from "next/server";
import { ACTIVE_ROLE_COOKIE } from "@/lib/auth/active-role";
import { pageRole } from "@/lib/domain/nav";

/**
 * Optimistic redirect for visitors without a session cookie. Real checks live in lib/auth/guards.ts.
 * Staff pages also record which hat an Incharge + Designer wears on this page (their design pages → designer,
 * others → incharge), so the page and its Server Actions act as that role. Users without both roles ignore it
 * (getActiveRole only accepts a role the user holds). Set on real page visits only, never on prefetches or actions.
 */
export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL(path.startsWith("/app") ? "/staff/login" : "/login", request.url));
  }
  const page = path.startsWith("/app/") ? path.slice("/app/".length).split("/")[0] : "";
  const prefetch = request.headers.get("next-router-prefetch") === "1" || request.headers.get("purpose") === "prefetch";
  // Only page visits (GET), and only when the role changes: a cookie set during a Server Action (POST) makes Next.js
  // re-render the page, and the panel then calls the action again, an endless loop.
  if (!page || request.method !== "GET") return NextResponse.next();
  const role = pageRole(page);
  // Offline saving by the service worker (spec 019): render this page in its own hat, but never switch the cookie.
  if (request.headers.get("x-offline-save") === "1") {
    request.cookies.set(ACTIVE_ROLE_COOKIE, role);
    return NextResponse.next({ request: { headers: request.headers } });
  }
  if (prefetch) return NextResponse.next();
  if (request.cookies.get(ACTIVE_ROLE_COOKIE)?.value === role) return NextResponse.next();

  request.cookies.set(ACTIVE_ROLE_COOKIE, role);
  const res = NextResponse.next({ request: { headers: request.headers } });
  res.cookies.set(ACTIVE_ROLE_COOKIE, role, {
    httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 365,
  });
  return res;
}

export const config = { matcher: ["/portal/:path*", "/app/:path*"] };
