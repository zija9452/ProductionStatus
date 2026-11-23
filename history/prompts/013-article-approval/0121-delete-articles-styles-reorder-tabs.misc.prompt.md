---
id: 0121
title: Delete articles styles reorder tabs
stage: misc
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","data-cleanup","tabs"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/lib/domain/nav.ts
tests:
 - none
---

## Prompt

article and style ka data delete kr do , and style k bd ayen ge parts
(after confirmation list) ok

## Response snapshot

Admin tabs now Categories → Articles → Styles → Parts. After owner said ok: deleted 4 articles (Jersey, Pants, Trouser, Hoodie), 10 company styles (customer_doc rows) and their 10 Cloudinary pictures (checked 404). 3 requests / 7 items remain with article name; their category link and pattern picture are now empty.

## Outcome

- Impact: catalog empty; owner adds Categories, Articles, Styles, Parts in Admin
- Next: owner tests the wizard; commit on approval
