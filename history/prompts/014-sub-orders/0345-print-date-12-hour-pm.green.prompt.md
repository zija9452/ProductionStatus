---
id: 0345
title: Print date name, 12-hour PM
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["time-format","print-date"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/time.ts
 - src/components/work/WorkList.tsx
 - src/components/admin/AdminList.tsx
 - src/components/requests/chat.tsx
 - src/components/work/ShortfallList.tsx
tests:
 - npx vitest run tests/unit
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

print date ho nam
15:02 a rha he q ? 12 k me aye time 24 me nhi
(mid-turn) PM capital letter

## Response snapshot

"Printed" → "Print date" (column and panel). All staff/chat times now 12-hour (hour12) with AM/PM in capitals via
ampm() in src/lib/domain/time.ts: WorkList (when, dateTime), AdminList history, chat times, ShortfallList.
