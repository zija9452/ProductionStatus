# Offline Sync Plan — Production Tablets

Status: plan only, no code yet (2026-12-01). **Superseded (2026-12-03):** built as spec 019, see
`specs/019-offline-sync/` (plan, research, tasks). Names below are the early draft; as built: `POST /api/sync`
(not `/api/offline/sync`), no `/api/offline/snapshot` (pages are saved by the service worker `src/sw/sw.ts` from the
real screens, details via Server Actions), Dexie (not `idb-keyval`), Serwist (not a hand-written `public/sw.js`).

## 1. Goal (one sentence)
When a production tablet loses internet, the worker can still see their stage's orders and press **Complete**; the
tablet keeps the action and sends it to the server by itself when the internet comes back, never saving it twice.

## 2. Scope

**In scope (phase 1)**
- Stage tablets: Printing, Transfer, Cutting, Receiving, Stitching, Finishing, Packed.
- One action offline: **Complete stage** (with note; Printing / Transfer forms; Finishing checks).
- Offline list of the stage's orders (last copy seen online).
- Outbox, auto-sync, "pending / failed" display.

**Out of scope (stay online-only)**
- Shipment, Admin, Incharge, Designer, Checker, Camera, customer portal.
- Photo / file uploads, chat messages, shortfall reports (phase 2 maybe).
- Creating or editing orders.

## 2a. Same idea as Google AppSheet (owner 2026-12-01: "just like AppSheet")

| AppSheet does | This plan does |
|---------------|----------------|
| Downloads the app's data to the device | Snapshot of the tablet's stage list + form lists in IndexedDB |
| App opens with no internet | Service worker serves the app shell + offline page |
| Edits are kept on the device | Outbox in IndexedDB |
| **Sync button with a count** (e.g. "3") | Same: Sync button in the top bar with the pending count; tap = send now |
| Auto-sync when back online | Same: `online` event + every 30 s |
| Server keeps the final data | Same: Neon; server checks every item |
| Conflicts: mostly last-write-wins | **Stricter**: server rejects if the order already moved (our stages are a workflow, not free rows) |

The one difference is on purpose: AppSheet edits plain table rows, so "last write wins" is fine there. Here a
Complete moves an order to the next department, so a stale Complete must be rejected, not applied.

Later phases add more actions to the same outbox one by one (shortfall report, fabric use, then others), each with
its own server check — that is how it grows toward "whole app offline" like AppSheet.

## 2b. Owner flow (2026-12-02) — "workers must not panic"

Owner's words: if the internet goes on the PD side, the screen must not show an internet error; the flow stays the
same as with internet; screens keep showing and workers do normal work; requests wait in IndexedDB; the screen shows
the updated UI.

What this changes in the plan:
- **No error screen, no separate-looking offline page.** The stage screen looks and works the same online and offline.
- **Updated UI at once (optimistic).** Complete moves the card off the list straight away (as online), and the
  request goes to the outbox. It is sent now if online, later if not.
- **Only a quiet sign** of being offline: the Sync button shows the waiting count (AppSheet style). No red alerts.
- **One thing must still be shown:** an item the server rejects later (order already moved / on hold). Otherwise
  work is lost silently. It is shown calmly in the Sync menu ("1 needs attention").
- Cannot work offline (by nature): new orders sent by others don't appear until the internet is back; first sign-in;
  photo/file uploads (phase 2: queue them too).

Open questions (owner to answer before tasks):
1. "PD side" = only the stage tablets (Printing → Packed), or also Incharge / PD office PCs?
2. Which actions offline in phase 1: only Complete, or also shortfall, fabric use, photos?
3. Approach: (A) separate offline copy of the stage page, less work, or (B) **recommended** the stage page always
   reads its own local copy and refreshes it in the background, so online and offline are truly the same screen.

Owner answers / notes (2026-12-02):
- An order is with one stage at a time, so other tablets never see it → conflicts are rare. Owner wants AppSheet
  style "last one wins" + double-click protection. Proposed: keep only the existing cheap server check
  (`completeStage` moves only `where at = <old stage>`), because Admin/Incharge can still hold or move an order while
  a tablet is offline. Double click / resend → solved by the op id (`offline_op`). Owner to confirm.
  Owner: Hold only happens up to the Designer stage, never in production (checked: true, `hold` is a pre-production
  part state). But a production order **can** still be pulled back while a tablet is offline: test-print change
  accepted by Admin / customer approves an earlier Rev (`decideTestPrintChange`, `approveTestPrintRev` in
  `src/lib/requests/workflow.ts`, both move `where at = r.at` from any stage back to Admin / Filing Incharge).
  So the check stays (it is already there, no extra work).
  Owner (2026-12-02): "once the Incharge gives an order to production it does not return." Code disagrees:
  `requestTestPrintChange` (workflow.ts ~1272) has no stage limit after TP approval (comment: "ask for a change at
  any time"), and Admin accepting it moves the order back from any stage. Open: is the code right, or should a
  TP change be blocked once production started? Either way the check stays (free safety net).
  Owner asked "last one wins or both win?" Proposed **"both are kept"**: an order is in one place only, so Admin's
  move wins (order stays with Admin), but the offline Complete is **not thrown away**: saved in the order history
  ("Printing completed offline at 10:10 · not applied, order was taken back by Admin") + Admin notified. Worker sees
  a calm "Taken back by Admin" in the Sync menu. Owner to confirm.
- Owner (2026-12-02): "every request should just be accepted, no conflict, each person has their own orders."
  Code review result:
  | Case | Code | Proposed |
  |------|------|----------|
  | Receiving reports a shortfall on an order not with them yet | `reportShortfall` needs `r.at === role` (shortfalls.ts:159) | No conflict: only possible once the order is in their list |
  | Same action sent twice / double tap | — | Accept once (op id) |
  | Two tablets of the same stage complete the same order | `completeStage` `where at = r.at` | **Decided (owner 2026-12-02): success.** Dynamic, works for 1 or many tablets (one per stage today, more later). Server: order no longer at `expectAt` and history shows it left `expectAt` by a normal forward move → answer ok + note "Already completed by <name>" (no second move, the offline form data is kept in the note) |
  | Admin removed a machine / list item while Printing offline | print form check | **Accept** with the old value |
  | Admin creates a shortfall on an order at Packing while Packing is offline | `planComplete` blocks Packed while shortfalls open (production.ts:36) | Real conflict: keep order at Packing, tell worker calmly |
  | TP change accepted by Admin while a stage is offline | `decideTestPrintChange` | Real conflict: "both kept" rule |
  | Shortfall card merged / moved while offline | `mergeArrivals`, `moveShortfall` SF_MOVED | Treat as success if it moved the same way, else calm notice |
- Online → offline: nothing changes on screen; actions just go to a pending list (Sync button count). Agreed.
- IndexedDB: no hashing (hash is one-way, data could not be read back). Encryption proposed **off**: the key would
  sit on the same tablet. Instead: store no secrets (no passwords/tokens/prices/customer phones), clear on sign-out
  or user change. **Confirmed by owner.**
- **Scope widened (owner):** every account except customers gets the sync logic (Admin, Incharge, Designer, Checker,
  Camera, Shipment, stage tablets). Proposed phases: (1) all staff: Sync button + pending list + last-seen screens
  with no error page; offline actions: stage Complete. (2+) add offline actions one by one, each with its own
  server check. Uploads (photos/files) last. Owner to confirm phasing.

Owner decisions (2026-12-02, later):
1. Packing + shortfall added by Admin while Packing offline → order stays in Packing, calm message. **OK.**
2. TP taken back by Admin → **"both kept"**. (Still open: allow or block a TP change once production started.)
3. Phasing (phase 1 = all staff Sync button + pending list + no error screens + offline Complete) → **OK.**
4. Sync is **per account, not per page**: one pending list and one local copy per signed-in account, covering every
   screen that account uses. Sync button sends all of that account's pending actions and refreshes all its data.
   Admin's local copy holds open/recent work only, not all history. Approach A/B explained again; owner said "ok"
   → **B (local-first screens)**.
5. Local copy size — **final rule (owner 2026-12-02), same for every staff account incl. Admin:**
   the account's **work page** (where current requests arrive: `inbox` for Admin, `queue` pages such as
   "Cutting queue" / Incharge "Inbox" / Checker "Inbox" / Camera "Test prints" / Shipments / "To photograph", and
   Designer "My tasks") keeps **all** its items offline; **every other page/tab keeps its first 50** (same order as
   the screen; the app already pages 50 at a time). Page list from `src/lib/domain/nav.ts`.
   TP change after production started: **keep current logic (allowed)**; the "both kept" rule covers the offline case.
   Owner confirmed the work-page table (2026-12-02).
6. Size budget: text only in IndexedDB (no pictures/files). Estimate ~1–3 KB per row → stage account < 1 MB,
   Admin ~1–3 MB. Budget: **≤ 5 MB per account**, opening a screen from the local copy **< 200 ms** on the SM-T510.
   Background refresh fetches only what changed (`updatedAt` / per-list signal), not everything each time.
   Measure on the real tablet (task in the spec).
   Offline, Admin search finds only those 50; "Load more" shows "Needs internet". Pictures/files: only ones already
   seen may show from the browser cache; new ones need internet.

## 3. How it works (simple picture)

```
 ONLINE (today, unchanged)          OFFLINE (new)
 Page ──Server Action──► Neon       Page from SW cache ──► reads snapshot from IndexedDB
                                     Complete ──► outbox in IndexedDB  (shows "Waiting to send")
                                     internet back ──► POST /api/offline/sync ──► Neon
                                                         server checks each item, answers ok / rejected
```

Three parts:
1. **Service worker** (`public/sw.js`, hand-written, no new package) keeps the app shell and an offline page.
2. **IndexedDB** (via `idb-keyval`, already installed) holds: the stage snapshot + the outbox.
3. **Sync endpoint** (`/api/offline/sync`, a route handler) applies outbox items in order.

Why a route handler and not a Server Action for sync: Server Action IDs change on every deploy, so an outbox saved
before a deploy could not call the old action. A fixed URL always works.

## 4. Existing code it builds on
- `completeOrderStage` — `src/app/(staff)/app/work-actions.ts:471` (role checks, Printing/Transfer/Finishing forms).
- `completeStage` — `src/lib/requests/workflow.ts:1076`. Already safe against races: it only moves the order
  `where at = <old stage>`, otherwise returns "moved". Good, but a **retry of my own successful action also gets
  "moved"** → we need an op-id table to tell "already done by me" from "someone else moved it".
- Client call — `src/components/work/ActionBox.tsx:323`.
- PWA manifest — `src/app/manifest.ts` (no service worker yet).
- Session 30 days for tablets — `src/lib/auth/auth.ts:66`.

## 5. Data changes

New table `offline_op` (migration 0114 via `npm run db:generate`):

| column     | type        | note                                  |
|------------|-------------|---------------------------------------|
| id         | uuid PK     | made on the tablet (`crypto.randomUUID()`) |
| user_id    | text        | who did it                            |
| kind       | text        | `"complete_stage"`                    |
| code       | text        | order code                            |
| result     | jsonb       | `{ ok, error? }` the server returned  |
| done_at    | timestamptz | time on the tablet when pressed       |
| synced_at  | timestamptz | default now()                         |

Rule: the `offline_op` row is inserted **inside the same transaction** as the stage move. So either both are saved or
neither. A repeat send finds the row and returns the stored result — never a second move.

Outbox item in IndexedDB:
```ts
type OutboxItem = {
  id: string;            // uuid, = offline_op.id
  userId: string;        // tablet's signed-in user when pressed
  kind: "complete_stage";
  code: string;
  expectAt: Stage;       // the stage the worker saw (must still be there)
  note: string;
  form?: unknown;        // Printing / Transfer / Finishing data, checked again by the server
  doneAt: string;        // ISO time pressed
  status: "pending" | "sending" | "failed";
  error?: string;
};
```

## 6. Server work

1. `completeStage(args)` gets two optional args: `opId`, `expectAt`.
   - `expectAt` set and `r.at !== expectAt` → `{ ok:false, error:"Already moved by someone else." }`.
   - `opId` set → insert `offline_op` row in the same `withTx` (also in `packPart`).
2. `POST /api/offline/sync` (`src/app/api/offline/sync/route.ts`)
   - `requireStaff()`; 401 if signed out.
   - Body: `{ items: OutboxItem[] }` (zod, max 50 items).
   - Reject item if `item.userId !== session.user.id` ("Signed in as someone else").
   - For each item **in order**: if `offline_op` has the id → return stored result; else run the same checks as
     `completeOrderStage` (move the shared body into a function `completeOrderStageFor(session, input)` so both use it).
   - Note gets a line: `Done offline at 10:32 · synced 11:05`.
   - Returns `{ results: [{ id, ok, error? }] }`.
3. `GET /api/offline/snapshot` — the tablet's stage list (same fields the stage page shows) + Admin lists needed by
   the Printing / Transfer forms (machines, inks, papers…). `Cache-Control: no-store`.

## 7. Client work

1. **Register SW** in staff layout (only for stage roles): `navigator.serviceWorker.register("/sw.js")`,
   and `navigator.storage.persist()` so Android does not clear the data.
2. **`public/sw.js`**
   - Precache: `/app/offline`, icons, the offline page's JS/CSS.
   - Navigations: network first → if it fails, serve `/app/offline`.
   - Static `/_next/static/*`: cache first (file names already contain a hash).
   - Version string; on a new deploy delete old caches.
3. **Snapshot refresh** — while online, fetch `/api/offline/snapshot` on page open and on each realtime signal
   (`listenSignal`), save to IndexedDB with `savedAt`.
4. **Offline page** `/app/offline` (client page): reads the snapshot, shows "Offline · list from 10:20", the cards,
   and the Complete button (same forms). Pressing Complete → add to outbox, card shows "⏳ Waiting to send".
5. **Online page change** (`ActionBox.tsx:323`): if `completeOrderStage` throws a network error, put it in the outbox
   instead of showing an error.
6. **Sync runner** `src/lib/offline/sync.ts`
   - Runs on: `online` event, app open, `visibilitychange` to visible, and every 30 s while items are pending.
   - One run at a time (a lock flag) — sends pending items in order, marks results.
   - ok → remove item. Rejected → `status:"failed"` + reason. Network error → stays pending, try later.
   - 401 → stop, show "Signed out — ask Admin to sign in. N actions kept."
7. **Sync button (AppSheet style)** in the AppShell top bar: shows the pending count as a badge; tap = sync now;
   spins while sending. Plus a banner: `Offline · 3 waiting` / `Sending…` / `2 could not be saved — tap to see`.
   The failed list lets the worker read the reason and tap **Remove**.

## 8. Rules for edge cases
| Case | What happens |
|------|--------------|
| Same action sent twice | `offline_op` id found → same answer, no second move |
| Order moved/held by someone else while offline | Rejected: "Already moved" / hold message; shown in failed list |
| Two Completes queued for same order | Second one rejected by `expectAt` |
| Session expired | Outbox kept; sync resumes after sign-in as the same user |
| Different user signs in on tablet | Old user's items are not sent; Admin sees them in failed list |
| New deploy while items pending | Sync URL is fixed, so still works |
| Admin lists changed offline (machine removed) | Server rejects with the normal form error |
| Attendance gate (planned) | Checked at sync time; decide later if `doneAt` or sync time counts |

## 9. Tasks (in order, each small and testable)
1. Migration `offline_op` + schema file. ✔ `db:migrate` runs.
2. `completeStage` `opId` / `expectAt` + tests (repeat send = one move; wrong stage = rejected).
3. Pull shared body out of `completeOrderStage`; online path unchanged (existing tests pass).
4. `/api/offline/sync` route + tests (401, wrong user, order, idempotent).
5. `/api/offline/snapshot` route.
6. `src/lib/offline/outbox.ts` (idb-keyval) + unit tests.
7. `src/lib/offline/sync.ts` runner + unit tests (lock, 401 stop, retry).
8. `public/sw.js` + registration + `/app/offline` page.
9. ActionBox network-error fallback.
10. Banner + failed list.
11. Playwright: `context.setOffline(true)` → complete → `setOffline(false)` → order moved once.
12. Try on one real tablet (SM-T510, kiosk) — Wi-Fi off/on.

## 10. Acceptance checks
- [ ] Wi-Fi off: tablet opens the app and shows its stage list with "list from HH:MM".
- [ ] Wi-Fi off: Complete shows "Waiting to send"; nothing lost after closing/reopening the app.
- [ ] Wi-Fi on: within 30 s the order moves on; history note says "Done offline at …".
- [ ] Sending the same outbox twice moves the order once (test).
- [ ] Order moved by someone else → item shows in failed list with the reason.
- [ ] Online use is exactly as today (all existing tests pass).

## 11. Risks
- Worker sees an **old list** offline and works on an order already moved — server rejects; the failed list must be
  clear so the worker tells the incharge.
- **Kiosk/Chrome may clear storage** — `storage.persist()` + test on the real tablet.
- **Service worker caching a broken build** — version + delete old caches; keep a "reset app" button for Admin.
