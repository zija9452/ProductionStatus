# Research: 001 Foundation — Accounts, Roles, Departments and App Shells

Date: 2026-10-20 · Inputs: spec.md, constitution v1.0.0, SPECKIT_COMMANDS.md §2

Versions are pinned at install time to the latest stable releases; the decisions below do not
depend on a specific minor version.

## R1. App framework and routing

- **Decision**: Next.js 16 App Router, TypeScript strict, `src/` layout, one app at the repo root.
  Route groups: `(auth)` (public login pages), `(portal)` (customers), `(staff)` (internal).
  Request-time guard in `src/proxy.ts` (Next 16 name for middleware) for cheap redirects only;
  the real check is server-side in every layout, page and Server Action (`requireUser`,
  `requireRole`).
- **Rationale**: constitution IX (single project) and III (server-side enforcement; proxy alone is
  not a security boundary).
- **Alternatives**: separate backend (rejected, IX); guard only in proxy (rejected, bypassable).

## R2. Authentication: customers vs staff

- **Decision**: Better Auth with the Drizzle adapter (Postgres) and:
  - `emailAndPassword` with `requireEmailVerification: true` (customers);
  - Google social provider (customers);
  - `username` plugin for staff (`signIn.username`), staff have no email requirement;
  - account linking enabled for Google ↔ email/password with `trustedProviders: ["google"]`;
  - `user.additionalFields`: `kind` (customer|staff), `roles` (text[]), `department`
    (mockup|filing|null), `status` (active|disabled), `mustChangePassword` (bool).
  - built-in rate limit with database storage (works on serverless) and a custom rule for the
    sign-in endpoints: 5 attempts / 15 min per account+IP.
- **Separation rules** (hooks):
  - `/login` (customer) rejects sign-in of `kind=staff` → "Use the staff login".
  - `/staff/login` only accepts username sign-in of `kind=staff`.
  - Sign-up endpoint is customer-only; a sign-up whose email belongs to a staff user is refused.
  - Google sign-in never links to or creates a staff user.
- **Rationale**: one auth system, two entry points; spec FR-005..FR-009, Clarification Q1.
- **Alternatives**: Better Auth organization plugin (rejected: one account per customer, no teams
  yet); separate auth for staff (rejected: duplicate session handling).

## R3. Roles, double role and department isolation

- **Decision**: `roles` is a list with exactly one element, except the allowed pair
  `[incharge, designer]` within one department. Roles values: `customer, admin, incharge,
  designer, printing, transfer, cutting, stitching, finishing, packing`; department refines
  incharge/designer. Validation lives in `lib/domain/roles.ts` (pure, unit-tested):
  `validateRoles(roles, department)`, `navFor(role, department)`, `defaultPage(role)`,
  `canAccess(user, activeRole, resource)`.
- **Active role** for a double-role user is stored in a signed cookie `jns_active_role`
  (remembered per device); the server re-checks that the cookie role is in `user.roles` on every
  request; invalid → falls back to the first role.
- **Rationale**: Clarification (spec Q2 of /sp.specify); constitution III, IV.
- **Alternatives**: separate accounts per role (rejected by owner); arbitrary role combinations
  (rejected by owner).

## R4. Deactivation and role change take effect immediately

- **Decision**: `requireUser()` loads the user row per request (cheap single query) and denies when
  `status=disabled`; disabling a user also deletes their sessions. Role changes are read fresh per
  request (no roles cached in the session).
- **Rationale**: SC-004 (lose access within one page load).

## R5. Customer profile step

- **Decision**: table `customer` (1:1 with user). Email sign-up creates it in the same request
  (club name + phone from the form). Google sign-up creates the user only; the portal layout
  redirects to `/complete-profile` until `customer` exists. Phone stored E.164 (default
  country PK, +92) validated with `libphonenumber-js`.
- **Rationale**: Clarification Q3.

## R6. Email

- **Decision**: Resend for verification and password-reset emails, via Better Auth
  `sendVerificationEmail` / `sendResetPassword` callbacks; plain branded HTML templates.
- **Alternatives**: SMTP (rejected: deliverability, setup).

## R7. Database

- **Decision**: Neon Postgres, Drizzle ORM (`drizzle-orm/neon-http` for queries,
  `neon-serverless` Pool where transactions are needed), drizzle-kit migrations in `drizzle/`.
- **Rationale**: constitution tech constraints; Vercel serverless friendly.

## R8. UI system

- **Decision**: Tailwind CSS v4. Prototype `:root` tokens copied 1:1 into `src/app/globals.css`
  as CSS variables (light, `prefers-color-scheme: dark`, `[data-theme]` overrides) and exposed to
  Tailwind via `@theme`. Fonts via `next/font/google`: Barlow Condensed 600/700/800, IBM Plex Sans
  400/500/600, IBM Plex Mono 500. Components in `src/components/ui` keep the prototype class
  semantics (Button, Pill, DataTable, DetailPanel, FilterChips, SearchBox, StatusLine, Toast,
  EmptyState, PageHead, Sidebar, PortalTabs, Bell).
- **Fidelity method**: the prototype CSS rules are ported per component; a `/dev/ui` page
  (dev-only) renders every block for side-by-side comparison with `prototype/prototype.html`.

## R9. First Admin

- **Decision**: `npm run seed:admin -- --username <u> --name <n>` script prompts for the password,
  refuses if any admin exists (prints "An admin already exists").

## R10. Storage enablers (constitution file rules)

- **Decision**: create `src/lib/storage/` now with the `StorageProvider` interface, `keys.ts`,
  `share-paths.ts` and `routing.ts`, but no provider uploads yet (Cloudinary arrives in 003).
  Build an early **office-share spike**: a staff-only page "Connect office folder" that calls
  `showDirectoryPicker`, stores the handle in IndexedDB, writes and reads a test file in
  `\\srv-1\F\JNS Portal\_portal-check\`. Manual check on an office laptop decides between UNC
  picking and a mapped drive letter (fallback documented in quickstart).
- **Rationale**: the share approach is the riskiest constraint; prove it before features depend on
  it. Justified in plan Complexity Tracking.

## R11. Testing

- **Decision**: Vitest for `lib/domain` (roles, nav, access matrix, phone normalization),
  Playwright for login/sign-up/role access flows against a Neon branch database; email captured
  by a test transport.
