---
id: 0018
title: Remove Send and wait button
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 011-product-patterns
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["conversation","ui","workflow"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StaffConversation.tsx
 - src/components/requests/chat.tsx
 - src/components/work/ActionBox.tsx
 - tests/e2e/mockup-workflow.spec.ts
 - PROGRESS.md
tests:
 - npx tsc --noEmit (clean)
 - npx eslint on changed files (clean)
 - mockup-workflow e2e rewritten, not run
---

## Prompt

send and wait for customer q a rha he , ye na aye , or send ka button input k brabr me aye na

## Response snapshot

Removed the "Send & wait for customer" button from the staff Conversation; only "Send" remains and sits on the same row as the text box (composer row back to no-wrap, textarea min-w-0 flex-1). Server "ask" path left in place but unreachable from the UI (no request moves to "with customer" any more). e2e test rewritten to admin Send -> customer replies with file -> admin answers. tsc + eslint clean.

## Outcome

- Impact: Admin can no longer park a request with the customer from the UI
- Tests: tsc, eslint clean; e2e not run
- Files: listed above
- Next prompts: run mockup-workflow e2e
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
