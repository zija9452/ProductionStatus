---
id: 0491
title: Don't load history for non-admins question
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["history", "performance", "advice"]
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

load bhi na ho , jb dikhaya nhi jata to, faltu me heavy hoga data lene me server

## Response snapshot

Checked: request history (r.history) feeds ~20 things in the staff panel besides the History table (test print rounds / TP Rev, print file Rev numbers, article versions, stage dates "Cutting date", "note for you", last forward note, deadline changes, sent-back rows, Camera's last send). Not loading it would break those. It is one small query per opened request (tens of rows, a few KB), chat-only rows already dropped for non-admins; not heavy. Recommended keeping it; offered a trimmed version (only needed rows, notes stripped) if wanted. No code change.

## Outcome

- ✅ Impact: honest advice, nothing broken
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner decides
- 🧠 Reflection: none
