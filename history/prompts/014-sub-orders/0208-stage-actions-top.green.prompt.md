---
id: 0208
title: Stage actions at the top
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["production","ui","shortfall"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/StageTop.tsx
 - src/components/work/QuickForward.tsx
 - src/components/work/WorkList.tsx
 - src/app/(staff)/app/work-actions.ts
tests:
 - npx vitest run (309 passed)
 - npx tsc --noEmit, eslint (clean)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye section completely remove kro , or sed to button uper hi do , send to transfer wala , or shortfall ka sb se last me ?? ya kahn dena chahiye he ??

## Response snapshot

- The production stage's "Your action" box was removed (no `boxActions` for stages).
- New StageTop component, next to the panel title:
  - "✈ Complete · send to …" in the theme colour; its pop-up has an optional note and lists open shortfalls.
  - "⚠ Shortfall" right beside it; it opens the shortfall form in a pop-up.
- Shortfall was put at the top (not the very bottom) so it is found when needed but stays secondary to Complete.

## Outcome

- ✅ Impact: every move in the panel is a top button.
- 🧪 Tests: 309 pass.
- 📁 Files: listed above.
- 🔁 Next prompts: e2e production specs that used the "Your action" box need updating.
- 🧠 Reflection: SendIcon is shared between QuickForward and StageTop.
