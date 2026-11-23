---
id: 0207
title: TP Rev only on customer changes
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","revisions","ui"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - src/lib/requests/queries.ts
 - src/components/work/WorkList.tsx
 - src/components/work/QuickForward.tsx
 - src/components/work/ActionBox.tsx
 - src/components/requests/OrderWizard.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run (309 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

Rev jb hoga jb customer test print na approved kre , abhi bs back lgi he , or rev test orint k hon ge na

(mid-turn) ye niche wala scrol;l bafr or neeche aye ga na

Earlier in this thread: printing transfer option nhi , blke printing and cutting option aye — the test print pop-up now offers Printing (default) or Cutting.

## Response snapshot

- A new TP Rev starts only when the customer asks for changes. An Incharge send-back, or printing again, stays in the same TP Rev.
- Order labels now show "TP Rev n" while a test print is on:
  - list status "Ready for review · TP Rev n"
  - panel "Revision"
  - pop-up title
  - designer's "Submit TP Rev n to Incharge"
- New list column `tpChanges`: the count of customer change requests.
- The preview table's horizontal scrollbar sits under the table, so it moves down with "Load more"; a small gap was added above it.

## Outcome

- ✅ Impact: revisions follow the test prints, not the designer's uploads.
- 🧪 Tests: 309 pass (same-round case added).
- 📁 Files: listed above.
- 🔁 Next prompts: chat history rows still read "Submitted Rev n" (file numbers).
- 🧠 Reflection: the history action strings were kept, because other code matches "Submitted Rev n".
