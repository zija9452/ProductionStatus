---
id: 0431
title: Paper GSM label
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing", "paper", "admin", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/ProductionAdmin.tsx
tests:
 - npx tsc --noEmit (pass)
---

## Prompt

paper gsm

## Response snapshot

"Sizes & GSM" list column header "GSM" → "Paper GSM", and the side panel field label "GSM" → "Paper GSM" to match.

## Outcome

- ✅ Impact: consistent naming with Paper brand / Paper size
- 🧪 Tests: tsc clean
- 📁 Files: src/components/admin/ProductionAdmin.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
