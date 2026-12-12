---
id: 1651
title: Sample page number and status
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["portal","samples","ui"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/CustomerRequests.tsx
 - src/app/(portal)/portal/[tab]/[code]/page.tsx
tests:
 - none
---

## Prompt

> then order id , or status kahn gya sample ka ?

## Response snapshot

Sample page: heading is now the sample number (SR-00001) with "Sample request · SR-00001" above; a status pill always shows for samples (design status, or once in production its order's status, the same text as the list card). The production section keeps only its heading. List cards already show number + status.

## Outcome

- Impact: number and status visible on the sample page
- Tests: tsc PASS, eslint PASS
- Files: CustomerRequests.tsx, [code]/page.tsx
- Next prompts: deploy
- Reflection: when removing a title, keep an identifier

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
