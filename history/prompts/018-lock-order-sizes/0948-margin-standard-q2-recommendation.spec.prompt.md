---
id: 0948
title: Margin standard Q2 recommendation
stage: spec
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: 018-lock-order-sizes
branch: main
user: Zija Yaseen
command: /sp.specify (clarification)
labels: ["fabric-use", "data-snapshot", "clarification"]
links:
  spec: specs/018-lock-order-sizes/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - specs/018-lock-order-sizes/spec.md
 - specs/018-lock-order-sizes/checklists/requirements.md
tests:
 - none
---

## Prompt

standard hi rkh do code me 0.5 ka bs question 2 , recommended kia hoga ?

## Response snapshot

Q1 recorded: saved margin is the standard 0.5 × 0.5 fixed in code (FR-007); the page margin affects only the live Estimate. Q2: recommended option B — Admin fixes the style, then presses "Take sizes from the style again" on that one order; its figures are re-worked and the change is written in the order's history (who, when, old → new). Reasons: typos happen, A leaves them forever, C duplicates the Width & Height editor and lets order and style disagree. Waiting for confirmation.

## Outcome

- ✅ Impact: FR-007 resolved; FR-013 recommendation given
- 🧪 Tests: none
- 📁 Files: 2 updated
- 🔁 Next prompts: owner confirms Q2 → /sp.plan
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
