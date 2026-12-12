---
id: 1628
title: Sample transfer no test print question
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","transfer","test-print"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/PrintRunForm.tsx
 - src/components/work/TransferRunForm.tsx
 - src/lib/requests/stage-actions.ts
 - src/lib/requests/shortfalls.ts
 - src/components/work/SfTop.tsx
tests:
 - none
---

## Prompt

Send to Cutting · SR-00001-2 · Make sample piece of this design in mesh fabric. · Shorts Basketball Shorts (2-Pocket) Pocket with Zip · Basketball Shorts (2-Pocket) Pocket with Zip
Cancel
Save
⤢
✕
2 of 5 answered
✓
Shrinked
Yes

No

✓ Yes
✓
Test print checked
Yes

No

✓ Yes
3
Temperature
(...)
4
Speed
(...)

 is me ui order wali use nhi ki ? ek hi component ?? q alg bnai ?

(mid-turn) sample me test print nhi hota he '

## Response snapshot

It is the same TransferRunForm every order uses (no separate component). Since a sample has no test print, "Test print checked" is now hidden for sample orders and their shortfalls: RunTarget carries `sample`, the form skips the question and its check, the server (order Complete and shortfall Next at Transfer) doesn't require it for samples; SfRow gets `sample`.

## Outcome

- Impact: Transfer asks 4 questions on a sample
- Tests: tsc PASS, eslint PASS, unit 936/936 PASS
- Files: see list
- Next prompts: none
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: test-print question on an order that never has one
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
