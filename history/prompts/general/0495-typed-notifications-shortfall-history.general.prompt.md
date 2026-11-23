---
id: 0495
title: Typed bell wording and shortfall history
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["architecture", "history", "notifications", "shortfalls", "refactor"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/notifications.ts
 - src/lib/requests/notifications.ts
 - src/lib/domain/history-kind.ts
 - src/lib/db/schema/shortfall.ts
 - drizzle/0086_shortfall_history_kind.sql
 - drizzle/0087_shortfall_history_kind_required.sql
 - src/lib/requests/shortfalls.ts
 - tests/unit/notifications-kind.test.ts
 - tests/unit/notifications.test.ts
 - tests/unit/channels.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint src tests (pass)
 - npx vitest run tests/unit (592 pass; new oracle test compares every action × label × type with the old text-based wording)
 - DB: shortfall Completed per stage old vs new (all SAME); 0 rows 'other'
 - e2e (article-approval, filing-workflow, shortfalls): 8 fail in fixture setup (product "Shorts" not in dev catalog), before any app code; not caused by this change
---

## Prompt

ok , ise bhi same best practice pr kro complete , sb ko with all best practices , or output same ana chhaiye he , hr step pr test krna , or 100% thk kro ,

## Response snapshot

Bells: checkerNotifText / notifText / customerNotifText / teamNotifText now take the history row and decide by kind + data (rev, byAdmin, reopenFor, approved, new `detail` for "Sent back to Printing" / "Test print done · photos"); the old text-based functions are kept inside a unit test as the reference and the new ones must match them exactly for 57 actions × 8 from-labels × 4 to-labels × both types, with stored and in-memory rows. Shortfall history: kind (NOT NULL, 11 codes) + data (stage, code, qty) columns; the 6 writers set them explicitly; old rows filled by SQL in migration 0086; the stage Completed filter reads kind/data. Honest note: request_history writers still get their kind from the one tested mapping (withKinds), not stated at each writer.

## Outcome

- ✅ Impact: no logic or wording depends on history text any more
- 🧪 Tests: see above
- 📁 Files: see list
- 🔁 Next prompts: fix e2e fixtures (catalog names); optionally explicit kinds at request_history writers
- 🧠 Reflection: an oracle test (old function vs new) is the way to prove "same output"
