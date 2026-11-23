---
id: 0583
title: Confirmation question or picture
stage: green
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "validation", "ui"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/confirmation.ts
 - src/lib/requests/confirmations.ts
 - src/components/work/ConfirmationTop.tsx
 - tests/unit/confirmation.test.ts
tests:
 - unit confirmation 38 pass; typecheck; lint
---

## Prompt

whole order confirmation me question ya pic koi ek lazmi he na

isse pehle send wala button top wala disable rhe

## Response snapshot

A question now needs words or at least one picture (hasQuestion, checked in the browser and on the server). The error reads "Write the question or add a picture." The "(Optional)" mark on Pictures is removed. The top Send button stays disabled until there is a question or an uploaded picture, and while a picture is still uploading.

## Outcome

- ✅ Impact: no empty confirmation; Send off until ready
- 🧪 Tests: unit, typecheck, lint
- 📁 Files: listed above
- 🔁 Next prompts: phase 3 (pieces)
- 🧠 Reflection: none
