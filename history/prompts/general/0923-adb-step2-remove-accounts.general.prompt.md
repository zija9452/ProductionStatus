---
id: 0923
title: ADB step 2 remove accounts
stage: general
date: 2026-11-27
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["kiosk","adb","accounts"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

copy kch nhi krna , tablet se kch he hi nhi us me ,. agy

## Response snapshot

No backup needed. Step 2 in detail: Settings → Accounts and backup → Accounts (Manage accounts) → each Google and Samsung account → Remove account → confirm (may ask PIN/password); Samsung account may need its password. Check list empty (no accounts). Report back.

## Outcome

- ✅ Impact: step 2 guided.
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: step 3 screen lock
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
