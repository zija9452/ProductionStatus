---
id: 0132
title: Loader in center of screen
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","ui","loader"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/admin/AdminList.tsx
tests:
 - tsc, eslint pass; not tried in browser
---

## Prompt

loading likha hua beech me nhi ata page k?? or pura page ka he na wo ??

## Response snapshot

It covered only the list area (list + open panel dimmed), chip near the top. Now the list still dims, and a bigger "Loading…" chip with spinner sits fixed in the middle of the screen. Tabs/toolbar stay usable.

## Outcome

- Impact: loader clearly visible
- Next: owner checks in browser
