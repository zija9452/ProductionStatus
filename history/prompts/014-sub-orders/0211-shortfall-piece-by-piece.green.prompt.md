---
id: 0211
title: Shortfall piece by piece
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","production","preview","migration"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0050_shortfall_piece_rows.sql
 - src/lib/db/schema/shortfall.ts
 - src/lib/domain/shortfall.ts
 - src/lib/requests/shortfalls.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ShortfallForm.tsx
 - src/components/work/StageTop.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/OrderDetails.tsx
 - src/components/requests/OrderWizard.tsx
 - tests/unit/shortfall.test.ts
tests:
 - npx vitest run (314 passed)
 - npx tsc --noEmit, eslint (clean)
 - npm run db:migrate (0050 applied)
---

## Prompt

ye abhi [rinting ka fow btaya he

hnmtlb pta chle k shprtfall pr he

## Response snapshot

- "⚠ Shortfall" now opens a side panel from the right, not a pop-up.
- The report on an order goes piece by piece:
  1. Whose mistake: only Designing and the stages up to the current one.
  2. Person (optional).
  3. Size.
  4. Every piece of that size as a line with a tick, and Front/Back/Sleeve/Neck for each ticked piece.
  5. Note.
- The piece is redone at the mistake department (no "send to" choice).
- The code follows the order: OR-1001-1-S1.
- Migration 0050 adds `shortfall_piece.row_no` and `part`.
- In the staff preview, pieces in an open shortfall are struck and grey, with a "Shortfall" column ("1 of 2 · → S1"). Once merged they are normal again, and the Shortfalls record stays in the panel.
- Production no longer sees "⬇ Customer's file" (Download Excel was already off).
- A child shortfall of a shortfall keeps the old form; its pieces keep their rows and parts.

## Outcome

- ✅ Impact: production can report exactly which pieces and parts are bad; the order sheet shows them.
- 🧪 Tests: 314 pass (5 new).
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; e2e shortfalls.spec expects SF-### codes and the old form.
- 🧠 Reflection: the shortfall number is per order (count + 1 in the transaction); the old sequence is no longer used.
