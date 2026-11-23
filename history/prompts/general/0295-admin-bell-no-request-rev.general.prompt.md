---
id: 0295
title: Admin bell no request-wide Rev
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["notifications","revisions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/notifications.ts
 - src/lib/requests/notifications.ts
tests:
 - npx tsc --noEmit
 - npx eslint (both files)
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye rev 5t ko q show kr rhahe jb k ye to 2.3 he
[interrupted] 3.2 he

## Response snapshot

Admin bell showed the raw history action "Submitted Rev 5" (request-wide upload counter) when a designer self-reviews straight to Admin. notifText now maps it to "Rev N ready for your review"; for article-wise requests the Admin branch replaces it with "New pictures ready for your review" (same rule the Incharge/designer bell already used). Old bell rows also change, since the text is built at read time.

## Outcome

- ✅ Impact: Admin bell no longer shows a misleading Rev number on article-wise MRs
- 🧪 Tests: tsc + eslint clean; owner browser check pending
- 📁 Files: 2
- 🔁 Next prompts: optionally show "A1 · Rev 3.2" (needs the article version per bell row)
- 🧠 Reflection: the request-wide rev counter leaks wherever raw actions are shown
