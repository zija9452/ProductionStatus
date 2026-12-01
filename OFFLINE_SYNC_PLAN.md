# Offline Sync Plan — Production Tablets

Status: plan only, no code yet (2026-12-01).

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
