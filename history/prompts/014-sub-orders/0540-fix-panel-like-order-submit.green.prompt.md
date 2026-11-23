---
id: 0540
title: Fix panel like order submit
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","designer","machine","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/SfTop.tsx
 - src/components/work/ShortfallList.tsx
 - src/app/(staff)/app/shortfall-actions.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/db/schema/shortfall.ts
 - drizzle/0090_shortfall_machine.sql
 - drizzle/0091_drop_shortfall_machine.sql
 - drizzle/meta/_journal.json
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed files (pass)
 - npx vitest run (600 passed)
---

## Prompt

send to incharge ka button uper ho na , whi usi trha machine select or kis ko bhejna he wese hi uaye na

(mid-turn) machine ka naya col q ?? order me jesehe wese hi do na

## Response snapshot

Fix panel now like an order's Upload & submit: Cancel + Send to Incharge in the head bar; under the files, Machine
(optional, starts at the order's machine, Admin's active machines) and Send to (Filing Incharge with name, the only
place a fix goes now). Machine is saved on the order (request.machine) in the same transaction, no column of its
own: 0090 had added shortfall.machine, 0091 drops it (applied, column was empty). Shortfall panel shows Machine.
Checker / another designer as Send to for shortfalls not built (shortfall flow has no check step); asked.
