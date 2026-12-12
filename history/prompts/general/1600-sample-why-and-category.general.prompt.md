---
id: 1600
title: Sample purpose and category timing
stage: plan
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sample","planning","catalog"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

first thing k sample bnta q he , pehle ye to k koi customer he old or us ko specs change krwane hen sizes waghera to bnta he ya new customer , thkb he> ab is me mjhe category prooduct and style add krna he ye kese krun gi , or kb ?

## Response snapshot

Confirmed sample purpose (new customer, or old customer changing specs/sizes). Recommended: customer sends only pictures + text; Admin picks Category → Product → Style at the Approve step (from the Administration catalog, global or the customer's own; add new there if missing); old customer picks their existing style and writes what changes. Proposed link to spec 017 customer catalog: when the customer approves the finished sample, Admin saves its size spec and the style switches on for that customer, so they can order it. Asked: several products in one sample? pieces/sizes at approval? should sample approval switch the style on automatically?

## Outcome

- Impact: plan only, no code
- Tests: none
- Files: none
- Next prompts: owner answers; then spec 020-sample-request
- Reflection: sample fits naturally before spec 017 (style on only with a size spec)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
