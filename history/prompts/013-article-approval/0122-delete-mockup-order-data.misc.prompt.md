---
id: 0122
title: Delete mockup and order data
stage: misc
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["data-cleanup","requests"]
links: {spec: null, ticket: null, adr: null, pr: null}
files: []
tests:
 - none
---

## Prompt

sb mockup and order data bhi delete kr do
(after confirmation list) ok

## Response snapshot

Deleted 3 mockups (MR-1105, MR-1108, MR-1109; no orders existed) with 7 items, 17 files (+17 Cloudinary files), 51 history, 18 messages, 22 notification reads. mockup_code_seq restarted at 1001; order_code_seq already at 1001 (unused).

## Outcome

- Impact: no requests left; next numbers MR-1001 and OR-1001
- Next: owner adds catalog in Admin and tests
