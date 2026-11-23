---
id: 0140
title: Remove articles from category view
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/NamedAdmin.tsx
tests:
 - tsc, eslint pass
---

## Prompt

category view se article hta do,

## Response snapshot

Categories tab: removed the "Articles" column and the "Articles choose their category…" note in its panel. Parts tab keeps both.

## Outcome

- Impact: cleaner Categories list/panel
- Next: owner checks
