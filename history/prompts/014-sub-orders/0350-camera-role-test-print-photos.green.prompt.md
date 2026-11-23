---
id: 0350
title: Camera role for test print photos
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["camera","role","test-print","migration","notifications"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/auth.ts
 - src/lib/db/schema/request.ts
 - drizzle/0058_camera_role.sql
 - drizzle/meta/_journal.json
 - src/lib/domain/roles.ts
 - src/lib/domain/admin-rules.ts
 - src/lib/domain/request.ts
 - src/lib/domain/mockup-flow.ts
 - src/lib/domain/order-flow.ts
 - src/lib/domain/nav.ts
 - src/lib/requests/lists.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/workflow.ts
 - src/lib/requests/notifications.ts
 - src/lib/realtime/signal.ts
 - src/app/(staff)/app/work-actions.ts
 - src/app/(staff)/app/notification-actions.ts
 - src/app/(staff)/app/layout.tsx
 - src/components/ui/Pill.tsx
 - src/components/work/TestPrintPhotos.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/order-flow.test.ts
tests:
 - npx vitest run tests/unit (432 passed)
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

1. ek sath , 2. camera hamesha hota he , 3.filhal sirf test print
(mid-turn) jb designing me ajaye to wo recieved keh de k hogya received to wo inbox se hat jaye or mbl sejb pics den admin ko
(mid-turn) lekin agr test print ka color thk na aye , or dubara req dalni ho incharge ko designer ko , to wo kia kre ?

## Response snapshot

New role + holder "camera" (migration 0058). Cutting's Complete on a test print → at "camera" (row to "Camera", bell)
plus a "Test print with Camera for photos" row to the Filing Incharge (bell). Camera (no department, phone): sidebar
Test prints / Sent to Admin, lean panel with approved mockup, "📷 Take photos" (upload via the staff message upload,
allowed for Camera) → tp_photos → Admin. Filing Incharge: the order in their Inbox with "✓ Received" (history row,
takes it off the Inbox via hideReceivedSamples) and "↩ Not right" (note → back to designer, same TP Rev); no photo
button any more. Admin creates the account in Administration with role "Camera".
