---
id: 0146
title: Parts search like articles
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","search","parts"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/NamedAdmin.tsx
tests:
 - tsc, eslint pass
---

## Prompt

style or parts me bhi article wala search logic rkhni he .

## Response snapshot

Styles already had it (Search button → Article dropdown + Style name). Parts now too: Search button → Article dropdown (parts that article uses) + Part name; name search matches the part name only.

## Outcome

- Impact: same search on Articles, Styles, Parts
- Next: owner checks
