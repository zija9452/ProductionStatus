---
id: 0588
title: Confirmation phase 3 pieces
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "pieces", "shortfall-reuse"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/shortfall.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/requests/confirmations.ts
 - src/app/(staff)/app/confirmation-actions.ts
 - src/components/work/ConfirmationTop.tsx
 - src/components/work/ConfirmationList.tsx
 - src/components/work/ShortfallList.tsx
 - tests/unit/confirmation.test.ts
 - specs/016-order-confirmation/tasks.md
 - PROGRESS.md
tests:
 - unit 639 pass; live dev-DB pieces 7/7 and whole 13/13 (temp files in scratchpad); typecheck; lint
---

## Prompt

perefect , acha ab pase bhi bna do 3

continue

## Response snapshot

Some pieces done:
- The side bar shows the order sheet with one tick per piece. Held rows are disabled and marked "in C1/S2".
- The server validates the ticks (none, all, out of the sheet, held) and makes a shortfall row with kind='confirmation' (code <part>-C<n>, at designer), its pieces with rowNo, and a "Held for confirmation" history row, in the same transaction as the confirmation.
- While the question is open the entry has no actions (SfState.waiting) and is not in the Designing lists. Once answered it reaches the designer's shortfall list, then follows fix → approve → stages → merge.
- Admin's Shortfalls page, its counts, the fault bars and the S-numbering count only kind='shortfall'.
- The list shows the C code and the piece count. The shortfall views say "Confirmation (no mistake)".
- Live check: the held piece is not ready to ship (3 of 4), and the entry merges at the same stage (4 of 4).

## Outcome

- ✅ Impact: some pieces wait while the rest of the part goes on
- 🧪 Tests: unit, live DB, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: owner browser check; commit when asked
- 🧠 Reflection: none
