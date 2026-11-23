---
id: 0316
title: Old design asks team name
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["old-design","team-name"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OldDesignDialog.tsx
 - src/components/requests/OrderWizard.tsx
 - src/lib/domain/order.ts
 - src/lib/requests/schemas.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - tests/unit/order.test.ts
tests:
 - npx vitest run tests/unit/order.test.ts (13 passed)
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
---

## Prompt

old design me se team name bhi pucho top pr hi,

## Response snapshot

Old design pop-up: required "Team name" field at the top. Saved on the draft article (`team`), checked in the wizard
and on submit; the order title uses the team name(s) instead of "Old design", the line's design label is
"Old design · <team>", and the tile / sheet / review headings show it.
