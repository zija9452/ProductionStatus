---
id: 0218
title: Mockup vs test print wording
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["customer","wording","test-print","ui"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/request.ts
 - src/lib/domain/sub-orders.ts
 - src/components/requests/OrderGroup.tsx
 - src/components/requests/RequestTable.tsx
 - src/components/requests/TestPrintCard.tsx
 - src/components/ui/DataTable.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/request.test.ts
 - tests/unit/sub-orders.test.ts
tests:
 - npx vitest run (315 passed)
 - npx tsc --noEmit (clean)
---

## Prompt

ab ek mockup he ek hi order me jo waiting for your mockup , and test print to mention kro na mockup test print , customer kp

(earlier, mid-turn) side bar ka font thora sa bara kr do , or gap do yr padding to rkho beech

## Response snapshot

- The customer's wording now names which approval is meant:
  - held part: "⏳ Mockup not approved yet"
  - test print: "🧪 Test print · waiting for your approval"
  - group line: "1 test print waiting for your approval · 1 waiting for mockup approval"
  - hold banner: "mockup waiting for your approval"
  - group note: "Parts waiting for mockup approval…"
- `groupStatus` takes `testPrint` and counts a test print with the customer apart from "preparing print files".
- Side panel: title 17px, body 15px, gap-8, px-7 padding; detail list 150px label column; section titles 12px.

## Outcome

- ✅ Impact: the customer knows whether a mockup or a test print waits for them.
- 🧪 Tests: 315 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: browser check; commit.
- 🧠 Reflection: the held part says "not approved yet" because its mockup may still be with the designer.
