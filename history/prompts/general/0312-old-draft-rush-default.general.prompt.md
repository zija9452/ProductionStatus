---
id: 0312
title: Normal default and old drafts
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-wizard","deadline","bugfix"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit; eslint
---

## Prompt

by default normal select hoga ?

## Response snapshot

Yes: newDraft has rush false. Found an edge: a draft saved in the browser before this change has no `rush`, so the screen showed Normal but submit would fail zod (rush required). loadSaved now sets rush: !!s.draft?.rush.

## Outcome

- ✅ Impact: old drafts submit as Normal
- 🧪 Tests: tsc, eslint
- 📁 Files: 1
- 🔁 Next prompts: none
- 🧠 Reflection: checking the default path found the saved-draft case
