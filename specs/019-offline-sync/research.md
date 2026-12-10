# Research: Offline sync for staff accounts (019)

Date: 2026-12-02. Inputs: spec.md, constitution 1.0.0, OFFLINE_SYNC_PLAN.md §2b, code read of
`src/app/(staff)/app/[[...page]]/page.tsx`, `src/lib/requests/workflow.ts`, `src/lib/requests/shortfalls.ts`,
`src/lib/domain/production.ts`, `src/lib/domain/nav.ts`, Next.js 16.4 bundled docs (`node_modules/next/dist/docs`).

## R1. How screens show data offline ("Approach B" in practice)

- **Decision**: Keep the server-rendered screens. A service worker keeps, per account, the latest copy of every
  staff page the account uses (the HTML document, which already carries the page's data) and serves it when the
  network is down. Offline actions are drawn on top of that copy from the device's pending list (optimistic
  overlay). Order details (fetched by a Server Action today) are kept in a device table. The background refresh
  re-downloads an account's pages while online, so the copy is always the latest one.
- **Rationale**: The owner's goal is "same screens, no difference, no error". All staff screens are rendered on the
  server from one catch-all page (`[[...page]]/page.tsx`, ~20 page variants, many list components). Rewriting every
  screen to render from a client data store would touch nearly every component (Constitution I: prototype fidelity
  risk; IX: simplicity). Caching what the server rendered gives byte-for-byte the same screen offline. It is the
  standard PWA "network-first for navigations, cached fallback" pattern.
- **Alternatives considered**:
  - *Full local-first rewrite (every screen renders from IndexedDB)*: the most "pure" B, but a rewrite of all staff
    screens, months of work, high regression risk. Rejected for phase 1; the data layer below keeps the door open
    per screen later.
  - *Separate offline page (Approach A)*: rejected by the owner (looks different).
  - *Next.js `experimental.useOffline` alone*: it only holds failed navigations and Server Actions in memory and
    retries them; the screen shows a loading state (no data), and the queue is lost on reload. Not enough. Not
    enabled (experimental; it would also make our Complete wait instead of going to the pending list).

## R2. Offline navigation between pages

- **Decision**: When a soft navigation's RSC fetch fails, Next.js falls back to a full browser navigation
  ("Failed to fetch RSC payload. Falling back to browser navigation."). The service worker answers that document
  request from the account's page cache. A small client guard also turns menu clicks into full navigations while
  offline, so this does not depend on the fallback alone.
- **Rationale**: Documented framework behaviour plus a guard we control; no router internals touched.
- **Alternatives**: caching RSC payloads keyed by `_rsc` + router-state headers. Rejected: the keys vary with the
  router tree, so hits are unreliable.

## R3. Service worker tooling

- **Decision**: **Serwist** in *configurator mode* (`@serwist/next` + `@serwist/cli` + `serwist`, Serwist ≥ 9.4),
  as the constitution already names. `build` becomes `next build && serwist build`. SW source `src/app/sw.ts`, output
  `public/sw.js` (git-ignored), registered with `SerwistProvider` in the staff layout only. Per Serwist docs,
  configurator mode does not depend on webpack internals and works with Turbopack.
- **Rationale**: Offline hydration needs every JS/CSS chunk of a page on the device. A build-time precache manifest
  is the reliable way to get that list; a hand-written SW can only cache chunks it happened to see. Serwist (the
  Workbox successor) also gives versioned caches, cleanup of old caches, navigation preload and route strategies
  without hand-rolled code.
- **Spike first (task T001)**: confirm on Next 16.4.6 + Turbopack + Vercel that the manifest lists
  `/_next/static/**` (the docs only promise prerendered routes). If it does not, add a glob for `.next/static/**`
  (mapped to `/_next/static/`) in `serwist.config`; fallback plan: `@serwist/turbopack` route-served SW.
- **Spike result (T001, 2026-12-02, desktop Chrome)**: serwist 9.6.0 + @serwist/next 9.6.0 configurator mode works
  with Next 16.4.6 + Turbopack: `next build && serwist build serwist.config.mjs`; the manifest globs
  `.next/static/**` (confirmed in `@serwist/next/dist/index.config.mjs`), 64 URLs / 3.72 MB. SW registered with scope
  `/app/` (customer portal untouched). Offline: a saved stage queue reloads, every JS file comes from the precache,
  React hydrates; a second saved page opens; an unsaved page shows `/~offline`. Playwright 5/5 green. Note: a page
  load fires two `framenavigated` events (router address update), not a reload loop. **Still to do: the same on the
  SM-T510 inside MDM Secure Browser (K1).**
- **Alternatives**: hand-written `public/sw.js` (old plan, "no new packages"). Rejected under "best practice":
  no chunk manifest, hand-rolled versioning. `next-pwa` (unmaintained) rejected.

## R4. Device database

- **Decision**: **Dexie** (constitution) for the pending list, order details, sync state; replaces the old plan's
  `idb-keyval` for this feature.
- **Rationale**: Need several tables with indexes (`by account`, `by state`), atomic multi-table writes (add action
  + mark order pending in one transaction), versioned schema upgrades for later phases, and live queries so the Sync
  badge and lists update by themselves. idb-keyval is a key-value store with none of these.
- **Alternatives**: raw IndexedDB (verbose, error-prone); idb-keyval (above).

## R5. Exactly-once delivery

- **Decision**: Client-generated UUID per action (`crypto.randomUUID()`), stored in a server table `offline_op` that
  is inserted **in the same transaction** as the state change. A repeat id returns the stored result. Server-side,
  `completeStage` gets `opId` and `expectAt`.
- **Rationale**: The standard idempotency-key pattern; the transaction makes "applied but not recorded" impossible.
- **Alternatives**: dedupe by (order, stage) only. Rejected: it cannot tell "my retry" from "a colleague's Complete",
  which FR-024 needs to word the result.

## R6. Sync transport

- **Decision**: A route handler `POST /api/sync` (fixed URL) taking up to 50 actions in order and answering
  one result per action, plus `GET /api/sync/state` for "last applied" checks. Server Actions are not used for sync.
- **Rationale**: Server Action ids change on every deploy, so an action queued before a deploy could not be sent
  after it (FR-019). A versioned JSON contract (`v: 1`) stays stable.

## R7. When to send (triggers and retry)

- **Decision**: Sync runner in the page (not Background Sync API) fires on: `online` event, app open,
  `visibilitychange` → visible, successful realtime signal, Sync tap, and a timer while items wait. Retry delay grows
  5 s → 10 s → 20 s → … capped at 60 s, with ±20 % jitter. One runner at a time per device via the Web Locks API
  (`navigator.locks.request("sync")`), which also covers two open tabs. Network/5xx/timeout = keep waiting;
  4xx refusal = "needs attention"; 401 = stop, keep the list, ask to sign in.
- **Rationale**: The kiosk app is open all day, so in-page triggers cover it. Background Sync API is Chromium-only
  and fires without our UI state; it can be added later. Web Locks avoids double senders across tabs.
- **Connectivity**: `navigator.onLine` is not trusted alone (true on Wi-Fi with no internet). A failed request
  marks the device offline; a light `HEAD /api/sync/state` probe with the same backoff marks it online again.

## R8. Keeping the device copy fresh

- **Decision**: While online, after each page view the SW stores that page's fresh HTML (network-first). A
  background *warm* job re-fetches the account's page list (from `navFor(role, department)`) on app open, after
  each successful sync, and on Sync tap. (Planned: also on realtime signals. **Not built**: see R8a/R8d.) For stage
  accounts it also stores the details of every order in the work page. Admin warms its menu pages (first page of
  each list, i.e. the first 50 rows the screen already shows) and details of orders it opened.
- **Rationale**: Re-using the screens' own server rendering means no second data API to keep in step. "Only
  changes" (spec FR-006, "where possible") was planned at page level (warm only pages whose signal fired, else every
  5 minutes). **As built**: every page, every 15 minutes; only details are skipped when unchanged (R8a); row-level deltas are not worth a second
  data API at this size (a page is tens of KB).
- **Note**: The work page loads its first page of rows (100 by the list code today); stage queues are well under
  that. If a work page grows past one page, warm also stores its next pages (task in phase 1, measured).

## R9. Privacy of the device copy

- **Decision**: Cache only staff work pages. Never cache `/app/administration/**`, `/app/reports/**`, auth pages,
  API responses other than `/api/sync/*`, or any response with `Cache-Control: no-store`/`private, no-cache`
  set for sensitive data. Strip `Set-Cookie` before storing. Cache names carry a hash of the user id:
  `pages-<hash>`, `details-<hash>`. On sign-out or a different user, delete all of that device's caches and
  Dexie tables before showing anything.
- **Rationale**: Work screens show no passwords, tokens, prices or phone numbers (checked: `WorkList`,
  `ShortfallList` render none). Administration and Reports do, so they stay online-only (spec FR-009).

## R10. Storage budget

- **Decision**: Measure on the SM-T510 in phase 1 (task). Text-only rows were estimated at 1–3 MB for Admin, but a
  page cache stores HTML with the inline data (larger: roughly 50–300 KB per page). Expected Admin total ~5–8 MB.
  If over SC-006's 5 MB, **amend SC-006 to 15 MB** (owner to confirm) rather than drop pages. Ask
  `navigator.storage.persist()` once.
- **Rationale**: Still tiny against tablet storage. Honesty over a number chosen before the design.

## R11. Conflict rules on the server

- **Decision** (from spec FR-024…028), in `completeStage` via a pure function `syncOutcome(...)` in `lib/domain`:
  1. `offline_op` has the id → return stored result.
  2. Order still at `expectAt` → normal Complete (all checks, forms), record op.
  3. Order left `expectAt` by a normal forward move from that stage (history row from that stage label) → **ok,
     "Already completed by <name>"**, offline form data saved in a history note, no move.
  4. Order at Packing with open shortfalls (planComplete error) → refused, "Admin added a shortfall · wait for the
     missing pieces".
  5. Order taken back by Admin (history `tp_change_accepted` or customer earlier-Rev approval after `doneAt`) →
     refused "Taken back by Admin" + history note with offline time + notify Admin ("both kept").
  6. Anything else not at `expectAt` → refused with a plain reason + history note.
  7. Form value no longer in Admin lists (machine etc.) → accept the old value (skip "in list" check when `opId`
     is set and the value was valid in the list the device had).
- **Rationale**: Constitution IV: rules in pure, tested domain code; server is the final word.

## R8a. Database load (owner 2026-12-02: "har 2 mint… db me req zyada jayen gi")

- **Decision**: menu pages are saved again every **15 minutes** (plus on open and after every sync), not every 2;
  order details and shortfall cards are saved **only when new or changed** (the list row's stage / Rev / last action,
  stored as `ver`), one at a time; a copy older than a day is refreshed anyway. "Syncing…" shows while this runs.
- **Measured** (production build, Cutting queue full of test orders): first open ~85 s of saving, a second open with
  nothing changed ~7 s (pages only). Saving 4 at a time did not help (Next.js runs one Server Action at a time per page).

## R8b. Every page's first 50 (owner 2026-12-02)

- Every menu page's first 50 rows, the work page's rows (up to 400), shortfall lists (incl. the Inbox's) and open
  confirmations are kept with full details (`warmAllLists`, non-redirecting `offlineListPage`). Measured for Admin on
  test data: first open 180 items in ~4 min (one-time, one at a time); second open 19 s, nothing re-downloaded (only the
  lists are read to compare versions, plus the page copies).
- AppSheet comparison (owner asked): AppSheet keeps offline data in HTML5 local storage / device files; its docs do not
  document encryption, and a community answer says "Encrypt device data" is off by default. Ours: no encryption, no
  secrets on the device, wiped on sign-out/user change.

## R8c. Neon free plan (owner 2026-12-02)

- Neon Free (checked 2026-12-02): 100 CU-hours per project per month, 1 GB storage, compute sleeps after 5 idle minutes.
  The limit is awake time, not request count. Measured DB: 14 MB for 172 orders (~8–10 KB/order incl. history) →
  10,000 orders ≈ 100 MB.
- Decision: background saving runs only if the device was used in the last 15 minutes (pointer/key/touch), so idle
  kiosk tablets at night never wake the database. The sender only calls the server when actions wait; the connectivity
  probe only runs while offline.
- Existing (not this feature): NotificationBell polls every 5 minutes on accounts with a bell. **Done 2026-12-02**: it
  uses the same idle rule (`isIdle()` in `src/lib/idle.ts`), so an unused device stops polling.

## R8d. What one warm run costs, as built (code check 2026-12-03)

- One run (`OfflineSession.tsx` → `saveAllPages` + `warmAllLists`), for an account with N menu pages, even when
  **nothing changed**: N full page renders by the SW (`src/sw/sw.ts` `warm`) + N list calls (`offlineListPage`;
  work page more, 50 per call up to 400) + N + 13 shortfall-list calls (`SF_KEYS` = 5 + 8 stages, also on pages that
  have no shortfalls) + 1 confirmations call (+ Admin: `/api/sync/orders?since`). About **3N + 14 server calls**, each a
  Vercel function call that wakes Neon. Then one call per changed item, one at a time.
- Every saved detail is downloaded again after 24 h even if unchanged (`MAX_AGE_MS`, `details.ts:18`).
- Not a cost: the 10 s sender tick (`runner.ts`) calls the server only when actions wait; the probe only while offline.
- The DevTools counts (owner 2026-12-03: "680 requests, 25 MB resources, 1.7 MB transferred") are mostly JS/CSS files
  from cache; server calls are the Fetch/XHR ones.
- **Step 1 done 2026-12-03 (T071)**: background reads moved to `GET /api/sync/read`; edge cases (b), (c), (e) fixed.
- **Done 2026-12-03 (T066–T069)**, with these changes from the proposal: the change check is Postgres's own row-change count (`pg_stat_user_tables`), not times per table (no table can be forgotten, a late commit is not missed; it restarts when the database wakes = one extra save); re-download age 7 days, not removed (a change the version cannot see). Was proposed: (1) one cheap "changed since?" call (latest change time of the
  account's orders / shortfalls / confirmations / notifications); nothing changed → skip the whole run, and the bell
  reads the same answer; (2) details in packets of up to 50 per call; (3) drop the 24 h re-download (`ver` already
  catches changes); (4) re-save page copies only on a new app version or a real change; shortfall lists only for pages
  that show them.
- **Security for the new routes (2026-12-03)**: same checks as today (`getUser`, `canAccess`, `listFilter` / `sfFilter`,
  `canView`); JSON 401/403, never a redirect; `page` only picks between roles the user holds (`roleOnPage`); GET only and
  read-only (no "mark read", no writes), so a link from another site changes nothing; no CORS headers (other sites cannot
  read the answer); `Cache-Control: no-store` and the SW never caches `/api/**`; at most 50 codes per call, codes checked
  by format; one order the user may not see → `null` for that one, never an error that names it.
- **Edge cases**: (a) the stamp must include history (a chat message does not change `request.updated_at`),
  shortfalls, confirmations (no `updated_at`: answered / closed times + history), deleted orders, customer names;
  use the server's clock only, re-check a 2-minute overlap (a slow transaction commits after its own time), plus one
  full list check a day; (b) **found today**: an order the user may no longer see (moved on, access removed) keeps its
  old copy on the device, because `warmDetails` saves only non-null answers → delete the copy on `null`; (c) **found
  today**: `saveDetail` keeps the 600 newest by `savedAt`; once unchanged copies are no longer re-saved (T068), work-page
  copies could be dropped first → keep "seen in a list" time, drop by that; (d) a packet near Vercel's response size
  limit or time limit → split by size; one bad order does not fail the other 49; (e) user switch / sign-out while a
  call is on its way → save only if the device's owner is still the one who asked; (f) app updated while saving → the
  route checks a version number, an old client stops and reloads; (g) an action waiting to send keeps its overlay
  (the order stays hidden / "Waiting to send") even when a fresh copy arrives; (h) offline, idle, hidden tab: stop and
  resume later, as today.

## R11b. Shortfalls offline in phase 1 (owner 2026-12-02: "PD has only Complete and Shortfall")

- **Decision**: Phase 1 covers all production buttons: order Complete, shortfall card "next"
  (`moveShortfall`), and Report shortfall (`reportShortfall`). Server paths get the same `opId` ledger.
  - Warm also stores, for each order in a stage queue, the shortfall form data (`shortfallFormData`: articles,
    sheet rows/pieces, parts, reasons, mistake people) and each shortfall card's detail.
  - The device runs the same **pure** rules before queueing (`planComplete`, `reportsShortfalls`, piece limits):
    e.g. Packing's Complete is blocked locally when a shortfall (even an offline one) is open. Constitution IV
    already keeps these in `lib/domain`, so they run on both sides.
  - Offline shortfall shows "New shortfall · code after sync"; the server gives the `S-` code (`nextEntryCode`).
  - Queue order matters (report before Complete); the runner already sends by `seq`.
  - Conflicts (`syncOutcome` cases): order moved → refused; reason/person removed → accept old value; same pieces
    already in a shortfall by a colleague → ok "Already reported by <name>"; more than free pieces → refused "Only N
    pieces are left"; card merged/cancelled meanwhile → ok / "Cancelled by Admin".
- **Rationale**: Production tablets have no other buttons, so offline is complete for them in phase 1.

## R11c. One order = one group, all or nothing (owner 2026-12-02)

- **Decision**: Device: an offline action gets `group = <order code>#<n>`; shortfall reports and shortfall-card moves
  of an order join its open group; the order's Complete closes it. A report with no Complete is a group of one.
  Server: each group runs in **one DB transaction** (`withTx`): every item's checks + writes + `offline_op` rows; any
  refusal → rollback all, answer each item `refused` with the group's reason, and write one "not applied" history
  note in a separate small transaction. Groups are processed in `seq` order; a refused group does not stop later
  groups of other orders.
- **Needed refactor**: `completeStage`, `reportShortfall`, `moveShortfall` gain an inner form that takes a `tx`
  (today each opens its own `withTx`); the online path keeps calling the outer form, so online behaviour is
  unchanged. After-commit effects (signals, emails, rings) run once after the group commits.
- **UI**: on refusal the order reappears in the list with "Needs attention · <reason>"; the worker can edit the
  shortfall (e.g. fewer pieces) or remove it, then "Send again" (new op ids for edited items).
- **Edge**: colleague already completed the order and my group also had a shortfall → the shortfall cannot be
  applied (order left the stage) → group "Needs attention: already completed by <name>; your shortfall was not
  saved, ask Admin to create it" (Admin can create shortfalls at any production stage).
- **Rationale**: Owner's rule; it is the standard unit-of-work pattern and removes the "order left without its
  shortfall" case completely.

## R11a. Pictures: links only (owner 2026-12-02)

- **Decision**: Never download pictures/files for offline. The cached page keeps only their links. A shared
  `<SafeImage>` (wrapping the existing image components) shows "No internet connection · picture will show when
  online" on load error, and retries when connectivity returns. Picture links may be signed and expiring
  (constitution III), so after reconnect the page is refreshed to get fresh links instead of retrying old ones.
  The service worker never caches image or file responses (network only).
- **Rationale**: Pictures are the only heavy data (≈ MBs each); keeping links keeps the device copy small and avoids
  storing customer artwork on shared tablets.

## R11b. Pictures of the work pages are kept (owner 2026-12-09, replaces R11a for these)

- **Decision**: The Cloudinary pictures (png/jpg/webp/gif/svg) of every order on the account's work page (Inbox, My
  tasks, queue, To check) and of its open shortfalls / confirmations are kept in a service-worker cache `pictures`
  (CORS fetch, 200 only, ≤ 15 MB each, ≤ 400), shown cache-first (links never change). The set is replaced after every
  full save (moved-on work dropped) and wiped when another account claims the device. PDFs and other files stay links.
- **Rationale**: Owner: "ta ke un ka kaam chalta rahe" without internet. Same idea as AppSheet's "Store content for
  offline use", limited to the work in hand to keep tablets light.

## R12. Pre-existing code reused

`completeOrderStage` (`work-actions.ts`), `completeStage` (`workflow.ts:1076`), `planComplete`
(`production.ts:32`), `listenSignal` (`realtime/client.ts`), NotificationBell refresh throttle, `navFor`
(`nav.ts`), PWA manifest (`app/manifest.ts`), 30-day tablet sessions.
