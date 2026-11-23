---
id: 0542
title: Shortfall runs like order
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","printing","transfer","machine","warnings"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/holder.ts
 - src/lib/db/schema/request.ts
 - src/lib/db/schema/shortfall.ts
 - drizzle/0092_shortfall_runs.sql
 - drizzle/meta/_journal.json
 - src/lib/requests/runs.ts
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/shortfalls.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/PrintRunForm.tsx
 - src/components/work/TransferRunForm.tsx
 - src/components/work/SfTop.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - npx vitest run (600 passed)
 - npm run db:migrate (0092 applied)
---

## Prompt

bhari nhi hon details printing and transfer pr , yr wo flow dekho k addon hoti he ya test print bnta he to us ka order me kis trha ka flow he , whi chahiye he

(mid-turn) or order wali details hi ayen gi bhale us order ki wo 10th shortfall ho , thk he ?? or is k ilawa kch? or machine designe rand incharge ka agy forward krna printing me , sb samw flow rhe jese he order me hi , btao kia kro ge ?

## Response snapshot

Shortfall at Printing/Transfer: "Send to …..." opens the same empty Print/Transfer form (Cancel/Save on top); a
choice different from the order's own last run (never a test print's or another shortfall's) shows "⚠ Order used: X".
Saved as print_run/transfer_run with shortfall_id (new FK; order lists/refs exclude them). Run checks moved to
lib/requests/runs.ts (order Complete uses it too). holderEnum moved to schema/holder.ts to break a schema import
cycle. Machine: designer (File fixed) and Incharge (Approve dialog) pick it, starting at the order's machine, saved on
the order; differs from the machine the order printed on → warning.
