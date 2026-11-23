---
id: 0160
title: Remove delete hint text
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","admin"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/CatalogForms.tsx
tests:
 - tsc pass
---

## Prompt

Remove it for good. ye text remove kro hr jga se

## Response snapshot

Removed "Remove it for good." from the shared Delete row (all Admin forms); the Delete button now sits alone on the right under the divider line.

## Outcome

- Impact: cleaner delete row
- Next: none
