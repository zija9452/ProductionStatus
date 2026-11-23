# Tasks: Foundation — Accounts, Roles, Departments and App Shells

**Input**: Design documents from `/specs/001-foundation-auth-shells/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/auth-and-access.md, quickstart.md

**Tests**: Per the constitution (Principle VII), Vitest tests for `src/lib/domain` are written first and
must fail before implementation; Playwright covers the login and access flows.

**Organization**: grouped by user story (spec.md) so each story can be built and tested on its own.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: can run in parallel (different files, no dependency on unfinished tasks)
- **[Story]**: US1 customer account · US2 staff workspace · US3 UI blocks · US4 first Admin

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: project initialization

- [X] T001 Scaffold Next.js 16 app at repo root with npm, TypeScript strict, App Router, `src/` dir, ESLint (`package.json`, `tsconfig.json`, `next.config.ts`, `src/app/`) without touching `SESSION_HISTORY_AND_SPEC.md`, `prototype/`, `specs/`, `history/`, `.specify/`
- [X] T002 [P] Install and configure Tailwind CSS v4 (`postcss.config.mjs`, `src/app/globals.css` with `@import "tailwindcss"`)
- [X] T003 [P] Add zod-validated environment loader for DATABASE_URL, BETTER_AUTH_SECRET, BETTER_AUTH_URL, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, RESEND_API_KEY, EMAIL_FROM in `src/lib/env.ts` and `.env.example`
- [X] T004 [P] Configure Vitest (`vitest.config.ts`, script `npm test`, folder `tests/unit/`)
- [X] T005 [P] Configure Playwright (`playwright.config.ts`, script `npm run test:e2e`, folder `tests/e2e/`, webServer `npm run dev`)
- [X] T006 [P] Copy `prototype/logo.png` to `public/logo.png`; add `.gitignore` entries (`.env*.local`, `.next`, `node_modules`, `playwright-report`)
- [X] T007 Configure Drizzle + Neon client in `src/lib/db/client.ts` and `drizzle.config.ts`; scripts `db:generate`, `db:migrate` in `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: theme, domain rules, schema and auth core needed by every story

**⚠️ CRITICAL**: no user story work until this phase is complete

- [X] T008 Port prototype `:root` tokens (light, `prefers-color-scheme: dark` guarded by `:root:not([data-theme="light"])`, `[data-theme="dark"]`) and base element styles from `prototype/prototype.html` into `src/app/globals.css`, expose colors/fonts to Tailwind via `@theme`
- [X] T009 Load fonts with `next/font/google` (Barlow Condensed 600/700/800, IBM Plex Sans 400/500/600, IBM Plex Mono 500) as CSS variables `--display`, `--body`, `--mono` in `src/app/layout.tsx`
- [X] T010 [P] Write failing Vitest tests for role validation (single role, allowed `{incharge, designer}` same department, rejected combos, department required/forbidden, customer kind rules) in `tests/unit/roles.test.ts`
- [X] T011 [P] Write failing Vitest tests for `navFor(role, department)` and `defaultPage(role, department)` matching contracts table (labels and order from prototype `navFor`) in `tests/unit/nav.test.ts`
- [X] T012 [P] Write failing Vitest tests for the access matrix `canAccess(user, activeRole, path)` covering all 12 roles + double role, mockup/filing isolation, customer vs staff areas in `tests/unit/access.test.ts`
- [X] T013 [P] Write failing Vitest tests for phone normalization (E.164, default +92, invalid input) in `tests/unit/phone.test.ts`
- [X] T014 Implement role types and `validateRoles` in `src/lib/domain/roles.ts` (make T010 pass)
- [X] T015 Implement `navFor` and `defaultPage` with prototype labels (Overview, Inbox, Mockups, Orders, Shortfalls, With customers, Production + stage sub-items, Administration; Waiting for me, Designers, All mockup work/All filing work; My tasks, Shortfall fixes, Submitted by me; "<Stage> queue", Shortfalls, Completed) in `src/lib/domain/nav.ts` (make T011 pass)
- [X] T016 Implement `canAccess` in `src/lib/domain/access.ts` (make T012 pass)
- [X] T017 [P] Implement `normalizePhone` with libphonenumber-js in `src/lib/domain/phone.ts` (make T013 pass)
- [X] T018 Define Drizzle schema for Better Auth tables (user with additional fields kind, roles[], department, status, mustChangePassword, username, displayUsername; session; account; verification; rateLimit) and enums in `src/lib/db/schema/auth.ts`
- [X] T019 [P] Define `customer` table (userId unique FK, clubName, phone, folderSlug unique, timestamps) in `src/lib/db/schema/customer.ts`; export all schema from `src/lib/db/schema/index.ts`
- [X] T020 Generate and apply the first migration in `drizzle/` (`npm run db:generate && npm run db:migrate`)
- [X] T021 Configure Better Auth server in `src/lib/auth/auth.ts`: Drizzle adapter, emailAndPassword (requireEmailVerification, min length 8), Google provider, username plugin, account linking (trustedProviders google), additionalFields, rate limit (database storage, sign-in rule 5 per 15 min), session expiry by kind (customer 30 d, staff 12 h) via hook
- [X] T022 Add separation hooks in `src/lib/auth/auth.ts`: refuse email sign-in/sign-up for staff accounts or staff emails, refuse username sign-in for customers, never create/link staff via Google, never link a Google account whose email is not verified by Google, refuse disabled users
- [X] T023 [P] Mount Better Auth handler in `src/app/api/auth/[...all]/route.ts` and create client in `src/lib/auth/auth-client.ts` (usernameClient plugin)
- [X] T024 [P] Implement Resend email senders (verification, reset password; J&S branded HTML) in `src/lib/auth/emails.ts` and wire into `src/lib/auth/auth.ts`
- [X] T025 Implement server guards `requireUser`, `requireCustomer`, `requireStaff(roles?, department?)`, `getActiveRole` (signed `jns_active_role` cookie validated against `user.roles`, user row loaded per request) in `src/lib/auth/guards.ts`
- [X] T026 Implement `src/proxy.ts`: redirect unauthenticated `/portal/*` to `/login` and `/app/*` to `/staff/login`; no authorization logic
- [X] T027 [P] Create base UI primitives ported from prototype CSS: Button (default, primary gradient, ok, ghost, small), Field/Input/Select/Textarea with "(Optional)" inline label, Callout, Toast provider in `src/components/ui/`
- [X] T028 [P] Create e2e fixtures to create users of any role/department directly in the test database in `tests/e2e/fixtures/users.ts`

**Checkpoint**: domain tests green, schema migrated, auth responds at `/api/auth/*`

---

## Phase 3: User Story 1 - Customer creates an account and reaches the portal (Priority: P1) 🎯 MVP

**Goal**: customers sign up (email+phone+password with verification, or Google + complete profile), log in, log out, reset password, and see the portal shell.

**Independent Test**: sign up by each method, verify, log out/in, see the seven tabs; staff email cannot sign up here.

- [X] T029 [P] [US1] Playwright test: email sign-up → verify link → portal; unverified blocked; logout in `tests/e2e/customer-signup.spec.ts`
- [X] T030 [P] [US1] Playwright test: staff email/username refused on `/login` with "Use the staff login"; forgot password email flow in `tests/e2e/customer-edge.spec.ts`
- [X] T031 [US1] Build `/login` page matching prototype `login()` (logo, "J&S Sportswear" brand, note text, Continue with Google, "or", Club / company name, Email, Phone / WhatsApp, Password, Create account, "Already have an account? Log in" toggle to login mode; a Google-only customer trying a password sees "Use Continue with Google, or set a password with Forgot password") in `src/app/(auth)/login/page.tsx` and `src/app/(auth)/login/login-form.tsx`
- [X] T032 [US1] Create customer row on email sign-up (clubName, normalized phone, folderSlug) in a Better Auth after-sign-up hook in `src/lib/auth/auth.ts` using `src/lib/customers/create-customer.ts`
- [X] T033 [P] [US1] Build `/verify-email` page ("Check your email", resend button, expired/used link message) in `src/app/(auth)/verify-email/page.tsx`
- [X] T034 [P] [US1] Build `/reset-password` page (request link; set new password with token, 1-hour validity message) in `src/app/(auth)/reset-password/page.tsx`
- [X] T035 [US1] Build `/complete-profile` page + `completeProfile` Server Action (zod: clubName 2–120, phone) in `src/app/(auth)/complete-profile/page.tsx` and `src/app/(auth)/complete-profile/actions.ts`
- [X] T036 [US1] Build PortalShell (logo, left tab list in prototype order, bell with unread count placeholder, user name + Logout) in `src/components/portal/PortalShell.tsx`, `PortalTabs.tsx`, `Bell.tsx`
- [X] T037 [US1] Portal layout with `requireCustomer` (redirects: no profile → `/complete-profile`, unverified → `/verify-email`) in `src/app/(portal)/portal/layout.tsx`
- [X] T064 [US1] Profile edit (club name, phone) via user menu in the portal shell + `updateProfile` Server Action in `src/components/portal/ProfileDialog.tsx` and `src/app/(portal)/portal/actions.ts`
- [X] T065 [P] [US1] Integration test: Google sign-in with the email of an existing verified password account links to the same user and customer; Google account with unverified email is not linked in `tests/integration/account-linking.test.ts`
- [X] T038 [US1] Portal tab page with 7 tabs (mockup, order, status, price, sizing, invoices, terms) rendering prototype headings + empty states; unknown tab → `/portal/mockup` in `src/app/(portal)/portal/[tab]/page.tsx`

**Checkpoint**: US1 works end to end on its own

---

## Phase 4: User Story 2 - Staff member logs in and sees only their own workspace (Priority: P1)

**Goal**: staff log in with username, get the dark sidebar built from their role/department, land on their default page, cannot reach other pages; double-role users switch role.

**Independent Test**: seed one user per role (fixtures), log in as each, verify sidebar items, default page and refused pages.

- [X] T039 [P] [US2] Playwright access-matrix test: for each of 12 roles + Filing and Mockup double role, check sidebar items, default page, refused URLs redirect in `tests/e2e/staff-access.spec.ts`
- [X] T040 [P] [US2] Playwright test: disabled user is logged out on next navigation with "Your account is disabled. Contact J&S."; role change applies on reload in `tests/e2e/staff-status.spec.ts`
- [X] T066 [P] [US2] Playwright test: 5 wrong passwords on `/staff/login` and `/login` → 6th attempt shows the slow-down message in `tests/e2e/rate-limit.spec.ts`
- [X] T041 [US2] Build `/staff/login` page (logo, "J&S Staff", Username, Password, Log in, "Forgot password? Ask your admin.", rate-limit message) in `src/app/(auth)/staff/login/page.tsx`
- [X] T042 [US2] Build Sidebar matching prototype `.sb` (brand "J&S Staff · Production status", user name + role in place of demo dropdown, nav from `navFor` with counts slot, `sub` style for production stages, Logout; horizontal on ≤820 px) in `src/components/staff/Sidebar.tsx` and `src/components/staff/StaffShell.tsx`
- [X] T043 [US2] Build RoleSwitch ("Incharge" / "Designer") for double-role users + `switchActiveRole` Server Action setting signed cookie in `src/components/staff/RoleSwitch.tsx` and `src/app/(staff)/app/actions.ts`
- [X] T044 [US2] Staff layout with `requireStaff` and active role resolution in `src/app/(staff)/app/layout.tsx`
- [X] T045 [US2] Page resolver: map `/app/[[...page]]` to the active role's pages via `canAccess`, redirect others to `defaultPage`, render PageHead (eyebrow role name, prototype title and subtitle) + EmptyState per page in `src/app/(staff)/app/[[...page]]/page.tsx` and `src/lib/domain/page-titles.ts`
- [X] T046 [US2] Administration page shell (Admin only, heading + empty state; content in feature 002) in `src/app/(staff)/app/administration/page.tsx`
- [X] T047 [US2] Disabled-user handling: on disabled status delete sessions and redirect to login with message in `src/lib/auth/guards.ts`

**Checkpoint**: US1 and US2 both work independently

---

## Phase 5: User Story 3 - Shared look and building blocks match the prototype (Priority: P2)

**Goal**: reusable blocks identical to the prototype for later features.

**Independent Test**: `/dev/ui` shows every block; side-by-side with prototype in light/dark and 360 px.

- [X] T048 [P] [US3] Pill (p-new, p-prog, p-ok, p-bad) and StatusLine ("● Now with **X**" with dot color per holder) in `src/components/ui/Pill.tsx`, `src/components/ui/StatusLine.tsx`
- [X] T049 [P] [US3] DataTable in AppSheet style (`table.grid`, sticky header, green mono code column, selected row, no images) in `src/components/ui/DataTable.tsx`
- [X] T050 [P] [US3] DetailPanel (‹ › prev/next, ⤢/⤡ expand, ✕ close, Esc closes, split layout `.split.has`, full mode) in `src/components/ui/DetailPanel.tsx`
- [X] T051 [P] [US3] FilterChips (All / Mockups / Orders with counts, `.fbar`) and SearchBox (pill with icon) in `src/components/ui/FilterChips.tsx`, `src/components/ui/SearchBox.tsx`
- [X] T052 [P] [US3] PageHead (eyebrow + h2 + note), EmptyState (`.emptybox`), Tiles, Box in `src/components/ui/PageHead.tsx`, `EmptyState.tsx`, `Tiles.tsx`
- [X] T053 [US3] Dev-only reference page rendering all blocks with sample rows (404 in production) in `src/app/dev/ui/page.tsx`
- [X] T054 [US3] Playwright visual smoke: `/dev/ui` at 360 px has no horizontal scroll; dark mode applies in `tests/e2e/ui-blocks.spec.ts`

---

## Phase 6: User Story 4 - First Admin exists from day one (Priority: P2)

**Goal**: one-time creation of the first Admin.

**Independent Test**: empty DB → run seed → log in at `/staff/login`; second run refuses.

- [X] T055 [US4] Seed script `scripts/seed-admin.ts` (args --username --name, prompts password, hashes via Better Auth, refuses with "An admin already exists" exit 1) and `seed:admin` script in `package.json`
- [X] T056 [US4] Vitest/integration test for seed refusal logic (extract `canSeedAdmin(existingAdmins)` to `src/lib/domain/seed.ts`) in `tests/unit/seed.test.ts`

---

## Phase 7: Polish, Storage Enablers & Cross-Cutting

- [X] T057 [P] Storage interface `StorageProvider`, scope types and `routing.ts` table (customer files → cloudinary+share, mockup images → cloudinary+share, print/zip/shortfall → share) in `src/lib/storage/provider.ts`, `src/lib/storage/routing.ts`
- [X] T058 [P] Write failing tests then implement `keys.ts` (cloud keys `customers/<folderSlug>/<code>/<scope>/<file>`) and `share-paths.ts` (`JNS Portal/<Mockup Incharge|Filing Incharge>/<Designer>/<Customer>/<code> - <title>/...`, Windows-safe names, reserved names, length limits) in `tests/unit/storage-paths.test.ts`, `src/lib/storage/keys.ts`, `src/lib/storage/share-paths.ts`
- [X] T059 Office-share spike: client `share-client.ts` (showDirectoryPicker, handle in IndexedDB via idb-keyval, permission re-request banner, write/read `_portal-check/test.txt`) and page `/app/office-folder` (staff: admin, incharge, designer) in `src/lib/storage/share-client.ts`, `src/app/(staff)/app/office-folder/page.tsx`
- [ ] T060 Manual check on an office laptop per `quickstart.md` "Office folder check"; record UNC vs mapped-drive result in `specs/001-foundation-auth-shells/research.md` R10
- [ ] T061 [P] Prototype fidelity review: compare `/login`, portal shell, staff shell, `/dev/ui` with `prototype/prototype.html` (labels, sidebar order, colors, fonts, dark mode, 360 px); confirm no demo-only controls exist; fix differences
- [X] T062 [P] Update `quickstart.md` with any setup changes; add `README.md` run instructions
- [X] T063 Run `npm test`, `npm run test:e2e`, `npm run build`; fix failures

---

## Dependencies & Execution Order

- **Setup (Phase 1)** → **Foundational (Phase 2)** → user stories.
- Note: `mustChangePassword` (T018) is used by feature 002 (Admin-created staff).
- **US1 (P1)** and **US2 (P1)** depend only on Phase 2; they can run in parallel.
- **US3 (P2)** depends on Phase 2 (T027); US1/US2 shells use T027 primitives, not US3 blocks.
- **US4 (P2)** depends on Phase 2; US2 tests use fixtures (T028), so US2 does not wait for US4.
- **Phase 7** after Phase 2; T059 needs US2 staff shell (T044); T060 needs T059 deployed or run on an office laptop.

### Within each story

Tests first (must fail) → pages/actions → shell wiring → checkpoint.

## Parallel Examples

- Phase 2: T010, T011, T012, T013 together; then T014–T017; T019, T023, T024, T027, T028 alongside T018–T022 where files differ.
- US1: T029 + T030 together; T033 + T034 together.
- US2: T039 + T040 together.
- US3: T048–T052 together.

## Implementation Strategy

1. **MVP**: Phase 1 → Phase 2 → US1 (customers can sign up and see the portal) → validate.
2. Add US2 (staff workspaces) → validate access matrix → demo to owner.
3. Add US4 (first Admin) and US3 (blocks for later features).
4. Phase 7: storage enablers and the office-share check before feature 003 starts.
