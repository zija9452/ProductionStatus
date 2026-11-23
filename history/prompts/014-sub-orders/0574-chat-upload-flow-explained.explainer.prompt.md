---
id: 0574
title: Chat upload flow explained
stage: explainer
date: 2026-11-19
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["chat", "uploads", "explainer"]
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

best practice he na ye ? short me flow btao

## Response snapshot

Yes, this is the standard pattern: upload into a pending (staging) area, confirm on send, and let a lifecycle cleanup remove what is left. Gave the short flow: attach → pending upload; send → message saved; ✕ → deleted now; never sent → deleted after 24 h. One difference from best practice: large apps run the cleanup on a fixed schedule (cron), while here an upload starts it, at most every 6 hours. A cron can be added at deploy.

## Outcome

- ✅ Impact: explained only
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: cron at deploy (optional)
- 🧠 Reflection: none
