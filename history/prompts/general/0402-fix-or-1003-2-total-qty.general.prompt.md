---
id: 0402
title: Fix OR-1003-2 total qty in DB
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data-fix", "order-sheet", "qty"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (dev DB data only)
tests:
 - verified counts after the fix (rows 54, item 54, sheet 54)
---

## Prompt

OR-1003-2 , is ki totalqty 19 to nhi he , is ki db me total qty thk kro , qk mene test qty or bhi add ki thi

(after the dry run) hn

## Response snapshot

order_sheet.given had 45 rows (54 pieces) but order_sheet_row (19), order_sheet.sizes and request_item.sizes were stale at 19. After the owner said yes, in one transaction: deleted the 19 piece rows, inserted 54 from expandRows(given), set sizes on order_sheet and request_item to sizeCounts(given.rows) = S16 M8 L8 XL8 2XL8 3XL6. given itself unchanged.

## Outcome

- ✅ Impact: OR-1003-2 Total qty 54 everywhere
- 🧪 Tests: post-fix counts checked
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: test rows were added to `given` only; the app's own expandRows/sizeCounts were reused for the fix

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
