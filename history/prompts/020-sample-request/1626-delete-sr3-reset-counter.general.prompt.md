---
id: 1626
title: Delete SR-00003 and reset counter
stage: misc
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","data"]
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

Build Error
Export approveSampleDesign doesn't exist in target module
(...same build error pasted again...)

 counter reset and delete this

## Response snapshot

approveSampleDesign is in sample-actions.ts (line 186); the error was the dev server's old build, both files touched to rebuild. Deleted SR-00003 and its order SR-00003-1 (no shortfalls, estimate not invoiced; estimate deleted too) and reset sample_code_seq so the next sample is SR-00001.

## Outcome

- Impact: no samples left; counter at 1
- Tests: none
- Files: none
- Next prompts: test a new sample end to end
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: stale dev build after a fix
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
