---
id: 1629
title: Transfer form crash fix and answered counter
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","transfer","bug"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/TransferRunForm.tsx
tests:
 - none
---

## Prompt

(pasted dev server log) TypeError: Cannot read properties of undefined (reading 'answer') at TransferRunForm (src/components/work/TransferRunForm.tsx:108:77) … ⨯ TypeError: Cannot convert undefined or null to object at Object.entries … GET /api/sync/read?what=details&kind=detail&page=queue&codes=SR-00001-2 500

(mid-turn) 0 of 4 answeredye nhi tha order me , mene ye nhi rklha tha transfer k side panel me , ye kb aya ? ye tm ne bs sample me rkha he ?

## Response snapshot

The crash was from my previous change: the question list dropped "Test print checked" for samples but the card still rendered (it checked testRun, not noTp); fixed. The server 500s (Object.entries) all happened at 05:04 while the files were being changed; none after the rebuild at 05:05; full stack not in the dev log. "N of M answered" is not new and not sample-only: it was added to the Transfer form on 2026-12-10 (commit 404dd2b) for every order ("2 of 5" on a normal order, "0 of 4" on a sample, which has no test-print question).

## Outcome

- Impact: Transfer form opens on sample orders
- Tests: tsc PASS, eslint PASS
- Files: TransferRunForm.tsx
- Next prompts: report if the sync 500 comes back
- Reflection: a list and its rendering must use the same condition

## Evaluation notes (flywheel)

- Failure modes observed: half-applied condition crashed the form
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
