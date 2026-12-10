# Tasks: 019 Offline sync for staff accounts

**Input**: `specs/019-offline-sync/` (spec.md, plan.md, research.md, data-model.md, contracts/sync.openapi.yaml, quickstart.md)
**Work stays on `main`.** Tests are included: constitution VII makes domain unit tests and the "offline sync"
Playwright flow mandatory. Write each domain test with or before its code.

Format: `- [ ] T### [P?] [US?] Description — file path`

---

## Phase 1: Setup

- [~] T001 (desktop done 2026-12-02; **SM-T510 kiosk test pending**) Spike: install `serwist @serwist/next @serwist/cli esbuild` (dev) and `dexie`; add `serwist.config.mjs` (swSrc `src/app/sw.ts`, swDest `public/sw.js`), build script `next build && serwist build`, `public/sw*` in `.gitignore`; minimal `src/app/sw.ts` (precache + `/~offline`); register via `SerwistProvider` in `src/app/(staff)/app/layout.tsx` (disabled in development). Prove on a production build: offline reload of `/app/queue` for a stage account hydrates. Confirm the precache manifest lists `/_next/static/**` (else add a glob for `.next/static/**` → `/_next/static/`). **Then test on the real SM-T510 inside MDM Secure Browser (kiosk WebView 157), not only desktop Chrome**: SW registers, offline reload works, IndexedDB survives an app restart. If the kiosk browser blocks it, switch the kiosk shortcut to Chrome (approved "Raasta B") before going on. Record the result in `specs/019-offline-sync/research.md` R3 — `package.json`, `serwist.config.mjs`, `src/app/sw.ts`, `.gitignore`
- [~] T002 (`/sw.js` no-cache header done; Vercel deploy check pending) Check Vercel build runs `serwist build` and serves `/sw.js` with `Service-Worker-Allowed: /` and `Cache-Control: no-cache` — `vercel.json`, `next.config.ts` headers

**Checkpoint**: service worker builds and installs; no behaviour change yet.

---

## Phase 2: Foundational (blocks every story)

### Server ledger and contract
- [x] T003 [P] Table `offline_op` per data-model.md (id uuid PK, user_id, kind, code, expect_at, outcome, result jsonb, done_at, synced_at; index user_id+synced_at) — `src/lib/db/schema/offline.ts`, export from schema index
- [x] T004 Generate and apply migration `0114_offline_op` (`npm run db:generate`, `npm run db:migrate`) — `drizzle/0114_offline_op.sql`
- [x] T005 [P] History kinds `stage_completed_dup`, `offline_not_applied` (grey rows, not counted as moves) — `src/lib/domain/history-kind.ts` (+ migration if the kind is a pg enum)
- [x] T006 [P] Shared zod schema for sync items/groups (v:1, max 50 items, kinds `complete_stage | complete_shortfall | report_shortfall`, forms reuse existing print/transfer/finishing/shortfall schemas) — `src/lib/offline/schema.ts`

### Pure domain rules (tests first)
- [x] T007 [P] Unit tests: outbox state machine (waiting→sending→done/attention; network→waiting with tries+1; 401 pause; crash recovery of stale `sending`) and `backoff(tries)` 5 s doubling to 60 s with ±20 % jitter — `tests/unit/outbox.test.ts`
- [x] T008 [P] Implement `outbox.ts` (pure) to pass T007 — `src/lib/domain/outbox.ts`
- [x] T009 [P] Unit tests for `syncOutcome` (research R11/R11b): still at expectAt → apply; colleague forward move from expectAt → already_done "Already completed by <name>"; Packing with open shortfall → refused shortfall_open; TP taken back after doneAt → refused taken_back; other move → refused moved; removed list value → accept; shortfall: order moved → refused; same pieces reported by colleague → already_done "Already reported by <name>"; pieces > free → refused "Only N pieces are left"; card merged → already_done; card cancelled → refused "Cancelled by Admin" — `tests/unit/sync-outcome.test.ts`
- [x] T010 [P] Implement `syncOutcome` (pure, no DB) to pass T009 — `src/lib/domain/sync-outcome.ts`
- [x] T011 [P] Unit tests + implement `groupFor(outbox, item)`: an order's shortfall reports / card moves join its open group; its Complete closes it; a lone report is a group of one (research R11c) — `src/lib/domain/outbox.ts`, `tests/unit/outbox.test.ts`

### Server write paths (inner tx forms; online path unchanged)
- [x] T012 Split `completeStage` into `completeStageTx(tx, args)` (no own `withTx`, returns after-commit effects) + existing outer `completeStage` calling it; add optional `opId`, `expectAt`, `doneAt`, `offline` → note `Done offline at HH:MM · synced HH:MM`; run `syncOutcome` when `opId` set — `src/lib/requests/workflow.ts`
- [x] T013 Same split for `packPart` / group paths used by `completeStage` so Packing works inside one tx — `src/lib/requests/workflow.ts`
- [x] T014 Same split + opId/outcome for `reportShortfall` → `reportShortfallTx` and `moveShortfall` → `moveShortfallTx` (shortfall code from `nextEntryCode` inside the tx) — `src/lib/requests/shortfalls.ts`
- [x] T015 Move the shared body of `completeOrderStage` into `completeOrderStageFor(session, input)` (role checks, forms) and use it from the Server Action; same for `reportShortfallAction` / `moveShortfallAction` bodies — `src/app/(staff)/app/work-actions.ts`, `src/app/(staff)/app/shortfall-actions.ts`
- [x] T016 Run existing unit + e2e suites: online behaviour unchanged (SC-009) — `tests/` (2026-12-02: 802 unit pass. The old e2e files are out of date with today's UI, e.g. production.spec looks for "Complete · send to Transfer" but StageTop shows "Send To Transfer..." since Nov 24; login page lost "Club / company name" on Nov 25. Owner: skip them for now → T064)

### Sync route
- [x] T017 [P] Route tests: 401 signed out; 403 customer; 409 item userId ≠ session; 413 >50; repeat id returns stored result (one move); group all-or-nothing (shortfall refused → Complete not applied, one `offline_not_applied` note); groups in seq order; a refused group does not block the next order's group; 5xx leaves nothing half-applied — `tests/unit/sync-route.test.ts`
- [x] T018 Implement `POST /api/sync` per contract: `requireStaff`, zod, per group one `withTx` (op lookup → `*Tx` calls → `offline_op` rows), rollback on any refusal then write the note in its own tx, run after-commit effects once per group (signals, emails, rings; `taken_back` → notify Admin) — `src/app/api/sync/route.ts`
- [x] T019 [P] Implement `GET/HEAD /api/sync/state` (`{ now, v: 1 }`, `no-store`) — `src/app/api/sync/state/route.ts`

### Device foundation
- [x] T020 [P] Dexie db `jns-offline` v1: `meta`, `outbox` (indexes seq, group, code, state, userHash), `details`, `forms` — `src/lib/offline/db.ts`
- [x] T021 [P] Connectivity store: offline on failed fetch / `offline` event; online after probe `HEAD /api/sync/state` with backoff; `useConnectivity()` hook — `src/lib/offline/connectivity.ts`
- [x] T022 Owner check at start: `userHash` of session user; different user → keep old user's waiting items locked (never sent) + wipe caches, details, forms; sign-out → warn if items waiting, then wipe — `src/lib/offline/owner.ts`, `src/components/ui/AppShell.tsx`
- [x] T023 Sync runner (reset every item's backoff wait to "now" when connectivity returns, so SC-003 holds): `navigator.locks.request("sync")`; triggers (online, open, visible, signal, Sync tap, timer while waiting); send due groups by seq, ≤50 items; apply results via `outbox.ts`; 401 pause; after any done → `router.refresh()` + warm — `src/lib/offline/runner.ts`
- [x] T024 `OfflineProvider` client component in staff layout: moves T001's SerwistProvider inside it, owner check, runner, `storage.persist()` once — `src/components/offline/OfflineProvider.tsx`, `src/app/(staff)/app/layout.tsx`

**Checkpoint**: server accepts groups exactly once; device can queue and send (no UI yet).

---

## Phase 3: US1 — Stage worker keeps working offline (P1) 🎯 MVP

**Goal**: production tablets: same screens offline; Complete, shortfall card next, Report shortfall queued and synced once.
**Independent test**: quickstart.md "Manual check" steps 1–8 on a stage account.

- [x] T025 [US1] SW page cache: `pages-<userHash>` network-first (3 s) for `/app/**` documents except `/app/administration/**`, `/app/reports/**`; strip `Set-Cookie`; never cache `/api/**`, Server Action POSTs, images/files (R9, R11a); `warm` message handler fetches given URLs with credentials and stores 200 HTML; `clear` message deletes the user's caches — `src/app/sw.ts`
- [x] T026 [P] [US1] Pure `offlinePages(role, department, userId)` from `navFor` minus excluded paths; unit test — `src/lib/offline/pages.ts`, `tests/unit/offline-pages.test.ts`
- [x] T027 [US1] Warm job: on open, after sync, Sync tap, every 15 min while visible and used (R8a/R8c; signals not wired); posts page URLs to SW; stores details of every work-page order (`staffRequestDetail`) and shortfall card, and stage form data (`shortfallFormData`, print/transfer lists) in Dexie — `src/components/offline/OfflineSession.tsx`, `src/lib/offline/warm-lists.ts`, `src/lib/offline/details.ts`
- [x] T028 [US1] (done by Next.js's own fallback: a failed soft navigation becomes a browser navigation, answered by the SW; proven by T001/T036) Offline navigation guard: while offline, menu/list links do full navigations so the SW answers from cache — `src/components/ui/AppShell.tsx`
- [x] T029 [US1] `OfflineSign` "Offline · updated HH:MM" (from cache time) in the page header area — `src/components/offline/OfflineSign.tsx`, `src/components/ui/AppShell.tsx`
- [x] T030 [US1] Overlay: list hides orders whose code has a waiting Complete; detail reads Dexie when offline and shows "Waiting to send" — `src/components/work/WorkList.tsx`
- [x] T031 [US1] ActionBox Complete: offline (or network failure) → run the same pure checks (`planComplete` incl. offline-reported shortfalls, form zod) → Dexie transaction add outbox item with seq/group → optimistic UI; online stays the Server Action — `src/components/work/ActionBox.tsx`
- [x] T032 [US1] Shortfall card "next" offline, same pattern, with Printing/Transfer forms — `src/components/work/ShortfallList.tsx` (and its action box)
- [x] T033 [US1] Report shortfall offline: form reads cached form data; pure checks (pieces ≤ free per cached data, parts, reason); queue; row "New shortfall · code after sync" in the Shortfall tab — `src/components/work/ShortfallForm.tsx`, `src/components/work/ShortfallList.tsx`
- [x] T034 [US1] (done via the shared NET_ERROR text all buttons already show) "Needs internet" for every other button while offline — `src/components/offline/NeedsInternet.tsx`, used in `ActionBox.tsx`, `WorkList.tsx`
- [x] T035 [P] [US1] (done app-wide in `src/lib/offline/pictures.ts`: one capture listener instead of a component per picture) `SafeImage`: picture by link; on error "No internet connection · picture will show when online"; on reconnect page refresh gets fresh links — `src/components/offline/SafeImage.tsx`, swap into image spots of `WorkList.tsx`, `TestPrintPhotos.tsx`, `ArticleRevisions.tsx`
- [x] T036 [US1] Playwright: stage account → `setOffline(true)` → reload shows queue → report shortfall + Complete same order → close/reopen → `setOffline(false)` → order moved once, shortfall has a code, history "Done offline at"; resend same batch → still once — `tests/e2e/offline-sync.spec.ts`

**Checkpoint**: MVP — production floor works offline.

---

## Phase 4: US2 — Sync button for every staff account (P1)

**Goal**: AppSheet-style button: count, Syncing…, Last sync, grouped list, needs attention.
**Independent test**: spec US2 scenarios 1–5 as Admin, Designer, a stage account.

- [x] T037 [US2] `SyncButton`: badge = waiting actions (live query), spinner + "Syncing…", menu "Last sync: x ago", list grouped by order ("#205 · Shortfall, Complete · waiting"), amber "N needs attention" with Send again / Remove (Remove keeps history; Send again = new op ids), offline text "No internet · N waiting, will send by itself", second tap ignored while running — `src/components/offline/SyncButton.tsx`
- [x] T038 [US2] Place it in the top bar for staff only (next to the bell; not in the customer portal) — `src/app/(staff)/app/layout.tsx`, `src/components/ui/AppShell.tsx`
- [x] T039 [US2] Sync tap online: send waiting, then refresh all the account's pages (warm all `offlinePages`) + `router.refresh()`; set `lastSyncAt` — `src/lib/offline/runner.ts`
- [x] T040 [US2] Playwright: badge counts, Syncing…, Last sync, customer has no button — `tests/e2e/offline-sync.spec.ts`

---

## Phase 5: US3 — Every staff screen opens offline (P1)

**Goal**: Admin, Incharge, Designer, Checker, Camera, Shipment, Shipment pictures read-only offline.
**Independent test**: open each role's pages online, go offline, open each again: data or "Needs internet", never an error page.

- [x] T041 [US3] (menu pages + work-page details for every role; a work page longer than one page keeps its first page) Warm for non-stage roles: work page all rows (fetch next pages if the list is longer than one page), other pages first page (first 50 shown); details of work-page orders + last 50 opened (LRU) — `src/lib/offline/warm.ts`
- [x] T041a [US3] Admin order summary (FR-004a): `GET /api/sync/orders?since=<iso>` (staff Admin only; summary fields only; `updated_at > since`, plus the list of all live codes for removal), Dexie `orders` table, first download in pages of 500 in the background, offline search reads it — `src/app/api/sync/orders/route.ts`, `src/lib/offline/db.ts`, `src/lib/offline/warm.ts`, `src/components/work/WorkList.tsx`
- [x] T042 [US3] "Load more" and search beyond the copy show "Needs internet" offline — `src/components/work/WorkList.tsx`, `src/components/work/ShortfallList.tsx`
- [x] T043 [US3] First use with no copy: calm "Connect once to download your work" fallback page (`/~offline`) — `src/app/~offline/page.tsx`, `src/app/sw.ts`
- [x] T044 [US3] Playwright: each staff role offline → every menu page shows data, 0 error pages (SC-001); text typed in a form survives a background refresh (US3 scenario 5) — `tests/e2e/offline-sync.spec.ts`

---

## Phase 6: US4 — Rare conflicts handled calmly (P2)

**Independent test**: quickstart.md "Conflict checks".

- [x] T045 [US4] Needs-attention texts and the order coming back to the list on a refused group (outbox → visible again) — `src/components/offline/SyncButton.tsx`, `src/components/work/WorkList.tsx`
- [x] T046 [US4] Admin notification for `taken_back` and for refused groups with a lost shortfall ("ask Admin to create it") — `src/app/api/sync/route.ts`, `src/lib/requests/notifications.ts`
- [x] T047 [US4] Playwright: colleague Complete, Packing + shortfall, TP taken back (two contexts) (UI: "moved meanwhile" → needs attention / Send again / Remove; the rules themselves in sync-api.spec. Note: Packing has no Complete button (owner 2026-11-17, Shipment takes packed orders), so FR-026 never triggers from a device) — `tests/e2e/offline-sync.spec.ts`

---

## Phase 7: US5 — Device copy private and correct (P2)

- [x] T048 [US5] Playwright: sign out with waiting items warns; after sign-out/other user no rows of the previous account in caches or Dexie (SC-008); expired session keeps the list and resumes after same-user sign-in — `tests/e2e/offline-sync.spec.ts`
- [x] T049 [P] [US5] Check no password/token/price/phone in cached pages (test greps cached HTML of each page in e2e) — `tests/e2e/offline-sync.spec.ts`

---

## Phase 8: Polish & cross-cutting

- [x] T050 Admin → Users: "Last sync" and refused count per account (FR-030) — `src/app/(staff)/app/administration/actions.ts`, users section
- [x] T051 SW update safety: no `skipWaiting` while items are `sending`; on activate, re-warm pages; drop cached pages whose chunks are gone — `src/app/sw.ts`
- [ ] T052 Measure on SM-T510: device copy size per account (SC-006) and screen open time (SC-005); record in `specs/019-offline-sync/research.md` R10; owner decides 5 MB vs 15 MB
- [x] T053 `offline_op` 90-day cleanup (scheduled route or manual script) — `scripts/cleanup-offline-op.ts`
- [ ] T065 Investigate: T036 sometimes fails inside the full offline suite (order panel offline shows no "Send to Receiving"), passes alone 3/3; the failing run was slow (5.5 min vs 1.7) — `tests/e2e/offline-sync.spec.ts`
- [x] T066 (2026-12-03) "Has anything changed?": `GET /api/sync/read?what=changed` = Postgres's own count of rows added / changed / removed (`pg_stat_user_tables`, sign-in tables and `offline_op` left out; reads do not move it, measured). Same count as the last full save, and that within a day → nothing else asked. Bell (staff): its 5-min check reloads only when the count moved — `src/app/api/sync/read/route.ts`, `src/components/offline/OfflineSession.tsx`, `src/components/ui/NotificationBell.tsx`, `src/lib/offline/db.ts` (`lastStamp`, `lastFullAt`)
- [x] T067 (2026-12-03) Copies 50 per call (`what=details`, 4 at a time on the server, answer cut at 3 MB, the rest next time); every list's first page in one call (`lists`), every shortfall list in one (`sf-lists`); dates kept through JSON (`src/lib/offline/wire.ts`) — `src/lib/offline/details.ts`, `warm-lists.ts`
- [x] T068 (2026-12-03) Forced re-download after 24 h → 7 days (safety net); the version now also has the order's own last change (`updatedAt`), one shared `reqVer` for the page and the background (they disagreed: Date vs text, ".d") — `src/lib/offline/versions.ts`, `details.ts`, `WorkList.tsx`, `ShortfallList.tsx`
- [x] T069 (2026-12-03) Page copies saved only when the count moved (T066) or the app updated (existing); shortfall lists in one call, the server leaves out the ones the account does not have — `OfflineSession.tsx`, `warm-lists.ts`
- [x] T070 (2026-12-03) Incharge + Designer offline: background saving read every page in the open page's role, so from an Incharge page "My tasks" / "To check" / "Submitted by me" were never saved (and the reverse). Now each list, detail and page copy is read in that page's role (`roleOnPage` in `src/lib/domain/nav.ts`; `offlineListPage`, `staffRequestDetail(code, page)`, `moreShortfalls`, `shortfallDetail`; SW sends `x-offline-save` → `src/proxy.ts` renders in the page's role without changing the cookie). "To check" kept whole like the work page; "Submitted by me" first 50 — `src/lib/offline/warm-lists.ts`
- [x] T071 (2026-12-03, owner "site slow") Background saving reads through `GET /api/sync/read` (plain fetch) instead of Server Actions, which run one at a time per page and made every click wait. Same functions and checks; 401/403 stop saving; 404 = drop the device's copy (was kept for ever); answer carries `user`, saved only if the device's account is the same; copies dropped by `seenAt` (last time a list showed them, Dexie v2), not save time — `src/app/api/sync/read/route.ts`, `src/lib/offline/read.ts`, `details.ts`, `db.ts`, `warm-lists.ts`, `WorkList.tsx`, `ShortfallList.tsx`; e2e `tests/e2e/sync-read.spec.ts` (3/3)
- [x] T072 (2026-12-03, owner: Shipment form lost when the internet came back) Serwist's `reloadOnOnline` (default on) reloaded every staff page on "online", throwing away unsaved typing on any page. Off now; `OfflineSession` does `router.refresh()` instead (data fresh, form kept) — `src/components/offline/OfflineProvider.tsx`, `OfflineSession.tsx`; e2e `tests/e2e/online-again.spec.ts` (fails on the old build: 1 reload; run on 3100 after rebuild)
- [x] T073 (2026-12-09, owner) Work-page pictures offline (R11b): `src/lib/offline/picture-urls.ts` (pure), `keepPictures` in `src/lib/offline/pictures.ts` after `warmAllLists`, SW `pictures` cache + cache-first route + `savePictures` in `src/sw/sw.ts`, wiped in `owner.ts`; unit `tests/unit/picture-urls.test.ts`. Device test on 3100 / SM-T510 pending
- [ ] T064 Update the out-of-date e2e files to today's UI (production, customer-edge, customer-signup, admin-catalog, admin-users, article-approval…), owner 2026-12-02: "fix e2e files then test it" — `tests/e2e/*.spec.ts`
- [ ] T063 Final full end-to-end run (owner 2026-12-02: "last me complete ek e2e test"): one Playwright suite that walks every staff role through its offline actions on a production build, then the same by hand on the SM-T510 — `tests/e2e/offline-sync.spec.ts`
- [ ] T054 tsc, lint, `npm test`, `npm run test:e2e`, `npm run build`; update `OFFLINE_SYNC_PLAN.md` status → done; owner "ok" on the real tablet

---

## Phases 9–16: US6 — more actions offline (owner 2026-12-02: "ye bhi kro")

Same recipe for every action, after the MVP is proven on the tablet: (a) add `kind` to `src/lib/offline/schema.ts`
and the contract; (b) `syncOutcome` cases + unit tests; (c) inner `*Tx` form of the server function + call from
`/api/sync`; (d) device: pure pre-check, queue, optimistic UI; (e) Playwright offline test. Detailed tasks are
written at the start of each phase (re-run `/sp.tasks` for that phase).

- [ ] T055 [US6] Phase 9 — Designer: Submit (`runStaffAction` submit), ask confirmation (`raiseConfirmation`, pieces/whole; whole blocks Submit locally), revision draft text (`saveRevisionDraft` without files) — `src/app/(staff)/app/work-actions.ts`, `src/lib/requests/confirmations.ts`, `src/lib/requests/workflow.ts`
- [~] T056 [US6] (Checked / back via staff_action done 2026-12-02; confirmation checks pending) Phase 10 — Checker: Checked / Send to Incharge (`moveConfirmation`, `moveShortfall` checked) — `src/lib/requests/confirmations.ts`, `src/lib/requests/shortfalls.ts`
- [~] T057 [US6] (Assign / Send on / produce done via staff_action 2026-12-02; confirmations pending) Phase 11 — Incharge: Assign (`assignArticles`), Send on (`runStaffAction`), confirmations pass up / pass down / reask (`moveConfirmation`) — `src/app/(staff)/app/work-actions.ts`, `src/lib/requests/confirmations.ts`
- [~] T058 [US6] (2026-12-02: all workflow moves via runStaffAction work offline as `staff_action` — Admin forward/assign/approve/back/release, Incharge assign/produce/back/tp moves, Checker checked/back, Camera/test print moves without files; files and confirmations/change decisions still online) Phase 12 — Admin work actions: `reviewArticles`, forward, `decideChangeRequest`, `reopenForCustomer`, `changeDeadlineAction`, `cancelHeldPart`, `decideTestPrintChangeAction`; confirmations: answer / pass down (`moveConfirmation`), ask customer (`askCustomer`, email sent after sync), record customer answer (`replyConfirmation`); confirmation moved/answered by someone else meanwhile → already_done + bell — `src/app/(staff)/app/work-actions.ts`, `src/lib/requests/confirmations.ts`
- [ ] T059 [US6] Phase 13 — Fabric use (`fetchSizes`) and Shipment (`saveShipment`, `dispatchPacked`, `addCourier`; group = whole shipment) — `src/app/(staff)/app/fabric-use-actions.ts`, `src/app/(staff)/app/shipment-actions.ts`
- [ ] T060 [US6] Phase 14 — Chat: `sendStaffMessage`, `sendCustomerMessage`, `replyConfirmationAction` queued in order (text only) — `src/app/(staff)/app/work-actions.ts`, `src/app/(staff)/app/confirmation-actions.ts`
- [ ] T061 [US6] Phase 15 — Uploads: Dexie `files` table (blobs, size limit + compress pictures), sender uploads first then sends the action that uses them in the same group; office-share writes go when the LAN share is reachable — `src/lib/offline/db.ts`, `src/lib/offline/runner.ts`, `src/lib/storage/`
- [ ] T062 [US6] Phase 16 — New order offline (`adminSubmitOrder`): "New order · code after sync", files via T061 — `src/app/(staff)/app/new-order/actions.ts`, `src/lib/requests/create-order.ts`

Stays online only: Administration settings.

## Dependencies
- Setup (T001–T002) → Foundational (T003–T024) → US1 (T025–T036) → US2, US3 (parallel) → US4, US5 → Polish.
- Inside Foundational: T003→T004; T007→T008; T009→T010; T012–T015 before T017–T018; T020–T021 before T022–T024.
- US2 needs only Foundational + T037–T039 (it can ship before US1 as an online Sync button).

## Parallel examples
- Foundational: T003, T005, T006, T007, T009, T020, T021 together; then T008, T010, T011.
- US1: T026 and T035 alongside T025.
- US2 and US3 phases can run side by side after US1.

## Implementation strategy
1. MVP = Setup + Foundational + US1 (production floor offline). Try on the real tablet before going on.
2. Then US2 (all staff button), US3 (all screens read-only), US4/US5 hardening, Polish.
3. Each phase ends green (tests + build) and is shippable on its own.
