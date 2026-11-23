---
id: 0017
title: Fix squeezed chat composer
stage: green
date: 2026-10-26
surface: agent
model: claude-opus-5-5
feature: 011-product-patterns
branch: 011-product-patterns
user: Zija Yaseen
command: none
labels: ["bugfix","conversation","layout"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/chat.tsx
tests:
 - none (user to check in browser)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG msg sent krne pr layout kharab ho gya he q ?

## Response snapshot

After sending, the empty textarea (field-sizing: content) shrank to its placeholder width and the Send / Send & wait buttons on the same row squeezed it into a thin column. Fix in Composer: row now flex-wrap, textarea flex: 1 1 14rem with min-w-0, so in the narrow side panel the buttons drop to their own line and the text box keeps full width.

## Outcome

- Impact: composer stays usable in the narrow Inbox panel and on the customer page
- Tests: none run
- Files: src/components/requests/chat.tsx
- Next prompts: run mockup-workflow e2e
- Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment: n/a
