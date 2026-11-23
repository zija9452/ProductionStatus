---
id: 0158
title: Inputs with 2px corners
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["ui","inputs"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/components/ui/Field.tsx
 - src/components/ui/ListControls.tsx
 - src/components/requests/chat.tsx
 - src/components/work/ShortfallForm.tsx
tests:
 - none (class changes)
---

## Prompt

baki sb k input ko bhi itna hi kr do , jitne bhi input a rhe hen

## Response snapshot

All inputs now 2px corners: shared Input/Select/Textarea class (Field.tsx), the search box (was pill-round) and search-row fields, chat message box, shortfall qty box.

## Outcome

- Impact: consistent near-square inputs app-wide
- Next: owner checks
