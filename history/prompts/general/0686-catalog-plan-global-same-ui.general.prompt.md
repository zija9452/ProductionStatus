---
id: 0686
title: Catalog plan global same UI
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "customer", "global", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (plan only)
tests:
 - none
---

## Prompt

Weight: har part ki (width × height × GSM) jama hogi, phir qty se zarb hogi. , is ko rene do abhi , ye is k liye nhi , or global me bhi same ui rkhna he , or wo sirf admin k add order me show hoga , direct kisi customer ko nhi hona chahiye he show

## Response snapshot

Revised plan:
- The weight calculation is dropped for now. GSM is still required, but only stored.
- The same Catalog UI (category, product, parts, sizes, width/height grid, fabric + GSM) is built once as a component and used in two places: the Admin's global Catalog and each customer's page.
- Visibility: a customer sees only their own catalog and never the global one. The global catalog shows only in the Admin's Add Order, alongside the chosen customer's own.
- A customer with no catalog of their own cannot submit a mockup.

Still asked: style step yes/no; inch or cm.

## Outcome

- ✅ Impact: scope settled except style and unit
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: style and unit answers, then spec and implement
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
