---
id: 0536
title: Designer shortfall chip, fix images, admin nav
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","designer","uploads","admin-nav"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/lists.ts
 - src/lib/domain/nav.ts
 - src/app/(staff)/app/layout.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/work/WorkList.tsx
 - src/lib/db/schema/shortfall.ts
 - drizzle/0089_shortfall_fix_files.sql
 - drizzle/meta/_journal.json
 - src/lib/domain/history-kind.ts
 - src/lib/requests/shortfalls.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/SfTop.tsx
 - src/components/work/ShortfallList.tsx
 - tests/unit/access.test.ts
 - tests/unit/nav.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - npx vitest run (599 passed)
 - npm run db:migrate (0089 applied)
---

## Prompt

ok , or designer me bhi shortfall ki chip do ib me , jese incharge ki thi , or tab remove kr do , or jb designer k pas aye shortfall to wo images attached kre ga printing ko dene k liye k ye chkaye redo me

## Response snapshot

Dummy reasons inserted (24). Filing Designer: "Shortfall fixes" page removed; Shortfall chip + list under My tasks
(inboxShortfalls helper, also adds to sidebar counts). "File fixed" now opens a dialog: attach fixed images (required,
max 20, uploaded on Send into the order's shortfalls/<code>/ folder), saved as shortfall.fix_files (new fix replaces);
shown as "Fixed images" gallery in the shortfall panel for Incharge and Printing. Admin sidebar regrouped: People
(Users, Customers, Employees ▾), Catalog, Dropdown lists (Printing options, Transfer options, Machines, Couriers,
Shortfall reasons, Instructions), Settings (Terms, Folder PIN); URLs unchanged. Packing shortfall still awaiting yes.
e2e shortfalls.spec still visits /app/shortfall-fixes (e2e parked).
