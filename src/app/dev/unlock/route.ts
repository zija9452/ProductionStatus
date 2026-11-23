import { DEV_KEY_COOKIE, isDev, testSwitchKey } from "@/lib/auth/dev-auth";

/**
 * Test deploy (owner 2026-11-23): /dev/unlock?key=<TEST_SWITCH_KEY> turns on the dev account menu in this browser;
 * /dev/unlock?off=1 turns it off. Without TEST_SWITCH_KEY (real production) it does nothing.
 */
export async function GET(req: Request) {
  const sp = new URL(req.url).searchParams;
  const key = testSwitchKey();
  const home = new URL("/staff/login", req.url);
  if (isDev() || !key) return Response.redirect(home, 303);
  const res = new Response(null, { status: 303, headers: { Location: home.toString() } });
  if (sp.get("off") === "1") {
    res.headers.append("Set-Cookie", `${DEV_KEY_COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`);
  } else if (sp.get("key") === key) {
    res.headers.append("Set-Cookie", `${DEV_KEY_COOKIE}=${encodeURIComponent(key)}; Path=/; Max-Age=${60 * 60 * 24 * 90}; HttpOnly; Secure; SameSite=Lax`);
  }
  return res;
}
