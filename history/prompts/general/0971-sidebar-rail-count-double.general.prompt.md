---
id: 0971
title: Sidebar rail count double
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["sidebar", "counts", "bug"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/AppShell.tsx
tests:
 - tsc, eslint
---

## Prompt

or production ki ye tab side bar closed he to us em notification count 59 a rha he open krne se side bar to us me 29 a rha he , aesa q ?

## Response snapshot

Cause: on the closed (icons-only) sidebar, Production's badge added its own count (every order in all stages, 29) plus each stage's count and Shipment Pictures again, so the same orders were counted twice (59). Fix in AppShell: an item with its own count keeps it; stage counts are summed only for an item without one. Closed and open now both show 29.

## Outcome

- ✅ Impact: Closed sidebar badge matches open
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: not browser-verified

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
