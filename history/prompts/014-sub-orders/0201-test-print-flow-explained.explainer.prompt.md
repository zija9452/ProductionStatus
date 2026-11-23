---
id: 0201
title: Test print flow explained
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

flow btao , flow kia rkhna he ?

## Response snapshot

Step-by-step flow for a new order with a mandatory test print, kept on the same order (part):
1. The customer places the order.
2. Admin assigns it to the Filing Incharge or a designer.
3. The designer makes a 1-size file and the Incharge checks it.
4. The sample goes to Printing, then Transfer.
5. The Incharge sends photos to Admin, and Admin sends them to the customer.
6. The customer approves, or asks for changes (back to step 3).
7. After approval, the file is made for all sizes, then normal production and dispatch.

Add-on orders skip steps 3–6. Open question: can Admin skip the test print with a note?

## Outcome

- ✅ Impact: flow explained, no code.
- 🧪 Tests: none.
- 📁 Files: none.
- 🔁 Next prompts: owner confirms the flow and the skip rule.
- 🧠 Reflection: the flow matches the spec-012 states already built.
