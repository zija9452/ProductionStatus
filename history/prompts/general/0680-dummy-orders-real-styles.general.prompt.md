---
id: 0680
title: Dummy orders real style names
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["dummy-data", "style", "pending"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - dev DB: request_item.neck_style of the 12 DUMMY orders
tests:
 - query: each order's product and style
---

## Prompt

crew neck ki jersey hogi na , style me , jersey q nhi aya he

## Response snapshot

The report was correct; my dummy data was wrong. I had given every dummy order the made-up style "Crew Neck", even the Shorts. The real styles in the catalog are tied to each product: Jersey has "Crew Neck Jersey 1" and "Crew Neck Jersey 2", Baseball Jerseys has "Full Button Jersey", and Short has "Shorts". Updated each dummy order's style to its product's real one. The Style & Cut column now shows e.g. "Crew Neck Jersey 1", and Products still shows the product name (Jersey). No code change.

## Outcome

- ✅ Impact: dummy rows match the catalog
- 🧪 Tests: query
- 📁 Files: DB only
- 🔁 Next prompts: band totals; deploy
- 🧠 Reflection: seed dummy data from the catalog's real values, not made-up ones

## Evaluation notes (flywheel)

- Failure modes observed: the dummy seed (0650) used a made-up style
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
