---
id: 0045
title: Remove team notes show admin note
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: none
branch: 009-notifications
user: Zija Yaseen
command: none
labels: ["conversation","incharge","designer","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StaffConversation.tsx
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/workflow.ts
 - tests/e2e/mockup-workflow.spec.ts
 - PROGRESS.md
tests:
 - tsc, eslint clean; vitest all pass; e2e updated not run
---

## Prompt

(pasted: Team notes panel text) team notes hata do na , or ye bhi na nazar aye incharge an bd designers ko , bs ek text ki form me jo admin ne kaha he wo aye , or desgner ko asign krna , or again admin se kch puchna ho wo aye niche ,

## Response snapshot

Removed the Team notes / Internal notes feature (UI tab, server action, workflow function). Conversation panel is Admin-only and shows the customer thread. Incharge/designers see a "Note from <who> · <action>" text box (latest move note, chat rows already stripped server-side) right above their action box (assign designer / back to Admin with a question). e2e updated: Admin forwards with a note, Incharge sees the note and no conversation or customer text.

## Outcome

- Impact: simpler staff panel; Admin is the only channel to the customer
- Tests: unit pass; e2e updated not run
- Files: listed above
- Next prompts: run e2e, commit
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
