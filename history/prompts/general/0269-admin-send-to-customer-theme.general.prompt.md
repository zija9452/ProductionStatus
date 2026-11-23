---
id: 0269
title: Admin send to customer theme
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/ArticleDecide.tsx
 - src/components/work/RevisionReview.tsx
 - tests/e2e/article-approval.spec.ts
tests:
 - npx vitest run, tsc, eslint
---

## Prompt

send to customer button bhi theme wala admin me

## Response snapshot

Admin's article "✓ Send to customer" (panel and chat) is now theme yellow-orange with the send icon, text "Send to customer". The select bar "Send selected to customer" also theme colour. ArticleAnswer gets okPrimary/okIcon, SelectedBar gets primary. e2e names updated (not run). Non-article-wise "Send mockup to customer" was already theme colour.

## Outcome

- ✅ Impact: Admin send buttons consistent
- 🧪 Tests: unit pass; tsc + eslint clean
- 📁 Files: 3
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
