# Implementation Plan: Offline sync for staff accounts (AppSheet style)

**Branch**: `019-offline-sync` (work stays on `main`) | **Date**: 2026-12-02 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `specs/019-offline-sync/spec.md`

## Summary

Every staff account keeps working when the internet goes: the same screens show the last data, a stage Complete is
applied on screen at once and queued on the device, and the queue is sent by itself, in order and exactly once, when
the internet returns. Technical approach (research.md): a **Serwist** service worker keeps per-account copies of the
server-rendered staff pages (network-first, cached fallback) plus a build-time precache of all JS/CSS; **Dexie**
holds the pending list, order details and sync state; an **optimistic overlay** hides queued orders from lists; a
fixed **`POST /api/sync`** route applies items through the existing `completeStage` with an idempotency ledger
(`offline_op`) and pure conflict rules (`syncOutcome`). An AppSheet-style **Sync button** sits in the top bar.

## Technical Context

**Language/Version**: TypeScript 5 strict, Node 24
**Primary Dependencies**: Next.js 16.4 (App Router, Turbopack, cacheComponents), React 19, Better Auth 1.7,
Drizzle 0.45, zod 4. **New**: `dexie` (runtime), `serwist`, `@serwist/next`, `@serwist/cli`, `esbuild` (dev). All
named by the constitution ("Dexie + Serwist PWA").
**Storage**: Neon (new table `offline_op`); device: IndexedDB via Dexie, Cache Storage via Serwist
**Testing**: Vitest (domain: outbox state machine, backoff, syncOutcome; route handler), Playwright
(`context.setOffline`) — constitution VII lists "offline sync" as a required Playwright flow
**Target Platform**: Chrome on Samsung SM-T510 kiosk tablets (Android, ManageEngine kiosk), Chrome/Edge desktop
**Project Type**: single Next.js web app
**Performance Goals**: screen from device copy < 200 ms on SM-T510; queued actions synced < 30 s after reconnect;
Sync tap (nothing waiting) < 3 s
**Constraints**: exactly-once; no secrets on device; online behaviour unchanged; sync URL stable across deploys;
device copy ≤ 5 MB per account (to be measured, research R10)
**Scale/Scope**: ~14 staff roles, ~20 page variants, one tablet per stage today (N later), Admin first 50 per list

## Constitution Check

*GATE: before Phase 0 and again after Phase 1.*

| Principle | Status | Note |
|---|---|---|
| I Prototype fidelity | ✅ | Offline screens are the same server-rendered screens. New UI: Sync button + small offline sign; follows top-bar style of NotificationBell. Owner to look at it (prototype has no Sync button; owner asked for AppSheet's) |
| II Brand | ✅ | Tokens only |
| III Data isolation | ✅ | `/api/sync` re-checks session, role, stage; item `userId` must equal session; per-user caches; wipe on user change |
| IV Workflow integrity | ✅ | Conflict rules as pure `lib/domain/sync-outcome.ts`; history row in same transaction as op row |
| V Send-back rule | ✅ | Nothing moves backwards; refused items write a grey history note |
| VI Locked submissions | ✅ n/a | |
| VII Test-first domain | ✅ | Unit tests first for outbox, backoff, syncOutcome; Playwright offline flow |
| VIII Type safety | ✅ | One zod schema for sync items shared by device and route |
| IX Simplicity | ⚠️ justified | Adds a service worker + device DB (see Complexity Tracking). Chose page caching over a full local-first rewrite to keep it small |
| X Customer notifications | ✅ | Applied offline Completes notify exactly as online (same `completeStage`) |
| XI Real users | ✅ | |
| Tech constraints "Offline: Dexie + Serwist, idempotent by client UUID, server wins, rejected shown" | ✅ | Exactly this |

Post-design re-check: ✅ no new violations.

## Project Structure

### Documentation (this feature)
```text
specs/019-offline-sync/
├── spec.md  plan.md  research.md  data-model.md  quickstart.md
├── contracts/sync.openapi.yaml
├── checklists/requirements.md
└── tasks.md            # /sp.tasks
```

### Source Code
```text
serwist.config.mjs                         # new: swSrc src/sw/sw.ts → public/sw.js (git-ignored)
src/sw/sw.ts                               # new: precache, pages-<hash> network-first, no-cache rules, warm handler
src/app/api/sync/route.ts                  # new: POST apply items (contract)
src/app/api/sync/state/route.ts            # new: GET/HEAD probe
src/app/(staff)/app/layout.tsx             # + <OfflineProvider> (SerwistProvider, owner check, runner) + SyncButton in top bar
src/app/(staff)/app/work-actions.ts        # completeOrderStage body → completeOrderStageFor(session, input) shared with sync
src/lib/db/schema/offline.ts               # new: offline_op
drizzle/0114_offline_op.sql                # generated
src/lib/domain/outbox.ts                   # new, pure: state machine, backoff(tries) with jitter
src/lib/domain/sync-outcome.ts             # new, pure: conflict rules R11
src/lib/domain/history-kind.ts             # + stage_completed_dup, offline_not_applied
src/lib/requests/workflow.ts               # completeStage: opId, expectAt, doneAt → ledger + outcomes
src/lib/requests/shortfalls.ts             # reportShortfall / moveShortfall: same opId ledger + outcomes (R11b)
src/components/work/ShortfallForm.tsx      # offline: queue report; ShortfallList shows "code after sync" rows
src/lib/offline/db.ts                      # new: Dexie schema (meta, outbox, details)
src/lib/offline/runner.ts                  # new: triggers, Web Lock, send batches, apply results
src/lib/offline/connectivity.ts            # new: online/offline state from failures + probe
src/lib/offline/warm-lists.ts + details.ts # (built; was warm.ts) list every page, save new/changed details one at a time
src/components/offline/OfflineSession.tsx  # (built) warm triggers: open (+5 s), every 15 min, after sync; skipped when idle
src/lib/offline/pages.ts                   # new, pure: which pages an account caches (from navFor), excluded paths
src/components/offline/SyncButton.tsx      # new: badge, Syncing…, Last sync, list, dismiss
src/components/offline/OfflineSign.tsx     # new: "Offline · updated HH:MM"
src/components/offline/NeedsInternet.tsx   # new: inline placeholder for online-only actions
src/components/offline/SafeImage.tsx       # new: picture by link; on error "No internet connection" box; reload on reconnect (R11a)
src/lib/offline/schema.ts                  # new: shared zod for sync items (device + route)
src/lib/offline/owner.ts                   # new: user check / wipe
src/components/offline/OfflineProvider.tsx # new: SerwistProvider + owner check + runner
src/app/~offline/page.tsx                  # new: "Connect once to download your work"
src/components/work/ActionBox.tsx          # Complete → outbox when offline / on network failure
src/components/work/WorkList.tsx           # overlay: hide codes with pending Complete; details from Dexie when offline
src/components/ui/AppShell.tsx             # sign-out: warn if items waiting, then wipe
tests/unit/outbox.test.ts, sync-outcome.test.ts, sync-route.test.ts
tests/e2e/offline-sync.spec.ts
```

**Structure Decision**: single project, existing folders; device code in `src/lib/offline/`, pure rules in
`src/lib/domain/`, UI in `src/components/offline/`.

## Key flows

**Complete offline** → `ActionBox` validates the form (same zod) → Dexie transaction: add outbox item (`seq`,
uuid) → overlay hides the order, detail shows "Waiting to send" → runner wakes (if online) → `POST /api/sync`.

**Runner** (`navigator.locks.request("sync")`): take `waiting` items whose `nextTryAt ≤ now`, ordered by `seq`, up
to 50 → mark `sending` → POST → per result: ok → `done` (+message), refused → `attention`; network/5xx → back to
`waiting` with backoff; 401 → pause. After any `done`: `router.refresh()` (online) + warm.

**Server group** (all items of one order, research R11c) in one transaction; per item: lookup `offline_op` → `syncOutcome(order,
history, item)` → apply move + history + op row, or history note + op row → after commit: signals/notifications as
today; for `taken_back` notify Admin.

**Warm**: client posts `{ type: "warm", urls }` to the SW; SW fetches each with credentials, stores in
`pages-<hash>` if 200 and HTML; client stores work-page order details in Dexie. As built (research R8a–R8d): every account warms on open (+5 s),
every **15 minutes** while visible and used in the last 15 minutes, after each sync and on Sync tap. Realtime signals
do **not** trigger warm (stage accounts have none: layout `signals = []`). Each run re-reads every list even when
nothing changed (R8d).

**Owner check at start**: `meta.userHash` ≠ current → if outbox has waiting items of the old user: keep them
locked (never sent for the new user, FR-021) and show "N actions of another account are waiting; that account must
sign in to send them" → wipe pages/details caches.

## Phasing inside phase 1 (each step shippable)
1. Spike: Serwist configurator on Next 16.4 + Vercel; prove offline reload of one staff page hydrates.
2. Server: `offline_op`, `syncOutcome` (tests), `completeStage` opId/expectAt, `/api/sync` (tests).
3. Device: Dexie, outbox state machine (tests), runner, connectivity.
4. UI: SyncButton (all staff, online refresh works even before offline parts), OfflineSign, NeedsInternet.
5. Stage tablets: page cache + warm (incl. shortfall form data) + overlay + offline **Complete, shortfall "next",
   Report shortfall** (research R11b). Playwright offline flow.
6. Other staff accounts: page cache + warm (read-only offline) + "Needs internet" on actions.
7. Measure size/speed on SM-T510; Admin "last sync per account" line in Administration → Users.

## Risks
- **Stale chunks after a deploy**: an old cached page needs old JS. Mitigation: precache is versioned; on SW update
  the warm job re-fetches pages; a cached page whose chunks are gone is dropped and refetched when online. Keep
  `skipWaiting` off while items are `sending`.
- **Kiosk/Chrome clearing storage**: `storage.persist()`; Admin sees last sync per account; test on SM-T510.
- **Cache size over budget**: measured in step 7; owner decides SC-006 (research R10).

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Service worker (Serwist) + build step | Only a SW can serve pages and JS with no network (FR-007, SC-001) | Hand-written SW: no chunk manifest → offline pages fail to hydrate; `experimental.useOffline`: no data offline, queue lost on reload |
| Device DB (Dexie) | Pending list must survive restarts with ordered, atomic, reactive state (FR-013/015) | idb-keyval: no indexes/transactions/migrations |
| `offline_op` table | Exactly-once and "colleague already did it" wording (FR-016/024) | Dedupe by order+stage cannot tell my retry from a colleague |
