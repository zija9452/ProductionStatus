---
id: 0315
title: Old design make main picture
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["old-design","main-picture"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OldDesignDialog.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/lib/requests/queries.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

iold design pop up me bhi make main wal aoption rkho jese hota he

## Response snapshot

Old design pop-up: first picture shows "Main", others "Make main" (moves it first). On submit the first picture is
saved with is_main; order part picture prefers the main one.
