# J&S Production Status Portal: Spec-Kit Plus commands

Copy-paste prompts for building the app with Panaversity **Spec-Kit Plus** (`/sp.*` commands) in Claude Code.

Source of truth: `SESSION_HISTORY_AND_SPEC.md` + `prototype/prototype.html`.
Rule: **the app must look and work exactly like the prototype.** If spec and prototype disagree on a visual detail, the prototype wins.

---

## 0. Setup (one time)

Ho chuka hai: Spec-Kit Plus `D:\ProductionSatus` mein hi init hai (`.claude/commands`, `.specify`, `CLAUDE.md`). Spec, prototype aur template project ke root par hain, kuch copy nahi karna.

```powershell
cd D:\ProductionSatus
claude
```

> `init` ke baad `.claude/commands/` folder check karo. Wahan jo `sp.*` files hain, wahi commands available hain (version ke hisaab se list thori alag ho sakti hai).

### Master prompt (Claude khud ek ek command chalaye)

```text
Read SPECKIT_COMMANDS.md, SESSION_HISTORY_AND_SPEC.md and prototype/prototype.html fully.
Then run the Spec-Kit Plus commands from SPECKIT_COMMANDS.md one by one, in order, using the exact prompt text written there:
1. /sp.constitution (once)
2. For each feature 001 → 010: /sp.specify → /sp.clarify → /sp.plan → /sp.adr (where listed) → /sp.tasks → /sp.analyze → /sp.implement → /sp.phr → commit.
Rules:
- At /sp.clarify, ask me the questions and wait for my answers before continuing.
- If /sp.analyze finds CRITICAL issues, fix them before /sp.implement.
- After each feature, run the tests, show me what was built, and wait for my "ok" before starting the next feature.
- The UI must match the prototype exactly, except for the demo-only controls (Customer/Internal toggle, "Signed in as (demo)" dropdown, Reset demo), which must not be built.
Start now with /sp.constitution.
```

### Saari commands (order of use)

| # | Command | Kaam |
|---|---|---|
| 1 | `/sp.constitution` | Project ke non-negotiable rules (ek baar) |
| 2 | `/sp.specify` | Ek feature ki spec: WHAT + WHY (tech nahi) |
| 3 | `/sp.clarify` | Spec ke ambiguities / open questions poochta hai |
| 4 | `/sp.plan` | Tech plan: stack, data model, contracts, architecture |
| 5 | `/sp.adr` | Bade architecture faislon ka record (Spec-Kit Plus extra) |
| 6 | `/sp.tasks` | Plan ko chhote, ordered, testable tasks mein todta hai |
| 7 | `/sp.analyze` | Spec ↔ plan ↔ tasks consistency check (implement se pehle) |
| 8 | `/sp.checklist` | Quality checklist (UI, security, a11y…) — optional |
| 9 | `/sp.implement` | Tasks ko code mein implement karta hai |
| 10 | `/sp.phr` | Prompt History Record: is session ke prompts save (Spec-Kit Plus extra) |
| 11 | `/sp.git.commit_pr` | Commit + PR (agar aapke version mein hai) |

**Har feature ka loop:** `/sp.specify → /sp.clarify → /sp.plan → (/sp.adr) → /sp.tasks → /sp.analyze → /sp.implement → /sp.phr → commit`

Features is order mein banao (spec §12 build order):

| Feature | Naam |
|---|---|
| 001 | Foundation: project, theme, auth, roles, departments, app shells |
| 002 | Administration (admin sidebar): user accounts, categories, routes, size charts |
| 003 | Customer mockup request wizard |
| 004 | Internal mockup workflow + customer approval |
| 005 | Customer order request wizard + Excel sheet |
| 006 | Internal order (Filing) workflow + routing + Excel export |
| 007 | Production stages and queues |
| 008 | Shortfall (rework) system |
| 009 | Notifications + customer order status + inbox/overview |
| 010 | Offline mode + auto-sync (PWA) |

---

## 1. `/sp.constitution` (sirf ek baar)

```text
/sp.constitution Create the constitution for the "J&S Sportswear Production Status Portal".

Read SESSION_HISTORY_AND_SPEC.md and open prototype/prototype.html before writing.

Principles (non-negotiable):
1. Prototype fidelity: the app must look and work EXACTLY like prototype/prototype.html — same screens, labels, wording, flows, theme and layout. When the spec and the prototype disagree on a visual detail, the prototype wins. No reinterpretation or "improvements" without approval.
2. Brand: J&S theme tokens from the prototype (:root CSS variables) — orange→yellow gradient #F39A0E→#FFC72C, near-black #231F20, dark mode supported. Fonts: Barlow Condensed (uppercase headings), IBM Plex Sans (body), IBM Plex Mono (codes/numbers).
3. Data isolation and security: a customer only ever sees rows with their own customerId. Staff access is guarded by role AND department on the server (never only in the UI). Mockup and Filing are separate departments; neither sees the other's requests or people. Only Admin sees everything.
4. Workflow integrity: request/shortfall state changes go only through pure, unit-tested domain functions in lib/domain (state machine, nextStage, canDispatch, routeOf, pieceGroups, tryMerge, size normalization, sheet header parsing). Every state change writes a history row (from, to, action, note, rev, actor).
5. Send-back rule: every action that sends something backwards requires a note, increments `backs`, and is shown as a red history row. Forward actions take an optional note.
6. Locked submissions: customer requests are locked after submit; changes go through messages.
7. Test-first for domain logic: Vitest unit tests for lib/domain before/with implementation; Playwright for the main flows (mockup flow, order flow, production, shortfall).
8. Type safety: TypeScript strict, zod schemas shared between client and server, Drizzle typed queries. No `any` in domain code.
9. Simplicity: single Next.js project, Server Actions / route handlers, no microservices. Build only what the spec asks for.
10. Every status change notifies the customer (email + in-portal bell).
11. Real users, not a demo: the prototype's demo-only controls are NOT built — no "Customer / Internal" toggle, no "Signed in as (demo)" role dropdown, no "Reset demo" button, no fake browser chrome/URL bar, no hardcoded demo names (Ali, Sara, Imran…). Every person logs in with their own account; the sidebar shows only the pages of the logged-in user's role/department. Customers get the customer portal, staff get the staff app.
12. Admin manages all accounts from an "Administration" section in the admin sidebar (staff users with role + department/stage, customer accounts, activate/deactivate, reset password). Only Admin can access it.

Tech constraints: Next.js 16 App Router + TypeScript (frontend and backend in the same app: Server Actions + route handlers), Tailwind CSS, Neon Postgres + Drizzle ORM/drizzle-kit (source of truth for all data), Better Auth (Google + email/password, email verification, account linking, roles), Firebase Firestore only as a refetch signal for the bell and sidebar counts (no data and no users in Firestore, same pattern as D:\EuropeanSports), email notifications via Resend, zod, app and API deployed on Vercel; file storage is split by who needs the file: customer uploads AND mockup designer images (the customer must see them) go to Cloudinary (later Cloudflare R2); Filing Designer print files, zips and shortfall fix files go ONLY to the office file share \\srv-1\F\JNS Portal (Windows SMB share on the office LAN), written directly by the staff browser with the File System Access API, so these bytes never pass through Vercel or the cloud. Both sit behind a provider-agnostic lib/storage interface, so switching provider = one new adapter + env change, no changes in features or DB; routing (scope → provider) lives in one file lib/storage/routing.ts; Cloudinary layout: customers/<customer-folder>/<request code>/{designs,items,mockups,replies}, plus settings/ for admin files; office share layout: JNS Portal/<Mockup Incharge | Filing Incharge>/<Designer>/<Customer>/<request code> - <title>/ (details.xlsx, order-sheet.xlsx, customer-files/, mockup-rev-N/ or print-files-rev-N/, sent-to-customer/, shortfalls/SF-xxx/); browser uploads directly to the provider with server-signed params (Vercel never carries file bytes); DB stores only provider + key + metadata; downloads only via signed, expiring URLs issued by Next.js after a customerId/role/department check, exceljs (server) + SheetJS/exceljs (browser parse), Dexie + Serwist for offline, Vitest + Playwright, Vercel hosting for the app, Neon for data, Cloudinary for files (R2-ready). Offline-first: Dexie + Serwist, auto-sync when back online.

Communication: the owner writes in Roman Urdu; UI text stays in English exactly as in the prototype (order sheet READ ME stays Roman Urdu).
```

---

## 2. Feature 001: Foundation

```text
/sp.specify Foundation of the J&S Production Status Portal: authentication, roles, departments and the two app shells.

Read SESSION_HISTORY_AND_SPEC.md §1, §2, §3 and match the prototype's login screen, customer portal layout and staff app layout.

- Customers sign up/log in with Google or email+password (email verification required). Same email via Google and password = one user (account linking). One account per customer (club/company).
- Roles: Customer, Admin, Mockup Incharge, Mockup Designer, Filing Incharge, Filing Designer, Printing, Transfer, Cutting, Stitching, Finishing, Packing. Incharge/Designer belong to a department: Mockup or Filing.
- Department isolation exactly as §2.
- Customer portal shell: logo, left tab list (Mockup request · Order request · Order status · Price list · Sizing specs · Invoices · Terms & conditions), notification bell top right.
- Staff app shell: dark left sidebar with logo, signed-in role, nav items with counts, and Production with indented stage sub-items; content area on the light background.
- Shared UI building blocks from the prototype: buttons (gradient primary), pills, tables in AppSheet style (no images, green order codes), right-side detail panel with ‹ › ⤢ ✕ and Esc, filter chips (All / Mockups / Orders), search box, "● Now with …" status line, toast.
- Staff log in with role-based access; each role lands on its own default page.
- Demo-only prototype controls are NOT built: no Customer/Internal toggle, no "Signed in as (demo)" role dropdown, no Reset demo, no fake browser chrome. The sidebar is built from the logged-in user's role/department; the sidebar shows the user's name and role instead of the role dropdown, plus a Logout button.
- First Admin account is created by a seed script; all other staff accounts are created by Admin (feature 002).
```

```text
/sp.clarify
```
> Clarify mein yeh bhi poochna/batana: PIN login for shared factory devices abhi chahiye ya feature 010 mein?

```text
/sp.plan Next.js 16 App Router + TypeScript strict + Tailwind CSS (theme tokens copied from the prototype :root variables, dark mode via prefers-color-scheme and data-theme). Fonts via next/font (Barlow Condensed, IBM Plex Sans, IBM Plex Mono). Neon Postgres + Drizzle ORM + drizzle-kit migrations. Better Auth with Drizzle adapter: Google + email/password, email verification, account linking, custom user fields `role` and `department`. Route groups: (portal) for customers, (staff) for internal, (auth) for login. Middleware + server-side guards (requireRole, requireDepartment) — every query scoped by customerId or role/department. Shared UI components in components/ui mirroring prototype classes (DataTable, DetailPanel, StatusLine, FilterChips, SearchBox, Pill, Toast, Sidebar). zod for env and inputs. Vitest + Playwright set up from day one. Deploy target: Vercel (app) + Neon (DB). Files: lib/storage with interface StorageProvider { createUpload(key, mime, maxBytes) → signed direct-upload params; getDownloadUrl(key, expiresIn); delete(key); } and CloudinaryProvider now (resource_type auto/raw so zip/pdf/ai work, signed uploads, authenticated/private delivery). STORAGE_PROVIDER env selects the adapter; an R2Provider (S3 API presigned PUT/GET) can be added later without touching features. Keys are built only by lib/storage/keys.ts (customers/<customer-folder>/<request code>/<scope>/<file>); the asset table stores provider + key, never provider URLs. Per-file size limit enforced in createUpload (configurable, target 100 MB; Cloudinary plan limit applies for now). Add a ShareProvider (client-side, Chrome/Edge): staff picks the folder \srv-1\F\JNS Portal once per laptop via showDirectoryPicker (handle saved in IndexedDB; the per-session re-permission prompt is handled with a clear banner), then files are written/read directly in the request folder. Office share folder layout (built only by lib/storage/share-paths.ts): JNS Portal/<Mockup Incharge | Filing Incharge>/<Designer name>/<Customer name>/<request code> - <title>/ containing: details.xlsx (request info: customer, contact, type, parent mockup, needed-by, categories, fabric, sizes, notes, history) refreshed on every change; order-sheet.xlsx (orders); customer-files/ (copies of the customer's Cloudinary uploads, pulled down by the staff browser); mockup-rev-N/ or print-files-rev-N/ (every revision the designer submitted); sent-to-customer/ (the exact mockup files Admin sent, for mockups); shortfalls/SF-xxx/ (fix files). Mockup images go to Cloudinary (customer view) AND a copy to this folder. If the designer is reassigned, the request folder moves to the new designer's folder. Folder/file names sanitized for Windows.  asset row stores provider='share' + relative path; files are shown from the share via the handle (blob URL). If the share is not reachable (outside office / not connected), show 'Office file server not connected' and queue uploads in the offline outbox. Routing table lib/storage/routing.ts: customer files → cloudinary (+ copy to share); mockup images → cloudinary + share; print files, zips, shortfall fixes → share only. Include a one-off migration script outline (copy all keys from Cloudinary to R2 and flip asset.provider). Include the full data model from spec §9 in data-model.md (tables may be created incrementally per feature).
```

```text
/sp.adr Better Auth with role + department fields on user (vs organization plugin) and server-side scoping strategy
```

```text
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 3. Feature 002: Administration

```text
/sp.specify "Administration" section in the Admin sidebar of the J&S portal (only Admin can see or open it). Same staff-app look as the prototype (tables + right-side detail panel).

- Users (staff accounts): table of all staff with name, email, role, department/stage, status. Admin can create a user (name, email, temporary password or invite link, role: Admin / Mockup Incharge / Mockup Designer / Filing Incharge / Filing Designer / Printing / Transfer / Cutting / Stitching / Finishing / Packing), edit role/department, deactivate/activate, reset password. These users replace the prototype's demo names and appear in assign-designer lists and shortfall "person" chips of their department.
- Safety: the last active Admin can never be deleted, disabled or lose the Admin role (lib/domain/auth-rules.ts canRemoveAdmin); if no active Admin is left, `npm run seed:admin` can create one again.
- Customers: list of customer accounts (club name, email, sign-up method, requests count), view details, deactivate/activate.
- Categories (admin-managed list): name, active, sort order, default route (Printing or Straight to Cutting). Seed: Jersey, Tank Top, Hoodie, Shorts, Tracksuit, Polo, Jacket, Compression Shirt, Socks. Default routes per spec §6.2 (confirm in clarify).
- Fabric options list used in the order wizard.
- Size charts: admin uploads files (Standard Regular fit, Standard Slim fit, Youth sizes…) shown in the customer "Sizing specs" tab; "Talk to admin" if none fits.
- Price list and Terms & conditions content (with T&C version stored on each submission).
Only Admin can access these pages.
```

```text
/sp.clarify
/sp.plan Drizzle tables: category, fabric, size_chart, setting/content, plus staff management on Better Auth user table. Server Actions with zod validation, admin-only guard. Size chart files uploaded through lib/storage under settings/size-charts/.
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 4. Feature 003: Customer mockup request wizard

```text
/sp.specify Customer mockup request wizard exactly as spec §4.1 and the prototype "Mockup request" tab.

3 steps with stepper:
1. Details: request title, "Overall notes (Optional)". No global reference files.
2. Designs & categories: designs named Design 1, Design 2… each holding multiple files (any type, up to 100 MB each). "+ Category" adds a category from the admin list; each category card has a Design dropdown with thumbnail, "Notes (Optional)", optional category-only files. Same design reusable across categories. No Duplicate button. NO fabric, colors or sizing.
3. Review: summary, lock warning, T&C checkbox, Submit.
Validation: at least one category; at least one design file OR overall notes.
After submit: request gets code MR-xxxx, is locked, goes to Admin inbox, history row "Customer → Admin · Submitted". Customer sees it in their list with stage "Received".
```

```text
/sp.clarify
/sp.plan Tables: request, design, request_item, asset, history (spec §9). Browser asks Next.js for a signed upload token, then uploads directly to the storage provider (Cloudinary now; progress bar) under customers/<customer-folder>/<request code>/designs|items/ (100 MB, all file types, upload progress bar); asset row stores the relative storage path, name, mime, size. Wizard state client-side (React state + zod per step), single submit transaction. Code generator MR-#### with a Postgres sequence.
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 5. Feature 004: Mockup workflow (internal) + customer approval

```text
/sp.specify Internal mockup workflow and customer approval exactly as spec §5, §8 and the prototype Internal view (roles Admin, Mockup Incharge, Mockup Designer).

- State machine: admin → incharge → designer → incharge → admin → client → done; client → admin (changes); admin → client_q → admin (question). Reverse moves are send-backs.
- Actions per holder exactly as the §5 table (Send to Mockup Incharge, Ask customer, Assign to designer, Approve · send to Admin, Back to Designer/Admin/Incharge, Send mockup to customer…).
- Designer uploads multiple images or a zip and submits Rev N (rev++).
- Send-backs require a note, backs++, red history row.
- Detail panel order exactly as §1 (latest note, front files, fields, items, order sheet, customer files collapsed, "Your action" box, history collapsed).
- Lists per role: tables with filter chips + search, "Now with …" status line.
- Customer: gallery of designer images, Approve or Request changes (comment required). Changes go back to Admin inbox counted as customer change. Approved mockups become available for orders.
- Message admin from a locked request; Admin replies.
- Mockup Incharge only sees mockups and mockup designers.
```

```text
/sp.clarify
/sp.plan Pure domain module lib/domain/request-machine.ts (transitions, allowed actions per role/holder, send-back rules) with Vitest tests first. Tables: revision, message, history. Server Actions call the domain machine then persist in one transaction. Department-scoped queries.
/sp.adr Request state machine as pure functions with `at` column (vs workflow engine / xstate)
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 6. Feature 005: Customer order request wizard + Excel

```text
/sp.specify Customer order request wizard exactly as spec §4.2, §6.4 and the prototype "Order request" tab.

4 steps:
1. Order type: two big cards — New order (any approved mockup, including ones already used) / Add-on (only designs from dispatched orders, shown as "Delivered in OR-xxxx").
2. Choose mockups: gallery cards with designer images per category, code, title, categories; multi-select.
3. Fabric & order sheet per selected mockup: fabric per category (no colors). Order sheet mode: Download template (Standard_Order_Template.xlsx), Upload Excel parsed in the browser → total pieces, size chips (S 2 · M 4), collapsible row preview, Replace/Remove. "Sizes only" mode: one quantity per size. Needed by (Optional), Notes (Optional).
4. Review: type, fabric and pieces per mockup, size chips, sheet file name, T&C, Submit.
Sheet parsing rules exactly as §6.4 (find Size header row, normalize headers and sizes, ignore Sr No, bare Name/Number rules, all values as strings so "07" stays).
Order stores kind, parent mockup codes, fabric/sizes per item, parsed rows, needed-by. Code OR-xxxx, locked, to Admin inbox.
```

```text
/sp.clarify
```
> Yahan §11 Q4 ka jawab do: ek sheet poore mockup ke liye (har row = har category ka ek piece) ya har category ki alag sheet.

```text
/sp.plan lib/domain/sheet.ts (parseHeaders, normalizeSize, rowsToSizes) with Vitest tests using Standard_Order_Template.xlsx. Browser parsing with SheetJS (or exceljs) reading every cell as text. Template served from /public. Tables: order_sheet, order_sheet_row, request_item.sizes jsonb. zod schema for parsed rows shared with the server, server re-validates.
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 7. Feature 006: Order (Filing) workflow + routing + Excel export

```text
/sp.specify Internal order workflow exactly as spec §6.1, §6.2, §6.4 (staff download) and the prototype (Admin, Filing Incharge, Filing Designer).

- Admin → Filing Incharge → assign Filing Designer → designer uploads print files (multiple images/zip), submits Rev N → Incharge.
- New order's first visit at the Incharge has NO production button; it must go to a designer first.
- Add-on first visit: green box "Add-on · print files already made" with previous dispatched order's print files, routes, and "✓ Reuse files · send to production"; below, "or make new files" to assign a designer.
- After a print file: per-article route line [Printing] [Straight to Cutting] pre-filled from category defaults; "✓ Approve · send to production" (primary); Send to Admin (query); ↩ Back to Designer.
- Mixed routes: order goes to Printing, plain articles appear in Cutting's "Straight to cutting" box; all plain → straight to Cutting. Route column per item; history notes the routes.
- Design queries: Designer → Incharge → Admin → Customer (Admin edits note, sends with order ref); customer reply back to Admin inbox; "Reply needed" status.
- Admin "Release to production" with the same route box (confirm in clarify).
- "⬇ Download Excel" for Admin, Filing Incharge, Filing Designer: Orders sheet (title + 18 columns + extra customer columns), Order info sheet, Colors sheet; all strings.
- Filing Incharge sees only orders + filing designers.
```

```text
/sp.clarify
```
> §11 Q1 (default routes) aur Q2 (Admin release path rahe ya nahi) ka jawab yahan do.

```text
/sp.plan Extend lib/domain/request-machine.ts for orders + lib/domain/route.ts (routeOf, initial production stage, straight-to-cutting items) with tests. Excel export via exceljs in a route handler (GET /api/orders/[code]/excel), role-guarded. Add-on reuse copies print_rev asset references from the parent dispatched order.
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 8. Feature 007: Production stages

```text
/sp.specify Production stages exactly as spec §6.3 and the prototype production roles and Admin Production board.

- Stages: Printing → Transfer → Cutting → Stitching → Finishing → Packing → Dispatched.
- Arriving at a stage means work started; no Start button anywhere.
- Each stage: "Complete · send to {next}" (Packing: "Complete · mark dispatched") and "⚠ Report shortfall" (feature 008).
- Each production role: their stage queue, Shortfalls tab, Completed list. Cutting also shows the "Straight to cutting" box.
- In production the detail panel shows only print files, not the mockup.
- Packing cannot dispatch while the order has open shortfalls.
- Admin: Production board of all stages (6 columns) + sidebar sub-items per stage with counts and own lists.
- Every stage change notifies the customer.
```

```text
/sp.clarify
```
> §11 Q3: production mein poora order wapas bhejne ka option chahiye ya nahi.

```text
/sp.plan lib/domain/production.ts (nextStage, canDispatch) with tests. Stage-guarded Server Actions; queues are scoped queries by `at`. Optimistic UI with revalidatePath.
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 9. Feature 008: Shortfall (rework) system

```text
/sp.specify Shortfall system exactly as spec §7 and the prototype "Report shortfall" form and Shortfalls tabs.

Report form (4 steps, each unlocks after the previous, green ✓ when done):
1. Whose mistake? department chips (Designing, Printing, Transfer, Cutting, Stitching, Finishing) then person chips (Optional).
2. Which piece? article chips (if >1), size chips with counts from the order sheet, part chips Front · Back · Sleeve · Neck.
3. Select pieces filtered by size+part from the sheet (Front: Front Name · Number · Logo; Back: Back Name · Number; Sleeve/Neck: player name · number). Duplicates shown once with ×N and quantity input. Multi-select. No personalization → quantity box.
4. Send to redo: department (default = mistake dept if at/before current stage; options Designing + stages up to current). Note (Optional).
Red summary line; Create shortfall disabled until complete.

Movement: own code SF-001…, Complete → next stage. Designing shortfall: Filing Incharge (order's designer preselected) → Filing Designer "File fixed · send to Incharge" → Incharge Approve · send to Printing / Back to Designer.
Auto-merge both directions when shortfall and order are at the same stage; both histories record "Shortfall SF-xxx merged · N pcs back in the order". Order never waits; only dispatch is blocked.
Where shown: Admin Shortfalls page (Mistakes by department + By person bars, table with Open/Merged/All filters and columns per §7.3, side panel with history), production roles Shortfalls tab, Filing Incharge Shortfalls tab, Filing Designer "Shortfall fixes" tab, order detail Shortfalls field + table, orders list Shortfalls column.
```

```text
/sp.clarify
/sp.plan lib/domain/shortfall.ts (pieceGroups(sheetRows, size, part), redoOptions, tryMerge(shortfall, order)) with Vitest tests first. Tables shortfall, shortfall_piece, shortfall_history. Merge check runs inside the same transaction as every order or shortfall stage move. Charts with recharts.
/sp.adr Shortfall merge strategy (check on every move in the same transaction)
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 10. Feature 009: Notifications, order status, Inbox & Overview

```text
/sp.specify Notifications, customer order status and admin dashboards exactly as spec §4.3, §8 and the prototype.

- Every status change: email + in-portal bell (unread highlight, click opens the request).
- Customer Order status tab: list + detail with timeline and progress bar (Received → Filing → Printing → Transfer → Cutting → Stitching → Finishing → Packing → Dispatched; mockups: Received / Mockup design / Awaiting your approval / Approved); "Reply needed" with reply box + file attach.
- Admin Overview: tiles (Inbox, Mockup team, Filing team, With customers, In production, Done), pipeline bar per holder/stage, recent activity.
- Admin Inbox with reason labels: New request · Ready for review · Rev N · Sent back by X · Customer wants changes · Customer replied · Customer message.
- With customers page.
```

```text
/sp.clarify
```
> §11 Q5: priority (Normal/Urgent) aur deadline grouping chahiye?

```text
/sp.plan notification table in Neon is the only source of truth. Firestore is used ONLY as a "something changed, go refetch" signal, same pattern as D:\EuropeanSports (backend/src/utils/firestore_signals.py, frontend lib/firebase.ts, ShopOrdersUnseenBadge.tsx): after the DB transaction commits, the server best-effort sets signals/{signalId} = {ts: serverTimestamp} (never fails the request); signal docs carry no data, no user info. Signal ids per user (bell) and per queue/role (sidebar counts). Client: onSnapshot on the signal doc → refetch count/list from our own API (Neon), plus a slow poll as fallback. Firestore rules: signals/* read: true, write: false (server writes via Admin SDK). No Firebase Auth, no users in Firestore. Email via Resend sent after commit. Customer stage derived from `at` with a pure function (lib/domain/customer-stage.ts) + tests.
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## 11. Feature 010: Offline mode + auto-sync

```text
/sp.specify Offline mode with automatic sync, for all users (customers and staff), installable as a PWA.
- When the internet drops, the app keeps working: already-loaded lists, details and images open from cache; an "Offline · N changes waiting to sync" bar shows at the top.
- Actions done offline (Complete stage, Report shortfall, forward/send back with note, approve, messages, wizard submit) are saved on the device and sent automatically, in order, the moment the internet returns — no button needed. Files picked offline (designs, mockups, print files, replies) are kept on the device and uploaded automatically too.
- Customer wizard drafts are saved on the device, so nothing is lost on refresh or disconnect.
- If the server rejects a queued action (e.g. someone else already moved the order), the user sees a clear message for that item; nothing is lost silently.
- PIN login for shared factory devices.
/sp.clarify
/sp.plan Serwist service worker (app shell + cached API GETs + images), Dexie (IndexedDB) tables: outbox (actions with client-generated UUID, created order, retries), pendingFiles (Blobs), drafts, cached lists. Sync engine runs on the "online" event, on app start and with Background Sync where supported; replays the outbox in order, uploads pendingFiles through lib/storage with fresh signed upload params, then refetches. All server actions idempotent by client UUID (unique key in Neon). Conflict rule: server state machine wins, rejected items shown in a "Sync issues" list. Vitest for the sync engine, Playwright offline tests (context.setOffline).
/sp.tasks
/sp.analyze
/sp.implement
/sp.phr
```

---

## Optional / har waqt

```text
/sp.checklist UI fidelity against prototype/prototype.html (labels, order of detail panel sections, colors, dark mode, mobile widths)
/sp.checklist Security: customer scoping, role + department guards on every server action and route handler
/sp.analyze            # kisi bhi waqt spec/plan/tasks mismatch check
/sp.adr <decision>     # koi bhi bada faisla
/sp.phr                # session ke end par
```

## Open questions to answer during `/sp.clarify` (spec §11)

1. Kaun si categories seedha Cutting mein? (prototype: Shorts, Socks, Jacket) → feature 002/006
2. Admin "Release to production" path rahe? → feature 006
3. Production mein whole-order send-back chahiye? → feature 007
4. Order sheet: ek sheet poore mockup ki ya har category ki alag? → feature 005
5. Priority / deadline grouping? → feature 009
6. Har department ke asal users? → feature 002
