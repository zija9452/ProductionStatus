<!--
Sync Impact Report
- Version change: template (unversioned) → 1.0.0
- Modified principles: all template placeholders replaced (first ratification)
- Added principles: I–XII (Prototype Fidelity … Administration of Accounts)
- Added sections: Technology & Storage Constraints; Development Workflow & Quality Gates
- Removed sections: none
- Templates:
  ✅ .specify/templates/plan-template.md — "Constitution Check" gate is derived from this file; no change needed
  ✅ .specify/templates/spec-template.md — no mandatory section added/removed; no change needed
  ✅ .specify/templates/tasks-template.md — test note updated: domain-logic tests are mandatory (Principle VII)
  ✅ CLAUDE.md — already points to this file; no change needed
- Deferred TODOs: none
-->

# J&S Sportswear Production Status Portal Constitution

Source of truth for behaviour and look: `SESSION_HISTORY_AND_SPEC.md` and `prototype/prototype.html`.

## Core Principles

### I. Prototype Fidelity (NON-NEGOTIABLE)

The app MUST look and work exactly like `prototype/prototype.html`: same screens, labels, wording,
flows, section order, theme and layout. When the spec and the prototype disagree on a visual
detail, the prototype wins. No reinterpretation or "improvements" without the owner's approval.
Exception: the demo-only controls listed in Principle XI are not built.

**Rationale:** the owner designed and approved every screen in the prototype; deviations cost rework.

### II. J&S Brand

UI MUST use the prototype's theme tokens (`:root` CSS variables): orange→yellow gradient
`#F39A0E`→`#FFC72C`, near-black `#231F20`, with dark mode supported. Fonts: Barlow Condensed
(uppercase headings), IBM Plex Sans (body), IBM Plex Mono (codes and numbers). Primary buttons use
the gradient with dark text. Staff lists are tables without images; order codes are green.

### III. Data Isolation & Security

- A customer MUST only ever read or change rows with their own `customerId`.
- Staff access MUST be enforced on the server by role AND department, never only in the UI.
- Mockup and Filing are separate departments: neither sees the other's requests or people.
  Only Admin sees everything.
- File downloads MUST go through a server permission check (signed, expiring access).

### IV. Workflow Integrity

Request and shortfall state changes MUST go only through pure functions in `lib/domain`
(state machine, `nextStage`, `canDispatch`, `routeOf`, `pieceGroups`, `tryMerge`, size
normalization, sheet header parsing). Every state change MUST write a history row
(from, to, action, note, rev, actor) in the same transaction.

### V. Send-Back Rule

Every action that sends work backwards MUST require a note, increment `backs`, and appear as a red
history row. Forward actions take an optional note.

### VI. Locked Submissions

Customer requests are locked after submit. Changes go only through messages to Admin.

### VII. Test-First Domain Logic (NON-NEGOTIABLE)

Vitest unit tests for `lib/domain` MUST be written with or before the implementation and pass
before a feature is done. Playwright MUST cover the main flows: mockup flow, order flow,
production, shortfall, offline sync.

### VIII. Type Safety

TypeScript strict mode. zod schemas shared between client and server; the server always
re-validates. Drizzle typed queries. No `any` in domain code.

### IX. Simplicity

One Next.js project (Server Actions + route handlers), no microservices. Build only what the spec
asks for. Any extra complexity MUST be justified in the plan's Complexity Tracking table.

### X. Customer Notifications

Every status change MUST notify the customer by email and by the in-portal bell.

### XI. Real Users, Not a Demo

The prototype's demo-only controls MUST NOT be built: no "Customer / Internal" toggle, no
"Signed in as (demo)" role dropdown, no "Reset demo" button, no fake browser chrome/URL bar, no
hardcoded demo names (Ali, Sara, Imran…). Every person logs in with their own account; the sidebar
shows only the pages of the logged-in user's role and department. Customers get the customer
portal, staff get the staff app.

### XII. Administration of Accounts

Admin manages all accounts from an "Administration" section in the admin sidebar: staff users with
role + department/stage, customer accounts, activate/deactivate, reset password. Only Admin can
access it. The first Admin is created by a seed script.

## Technology & Storage Constraints

- **App:** Next.js 16 App Router + TypeScript (frontend and backend in one app), Tailwind CSS,
  deployed on Vercel.
- **Data:** Neon Postgres + Drizzle ORM / drizzle-kit is the single source of truth.
- **Auth:** Better Auth: Google + email/password, email verification, account linking, roles and
  departments.
- **Realtime:** Firebase Firestore ONLY as a "something changed, go refetch" signal for the bell
  and sidebar counts (same pattern as `D:\EuropeanSports`). Signal docs carry no data and no
  users; rules allow read, deny client writes. No Firebase Auth.
- **Email:** Resend.
- **Files:** behind a provider-agnostic `lib/storage` interface; routing (scope → provider) lives
  only in `lib/storage/routing.ts`. The DB stores provider + key + metadata, never provider URLs.
  Vercel never carries file bytes.
  - Customer uploads and Mockup Designer images → Cloudinary (signed direct uploads; later
    Cloudflare R2 by adding one adapter and changing env). Layout:
    `customers/<customer>/<request code>/{designs,items,mockups,replies}`, `settings/`.
  - Filing Designer print files, zips and shortfall fixes → ONLY the office SMB share
    `\\srv-1\F\JNS Portal`, written directly by the staff browser (File System Access API).
    Customer files and mockup images are also copied there. Layout:
    `JNS Portal/<Mockup Incharge | Filing Incharge>/<Designer>/<Customer>/<code> - <title>/`
    with `details.xlsx`, `order-sheet.xlsx`, `customer-files/`, `mockup-rev-N/` or
    `print-files-rev-N/`, `sent-to-customer/`, `shortfalls/SF-xxx/`. A reassigned request's
    folder moves to the new designer.
- **Excel:** exceljs on the server; SheetJS/exceljs in the browser for parsing (all cells as text).
- **Offline:** Dexie + Serwist PWA; actions and files queue on the device and sync automatically
  when back online; server actions are idempotent by client UUID; the server state machine wins
  conflicts and rejected items are shown to the user.
- **Tests:** Vitest + Playwright.

## Development Workflow & Quality Gates

- Spec-Kit Plus flow per feature: `/sp.specify → /sp.clarify → /sp.plan → /sp.adr (if
  significant) → /sp.tasks → /sp.analyze → /sp.implement → /sp.phr → commit`.
- `/sp.analyze` CRITICAL findings MUST be fixed before `/sp.implement`.
- A feature is done only when its tests pass, the UI has been compared with the prototype, and the
  owner has said "ok".
- Communication: the owner writes in Roman Urdu; replies in Roman Urdu. UI text stays in English
  exactly as in the prototype (the order sheet READ ME stays Roman Urdu).

## Governance

This constitution supersedes other practices. Every plan's Constitution Check and every review
MUST verify compliance. Amendments require the owner's approval, an updated Sync Impact Report and
a version bump: MAJOR for removing or redefining a principle, MINOR for adding a principle or
materially expanding guidance, PATCH for wording fixes. Runtime guidance for agents lives in
`CLAUDE.md`.

**Version**: 1.0.0 | **Ratified**: 2026-10-20 | **Last Amended**: 2026-10-20
