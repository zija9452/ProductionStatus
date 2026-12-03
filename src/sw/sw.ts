/// <reference lib="webworker" />
/**
 * Staff offline service worker (spec 019). Built by `serwist build` (serwist.config.mjs) into public/sw.js and
 * registered with scope /app/ only, so the customer portal is never touched.
 *
 * - Precache: every /_next/static file of this build + the offline fallback page, so a saved page can start with no
 *   network (research R3).
 * - Staff pages (/app/…): network first, the last good copy when the network is down or slow (R1, R8).
 *   Administration and Reports are never saved (R9).
 * - Everything else (API, Server Actions, pictures, files): straight to the network, never saved (R9, R11a).
 */
import type { PrecacheEntry, SerwistGlobalConfig } from "serwist";
import { NetworkFirst, NetworkOnly, Serwist } from "serwist";

declare global {
  interface WorkerGlobalScope extends SerwistGlobalConfig {
    __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  }
}
declare const self: ServiceWorkerGlobalScope;

/** Staff pages that stay online only (prices, users, reports). */
const ONLINE_ONLY = /^\/app\/(administration|reports)(\/|$)/;
const PAGES_CACHE = "pages";

/**
 * A page worth saving: 200, HTML, not a redirect, and not an error screen. When the server is up but its database is
 * not (the owner's Wi-Fi-off test, 2026-12-02), the server answers 200 with an error inside; saving that would replace
 * the good copy. React marks a failed part with `data-dgst` (none on healthy pages, checked on 8 pages).
 */
async function goodPage(res: Response): Promise<boolean> {
  if (res.status !== 200 || res.redirected || !(res.headers.get("content-type") ?? "").includes("text/html")) return false;
  const html = await res.clone().text();
  return !/data-dgst=|id="__next_error__"|Could not load this page/.test(html);
}

const isStaffPage = (url: URL, request: Request) =>
  url.origin === self.location.origin && request.mode === "navigate" && url.pathname.startsWith("/app") && !ONLINE_ONLY.test(url.pathname);

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // A new build takes over at once so pages never pair with JS files that are gone (T051 refines this).
  skipWaiting: true,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching: [
    {
      // Administration and Reports stay online only; with no internet they get the calm offline page (not the
      // browser's error page), because a runtime route is what the fallback below applies to.
      matcher: ({ url, request }) => url.origin === self.location.origin && request.mode === "navigate" && ONLINE_ONLY.test(url.pathname),
      handler: new NetworkOnly(),
    },
    {
      matcher: ({ url, request }) => isStaffPage(url, request),
      handler: new NetworkFirst({
        cacheName: PAGES_CACHE,
        networkTimeoutSeconds: 3,
        plugins: [{
          // Save only a real page (not a redirect to sign-in, not an error screen).
          cacheWillUpdate: async ({ response }) => ((await goodPage(response)) ? response : null),
        }],
      }),
    },
  ],
  fallbacks: {
    entries: [{ url: "/~offline", matcher: ({ request }) => request.destination === "document" }],
  },
});

/**
 * "Save these pages" from the staff app (spec 019 T025/T027): each page is fetched in the background and kept, so every
 * menu page opens with no internet, not only the ones visited. Marked as a prefetch, so the proxy does not switch an
 * Incharge + Designer's active role while doing it; `x-offline-save` makes the proxy render each page in that page's hat
 * ("My tasks" as Designer even while the Inbox is open, owner 2026-12-03), still without changing the cookie.
 */
async function warm(urls: string[]) {
  const cache = await caches.open(PAGES_CACHE);
  for (const u of urls.slice(0, 60)) {
    const url = new URL(u, self.location.origin);
    if (url.origin !== self.location.origin || !url.pathname.startsWith("/app/") || ONLINE_ONLY.test(url.pathname)) continue;
    try {
      const res = await fetch(url, { credentials: "include", headers: { accept: "text/html", purpose: "prefetch", "x-offline-save": "1" } });
      if (await goodPage(res)) await cache.put(url, res);
    } catch {
      return; // no internet: try again next time
    }
  }
}

/**
 * A new app version (T051): saved pages point to the old version's JS files, which the new precache no longer has, so
 * they could not start with no internet. They are dropped here; the open staff app saves them again at once
 * (controllerchange in OfflineSession).
 */
self.addEventListener("activate", (event: ExtendableEvent) => {
  event.waitUntil(caches.delete(PAGES_CACHE));
});

self.addEventListener("message", (event: ExtendableMessageEvent) => {
  const d = event.data as { type?: string; urls?: unknown } | null;
  if (d?.type === "warm" && Array.isArray(d.urls)) {
    // Tells the page when it is done, so the Sync button can show "Syncing…" meanwhile.
    const reply = event.ports[0];
    event.waitUntil(warm(d.urls.filter((x): x is string => typeof x === "string")).finally(() => reply?.postMessage({ done: true })));
  }
});

serwist.addEventListeners();
