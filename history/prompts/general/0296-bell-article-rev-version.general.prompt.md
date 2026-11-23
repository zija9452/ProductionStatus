---
id: 0296
title: Bell shows article and its Rev
stage: green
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
 - src/lib/domain/articles.ts
 - src/lib/requests/notifications.ts
tests:
 - npx tsc --noEmit
 - npx eslint (both files)
 - one-off tsx script against dev DB: MR-1003 bell row "A1 · Rev 3.2 ready for your review"
---

## Prompt

rev bhi ayen na , ya nhi
ok

## Response snapshot

Recommended showing the article's own version. Added `submittedArticles(items, files, history, rev)` in domain/articles.ts ("A1 · Rev 3.2", two joined, more → "N articles", using articleVersion). listNotifications loads items/mockup_rev files/customer-change rows for article-wise "Submitted Rev N" rows (3 batched queries, only when such rows exist) and replaces "Rev N ready"/"New pictures ready" with the article label on Admin and Incharge bells. Falls back to "New pictures ready" when no article pictures of that rev exist.

## Outcome

- ✅ Impact: bell says which article and version (verified on dev DB)
- 🧪 Tests: tsc, eslint, DB script
- 📁 Files: 2
- 🔁 Next prompts: "Ready for your review" (Approved by Incharge) rows could also name the article
- 🧠 Reflection: the request-wide rev number should never reach people on article-wise MRs
