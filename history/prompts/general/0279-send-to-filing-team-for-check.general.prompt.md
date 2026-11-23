---
id: 0279
title: Send to filing team for check
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["checker","order-flow","designer","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/request.ts
 - drizzle/0053_order_checker.sql
 - src/lib/domain/order-flow.ts
 - src/lib/domain/mockup-flow.ts
 - src/lib/domain/nav.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/lists.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/notifications.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/ActionBox.tsx
 - tests/unit/order-flow.test.ts
 - tests/unit/nav.test.ts
tests:
 - npx vitest run (329 passed), tsc, eslint
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG , is me designer k pas ye button ghlt a rha he , send to likha aye then options hon , jis me complete filing ki team ho or phr agy brhane ka button , coz agr checker off pr hua to koi or designer kr le checking

## Response snapshot

Designer's order Submit: "Send to" dropdown — "<Checkers> · Filing Checker" (default), each other Filing Designer "(to check)", "<name> · Filing Incharge (no check)" — and the button "Submit Rev n" (send icon). New request.checker_id (migration 0053, applied): null = any Filing Checker; set = that person checks. A designer chosen to check gets "To check" in their sidebar (count, bell "New files to check"), sees the order and the CheckTop buttons (Send to Incharge / ↩ Back to Designer); the Checker's Inbox lists only orders for any Checker or for them. Straight to the Incharge skips checking. History toLabel "Filing Checker · Name" with peerId for the bell.

## Outcome

- ✅ Impact: checking goes on when the Checker is off
- 🧪 Tests: 329 passed; tsc + eslint clean; not tried in a browser
- 📁 Files: 13
- 🔁 Next prompts: owner test
- 🧠 Reflection: Incharge as a "checker person" not offered; "Filing Incharge (no check)" sends it straight on
