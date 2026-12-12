---
id: 1632
title: Are samples offline
stage: explainer
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","offline"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

sample bhi offline hen ??

## Response snapshot

Checked spec 019 code: offline saves every menu page of the account (listFilter), so Admin's Samples list and each SR's details are saved; sample orders (type order) are in Production and every team's list, so they're saved there too. Offline-queued moves are complete_stage, complete_shortfall, report_shortfall and staff_action, which work for sample orders like any order. The new sample-only Admin steps (Approve/Decline sample, ✓ Approve design with order, Place sample order, + New sample, picture uploads) are not queued: they need internet.

## Outcome

- Impact: explanation only
- Tests: none
- Files: none
- Next prompts: make sample Admin steps offline if wanted
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
