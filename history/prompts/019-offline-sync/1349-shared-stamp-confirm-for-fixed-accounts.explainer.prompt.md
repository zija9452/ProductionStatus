---
id: 1349
title: Shared stamp confirm for fixed accounts
stage: explainer
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: 019-offline-sync
branch: main
user: Zija Yaseen
command: none
labels: ["offline-sync", "billing", "stamp"]
links:
  spec: specs/019-offline-sync/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - none
---

## Prompt

to faida nhi is ka ? pakka ?? qk pd me to yhi acc rhen ge hamesha , or vercel or neon pr kch masla nhi ?

## Response snapshot

Yes: with about 20 fixed accounts, a per-account stamp is not worth it.

Worst case, all 20 devices in use 10 h a day, 26 days a month:
- per device per hour, about 16 stamp calls (4 background + 12 bell) and up to about 24 when something changed (12 list + 12 bell reloads), about 40 in all;
- about 200k light calls a month.
A per-account stamp could save perhaps a third to a half of the list calls: tens of thousands of light calls. Neon's awake hours would not change, because staff keep it awake in work hours. Off-hours idle devices already send nothing.

Advice: check the real numbers after a week on Vercel (Usage) and Neon (Usage, compute hours). Plan limits were not quoted from memory.

## Outcome

- ✅ Impact: Confirmed decision with numbers.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: check usage dashboards after a week
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
