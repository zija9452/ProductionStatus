---
id: 0743
title: Fabric use rows loaded
stage: explainer
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "performance", "overview"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

or overview pr kitne load hoty hen ?? ye ? estimates and consumed rows ?.'

## Response snapshot

fabricUseOrders() has no limit: every order part not cancelled or on hold (both views, with styles, panel sizes, fabrics and shortfalls) loads each time Overview opens; the table then draws 50 rows at a time as you scroll (SCROLL_PAGE), all already in the browser. Today 2 parts. Suggested a default date range or server paging before orders grow; not changed.

## Outcome

- ✅ Impact: explained; no code change.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner picks a date range / paging.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
