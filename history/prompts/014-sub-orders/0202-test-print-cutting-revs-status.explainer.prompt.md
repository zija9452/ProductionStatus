---
id: 0202
title: Test print via cutting, revs, status
stage: explainer
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["orders","test-print","flow"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

hn lekin cutting last he , cutting me jata he test print , lekin rev history wese hi hogi test print ki , or status ye bhi ho k test print , or  admin ko kese pta hoga k test print hi k liye he ? short m e.4

## Response snapshot

Plan (no code):
- The sample goes Printing → Transfer → Cutting, and after Cutting it returns to the Incharge (today it returns after Transfer).
- Test print revisions are numbered like mockup revisions (TP Rev 1, 2…), with photos and the customer's decision on each.
- Status shows "Test print" for staff and the customer.
- Admin knows through a TEST PRINT tag, the panel line and the bell.

## Outcome

- ✅ Impact: flow agreed in principle; build waits for the owner's ok.
- 🧪 Tests: none.
- 📁 Files: none.
- 🔁 Next prompts: owner says build; the skip-with-note question is still open.
- 🧠 Reflection: change testPrintReturn from transfer to cutting.
