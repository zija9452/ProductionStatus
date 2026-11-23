---
id: 0263
title: Admin all review articles open
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["work-panel","admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/WorkList.tsx
tests:
 - tsc, eslint
---

## Prompt

mene kaha tha k jo bhi admin review k liye hoga , wo articke by default open rhe ga ?? ye kr dia he ?

nhi a rha he second article open , 1 k bd koi nhi a rha he

## Response snapshot

Checked DB: MR-1001 is a new request (rev 0), both articles stage "admin" with no designer pictures, so the earlier rule (articleTurn) matched none and only the first opened. Admin startOpen now also includes every article with the Admin (article stage "admin"; non-article-wise: request at "admin").

## Outcome

- ✅ Impact: all Admin's articles open on panel open
- 🧪 Tests: tsc + eslint clean
- 📁 Files: 1
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: verified with real data before fixing
