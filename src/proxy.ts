import { getSessionCookie } from "better-auth/cookies";
import { eq } from "drizzle-orm";
import { NextResponse, type NextRequest } from "next/server";
import { ACTIVE_ROLE_COOKIE } from "@/lib/auth/active-role";
import { auth } from "@/lib/auth/auth";
import { staffPageRedirect } from "@/lib/domain/access";
import { isStaffEmail } from "@/lib/domain/auth-rules";
import { db, schema } from "@/lib/db/client";
import { pageRole } from "@/lib/domain/nav";
import type { Role } from "@/lib/domain/roles";

/**
 * A staff page the user may not open (owner 2026-12-11: Shipment pasting /app/administration/users saw its heading
 * before being sent away): sent to their own first page here, before the page starts, by the same rule as the page's
 * guard (staffPageRedirect → canAccess). One small database read per staff page; the page's own guard still checks too.
 */
async function staffRedirect(request: NextRequest, userId: string, path: string, prefetch: boolean): Promise<string | null> {
  if (!path.startsWith("/app/")) return null;
  const u = await db().query.user.findFirst({
    where: eq(schema.user.id, userId), columns: { kind: true, roles: true, department: true, status: true, superAdmin: true },
  });
  if (!u) return null;
  // The role the page acts as: what the cookie will hold after this request (see below), as getActiveRole reads it.
  const wanted = (prefetch ? request.cookies.get(ACTIVE_ROLE_COOKIE)?.value : pageRole(path.slice("/app/".length).split("/")[0])) as Role | undefined;
  return staffPageRedirect(u, wanted, path);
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
      // The site's main address (owner 2026-12-12): signed in, straight to their own area, not the login page.
      if (path === "/") return NextResponse.redirect(new URL(staff ? "/app" : "/portal/status", request.url));
      if (!staff && path.startsWith("/app")) return NextResponse.redirect(new URL("/portal/status", request.url));
      if (staff && path.startsWith("/portal")) return NextResponse.redirect(new URL("/app", request.url));
      if (staff) {
        const prefetch = request.headers.get("next-router-prefetch") === "1" || request.headers.get("purpose") === "prefetch";
        const to = await staffRedirect(request, session.user.id, path.replace(/\/+$/, ""), prefetch && request.headers.get("x-offline-save") !== "1");
        if (to) return NextResponse.redirect(new URL(to, request.url));
      }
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

export const config = { matcher: ["/", "/portal/:path*", "/app/:path*"] };
