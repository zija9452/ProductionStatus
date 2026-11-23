---
id: 0351
title: OR-1006-1 back to Cutting
stage: misc
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["data","test-print","camera"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none (database only)
tests:
 - none
---

## Prompt

cutting me wapis do req , mene again krna he ye yest

## Response snapshot

OR-1006-1 (old flow: at incharge, test print ready) set back to at cutting, test_print printing; its last "Test print
done" history row (Cutting → Filing Incharge, 11 Nov 10:30) removed, so Cutting's Complete now sends it to Camera.
