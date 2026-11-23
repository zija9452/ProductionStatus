---
id: 0310
title: Deadline cards with meaning
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-wizard","deadline","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit; eslint (owner browser check pending)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG is ki ui achi nhi lg rhi he , or advance and ui friendly kro
(answers) Cards + matlab (Recommended); Rush pe extra charge

## Response snapshot

Screenshot was the earlier radio version. Showed 3 mockups and 3 wordings; owner picked cards with meaning and "extra charges may apply". Built: full-width Deadline group, two cards (🕐 Normal · Usual production time; 🔥 Rush · Priority · extra charges may apply), selected card brand border + soft fill (Rush in warn colours) + ✓ badge, radio hidden with focus ring, one column on phones; Notes below full width.

## Outcome

- ✅ Impact: customer sees what each choice means
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: Rush orders on top of staff lists (offered)
- 🧠 Reflection: the screenshot was stale; checking it avoided "fixing" the wrong version
