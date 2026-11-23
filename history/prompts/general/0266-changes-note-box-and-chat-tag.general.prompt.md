---
id: 0266
title: Changes note box and chat tag
stage: general
date: 2026-11-07
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["review","incharge","admin","chat"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/RevisionReview.tsx
 - src/components/requests/ArticleDecide.tsx
 - src/components/work/StaffChat.tsx
tests:
 - npx vitest run (322 passed), tsc, eslint
---

## Prompt

mockup incharge ne changes button pr click kia to note ka option aye na side bar me hi , agr changes chats me click kia to tag kr k aye , jb tk sent na kr den to na ho sent , ye kia bt hui k change pr click kia or incharge pas se hat gyi req

## Response snapshot

Before: ↩ Changes (Incharge / Admin, article-wise mockup) sent the article back at once (quick), then opened the chat. Now:
- Side panel article card: ↩ Changes opens a note box there; nothing goes until "Send changes" (note required); Cancel keeps it.
- Chat: ↩ Changes only starts a reply to that article's pictures in the message box (tagged) with the banner "↩ Sending this passes the changes…"; the changes go with that message (reviewArticles changes + the text as note). ✕ on the reply cancels, nothing sent.
Removed askChatReply (unused).

## Outcome

- ✅ Impact: no accidental send-back; article stays with the Incharge until sent
- 🧪 Tests: 322 passed; tsc + eslint clean
- 📁 Files: 3
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: reused the existing "passing" reply path in StaffChat
