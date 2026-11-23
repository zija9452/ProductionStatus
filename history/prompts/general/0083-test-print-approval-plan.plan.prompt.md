---
id: 0083
title: Test print approval plan
stage: plan
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["order","test-print","workflow","planning"]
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

acha is me ek or process hota h , test print approved ka , jis me hm ek size bnaty hen or customer ko dikhty hen , wo approved kr de to hm baki sizes bnaty hen , or order dene k bd hota he , order dia , admin pas gya , admin ne filing incharge ko sent kis or filing incharge ne apne designer ko de dia , phr test print niklta he us ki pics hm customer sent krte hen , phr wo us pr approval deta he , then order pr working shuru hoti he , is k liye kia kren

## Response snapshot

Proposed a two-phase order flow reusing the mockup approval pattern: phase 1 test print (designer makes one size → Incharge checks → sample printed → photos in chat → Admin forwards to customer → customer chat shows Approve test print / Request changes), phase 2 all sizes (designer → Incharge → production). New request field for the test-print stage, customer step "Test print approval", staff labels. Asked three owner decisions: every order or Admin chooses; who prints the sample and uploads photos; whether add-ons with reused files skip it. Suggested a new spec (012) via Spec-Kit.

## Outcome

- Impact: awaiting decisions
- Tests: none
- Files: none
- Next prompts: /sp.specify 012 test print approval
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
