import { getSessionCookie } from "better-auth/cookies";
import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { ACTIVE_ROLE_COOKIE } from "@/lib/auth/active-role";
import { auth } from "@/lib/auth/auth";
import { isStaffEmail } from "@/lib/domain/auth-rules";
import { db, schema } from "@/lib/db/client";
import { pageRole, PRODUCT_SECTIONS } from "@/lib/domain/nav";

/**
 * Billing and Administration (but Product ▾) are for the Super Admin (owner 2026-12-11). An Admin who opens one is sent
 * to Overview here, before the page starts: checked in the page itself, its loading screen showed first ("loads, then
 * blocks"). Only these pages ask the database; the page's own guard still checks too.
 */
function superAdminOnly(path: string) {
  if (path === "/app/billing" || path.startsWith("/app/billing/")) return true;
  if (path !== "/app/administration" && !path.startsWith("/app/administration/")) return false;
  const section = path.split("/")[3] ?? "";
  return !PRODUCT_SECTIONS.includes(section);
}

async function plainAdmin(userId: string) {
  const u = await db().query.user.findFirst({ where: eq(schema.user.id, userId), columns: { roles: true, superAdmin: true } });
  return !!u && u.roles.includes("admin") && !u.superAdmin;
}

/**
 * Optimistic redirect for visitors without a session cookie. Real checks live in lib/auth/guards.ts.
 * Staff pages also record which hat an Incharge + Designer wears on this page (their design pages → designer,
 * others → incharge), so the page and its Server Actions act as that role. Users without both roles ignore it
 * (getActiveRole only accepts a role the user holds). Set on real page visits only, never on prefetches or actions.
 */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  if (!getSessionCookie(request)) {
    return NextResponse.redirect(new URL(path.startsWith("/app") ? "/staff/login" : "/login", request.url));
  }
  // Customers stay in the portal, staff in /app (owner 2026-12-11), sent before the page starts. The session comes from
  // its signed cookie (cookieCache, 5 min) almost always, so this asks the database rarely; staff log in with a staff email.
  if (request.method === "GET") {
    const session = await auth().api.getSession({ headers: request.headers }).catch(() => null);
    if (session) {
      const staff = isStaffEmail(session.user.email);
      if (!staff && path.startsWith("/app")) return NextResponse.redirect(new URL("/portal/status", request.url));
      if (staff && path.startsWith("/portal")) return NextResponse.redirect(new URL("/app", request.url));
      if (superAdminOnly(path) && await plainAdmin(session.user.id)) return NextResponse.redirect(new URL("/app/overview", request.url));
    }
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
