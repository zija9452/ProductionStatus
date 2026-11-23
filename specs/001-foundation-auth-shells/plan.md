# Implementation Plan: Foundation — Accounts, Roles, Departments and App Shells

**Branch**: `001-foundation-auth-shells` | **Date**: 2026-10-20 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-foundation-auth-shells/spec.md`

## Summary

Set up the single Next.js app with the J&S theme, Better Auth accounts (customers: Google or
email+password with verification and phone; staff: username+password created by Admin/seed),
roles with department isolation (including the Incharge+Designer double role and sidebar role
switch), the customer portal shell and the staff app shell exactly as the prototype minus the
demo-only controls, the shared UI building blocks, and storage enablers including an early
office-share spike. Details: [research.md](./research.md).

## Technical Context

**Language/Version**: TypeScript 5 (strict), Node.js LTS
**Primary Dependencies**: Next.js 16 (App Router), React 19, Tailwind CSS v4, Better Auth
(Drizzle adapter, username plugin, Google provider), Drizzle ORM + drizzle-kit, zod, Resend,
libphonenumber-js, idb-keyval (office folder handle)
**Storage**: Neon Postgres (all data). Files: interfaces only in this feature (Cloudinary in 003;
office share spike here)
**Testing**: Vitest (lib/domain), Playwright (auth + access flows)
**Target Platform**: Vercel (web app); browsers: latest Chrome/Edge (staff), any modern browser and
phone (customers)
**Project Type**: single web application (frontend + backend in one Next.js app)
**Performance Goals**: login → shell in < 2 s on office internet; page navigation < 1 s
**Constraints**: server-side role/department checks on every page/action; no demo controls;
prototype visual fidelity; works from 360 px width
**Scale/Scope**: ~50 staff, hundreds of customers; 12 roles; 2 shells; ~25 staff pages (headings
+ empty states in this feature)

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | How |
|---|---|---|
| I Prototype fidelity | PASS | Components port prototype CSS; `/dev/ui` side-by-side review (SC-003). Owner-approved deviations only: Phone field, staff login page, role switch, Logout |
| II Brand | PASS | Tokens copied 1:1, next/font with prototype fonts, dark mode |
| III Isolation & security | PASS | `requireCustomer/requireStaff` in every layout/page/action; proxy only redirects; access-matrix tests |
| IV Workflow integrity | PASS (n/a) | No request state yet; roles logic pure in `lib/domain/roles.ts` |
| V Send-back rule | N/A | No workflows in 001 |
| VI Locked submissions | N/A | |
| VII Test-first domain | PASS | Vitest for roles/nav/access/phone before implementation; Playwright flows |
| VIII Type safety | PASS | strict TS, zod inputs, typed Drizzle |
| IX Simplicity | PASS with note | Office-share spike is extra scope → see Complexity Tracking |
| X Notifications | N/A | Bell shell only (009) |
| XI Real users | PASS | No toggle/dropdown/reset/fake chrome; nav from logged-in user |
| XII Administration | PASS (partial) | Seed first Admin; Administration page shell (content in 002) |

Post-design re-check (after data-model + contracts): all PASS, no new violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-foundation-auth-shells/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/auth-and-access.md
├── checklists/requirements.md
└── tasks.md             # /sp.tasks
```

### Source Code (repository root)

```text
src/
├── app/
│   ├── layout.tsx                 # fonts, theme tokens, Toast provider
│   ├── globals.css                # prototype :root tokens (light/dark) + @theme
│   ├── (auth)/
│   │   ├── login/page.tsx         # customer login / sign-up
│   │   ├── verify-email/page.tsx
│   │   ├── reset-password/page.tsx
│   │   ├── complete-profile/page.tsx
│   │   └── staff/login/page.tsx
│   ├── (portal)/portal/
│   │   ├── layout.tsx             # requireCustomer + PortalShell
│   │   └── [tab]/page.tsx         # 7 tabs, empty states
│   ├── (staff)/app/
│   │   ├── layout.tsx             # requireStaff + StaffShell (sidebar)
│   │   ├── [[...page]]/page.tsx   # resolves page via navFor, guards, empty states
│   │   └── office-folder/page.tsx # share spike (client)
│   ├── dev/ui/page.tsx            # dev-only blocks reference
│   └── api/auth/[...all]/route.ts # Better Auth handler
├── proxy.ts                       # redirect unauthenticated to the right login
├── components/
│   ├── ui/                        # Button, Pill, DataTable, DetailPanel, FilterChips, SearchBox,
│   │                              # StatusLine, Toast, EmptyState, PageHead
│   ├── portal/                    # PortalShell, PortalTabs, Bell
│   └── staff/                     # StaffShell, Sidebar, RoleSwitch
├── lib/
│   ├── auth/                      # auth.ts (server config), auth-client.ts, guards.ts, emails.ts
│   ├── db/                        # client.ts, schema/{auth,customer}.ts
│   ├── domain/                    # roles.ts, nav.ts, access.ts, phone.ts (pure)
│   ├── storage/                   # provider.ts (interface), keys.ts, share-paths.ts, routing.ts,
│   │                              # share-client.ts (File System Access API)
│   └── env.ts                     # zod-validated env
scripts/seed-admin.ts
drizzle/                           # migrations
tests/
├── unit/                          # Vitest: roles, nav, access matrix, phone, share-paths
└── e2e/                           # Playwright: customer sign-up/login, staff login, access matrix
public/logo.png                    # from prototype/logo.png
```

**Structure Decision**: single Next.js project at the repo root (`src/`), as required by
constitution IX; reference docs (`SESSION_HISTORY_AND_SPEC.md`, `prototype/`) stay at the root.

## Phases (for /sp.tasks)

1. **Setup**: scaffold Next.js 16 + TS strict + Tailwind v4 + npm, env validation, Vitest,
   Playwright, Drizzle + Neon, logo asset.
2. **Theme & UI blocks**: tokens, fonts, ui components, `/dev/ui`.
3. **Domain (test-first)**: roles validation, navFor/defaultPage, access matrix, phone.
4. **Auth**: Better Auth config (email+password+verification, Google, username, linking, rate
   limit, hooks for customer/staff separation), schema + migration, emails via Resend, seed admin.
5. **Customer flow**: login/sign-up page, verify, reset, complete-profile, portal shell + tabs.
6. **Staff flow**: staff login, staff shell, sidebar from navFor, role switch, page resolver with
   empty states, Administration page shell, deactivation handling.
7. **Storage enablers**: storage interface, keys, share-paths, routing, office-folder spike.
8. **Verification**: Playwright access matrix for all 12 roles (+ double role), prototype review.

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|-----------|------------|-------------------------------------|
| Office-share spike in a foundation feature (not in spec FRs) | Constitution makes the office share mandatory for print files; if browsers cannot use `\\srv-1` the storage design changes for features 004–008 | Waiting until feature 006 would risk rework of several features |
