---
id: 0268
title: Admin send changes button
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","admin","changes"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/RevisionReview.tsx
 - src/components/work/PassOnDialog.tsx
tests:
 - tsc, eslint
---

## Prompt

send changes k button bhi yellow kr do theme wala , and Send Changes To...

admin pr

## Response snapshot

Admin's pass-on button for customer changes ("↩ Send changes…", grey) is now theme yellow-orange with the send icon, text "Send Changes To...". Its pop-up confirm: send icon + "Send changes to <Incharge/designer>" (was "↩ Send changes"). Incharge's button unchanged.

## Outcome

- ✅ Impact: matches "Assign To..." on Admin
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 2
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none

## Follow-up prompt

send changes to , incharge k pas bhi wese hi show ho na

## Follow-up response

Incharge too: "Send Changes To..." in theme colour with the send icon (was grey "↩ Send changes to designer"); pop-up "Send changes to <designer>".
