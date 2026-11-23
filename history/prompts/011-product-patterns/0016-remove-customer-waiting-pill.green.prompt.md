---
id: 0016
title: Remove customer waiting pill
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 011-product-patterns
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["conversation","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StaffConversation.tsx
 - tests/e2e/mockup-workflow.spec.ts
 - PROGRESS.md
tests:
 - none run (mockup-workflow e2e updated)
---

## Prompt

Customer is waiting for your reply ye remove kro

## Response snapshot

Removed the red "Customer is waiting for your reply" pill from the staff Conversation header; "Waiting for the customer" pill and the red composer banner stay. e2e assertion switched to the banner text; PROGRESS.md line updated.

## Outcome

- Impact: header pill gone for open customer messages
- Tests: none run
- Files: StaffConversation.tsx, mockup-workflow.spec.ts, PROGRESS.md
- Next prompts: run mockup-workflow e2e
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
