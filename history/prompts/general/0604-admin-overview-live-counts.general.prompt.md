---
id: 0604
title: Admin overview live counts
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["overview", "admin", "counts", "reports-pending"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/page-counts.ts
 - src/app/(staff)/app/layout.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/ui/Layout.tsx
tests:
 - npx tsc --noEmit (clean)
 - DB check: request rows by type/at (mockup done 1, order designer 1, order packing 1)
---

## Prompt

admin overview me ye data q fetch nhi he , zero q a rhahe
(follow-up) hn bna do ,or mjhe admin pr do reports chahiye hen date picker k according ui best and real word advance rkhna he , is ki details me bd me dun gi jb tm ye bna lo

## Response snapshot

Overview tiles were hardcoded 0. Moved the sidebar count logic into shared `pageCount()` (src/lib/requests/page-counts.ts), used by the sidebar and by new `overviewTiles()`. Tiles now live and clickable: Inbox (same as sidebar), Mockup team (mockups at incharge/designer), Filing team (orders at incharge/designer/checker/camera), With customers, In production, Done (orders dispatched). Reports with date picker: waiting for owner's details.
