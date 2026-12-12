---
id: 1602
title: Sample feature owner answers
stage: plan
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["sample","planning"]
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

1. several , 2.yes , 3. jb sample k liye hoga to sample se pehle on krenge tb hi to sample me aye ga na ,

## Response snapshot

Recorded: several products per sample; Admin enters pieces and sizes at approval; styles are switched on before the sample (only switched-on styles appear in the picker). Noted the spec 017 rule: a style can be on only with a size spec, so Admin first uploads the size spec to try, the sample tests it, then Admin updates it if changes are needed; side effect: the customer can already order that style. Asked last 3: test print, price/invoice, fabric. Saved decisions to memory.

## Outcome

- Impact: plan decisions only
- Tests: none
- Files: memory sample-request-planned.md
- Next prompts: owner answers test print/price/fabric; then spec 020-sample-request
- Reflection: style-on-first keeps the existing catalog rule intact

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
