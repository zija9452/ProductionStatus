---
id: 0462
title: Shipment box number and weight required
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shipment", "validation"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
 - src/app/(staff)/app/shipment-actions.ts
 - src/lib/requests/shipments.ts
 - src/lib/db/schema/shipment.ts
 - drizzle/0082_shipment_box_required.sql
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
 - drizzle-kit migrate (applied)
---

## Prompt

Box # (Optional)
Box weight (kg) (Optional) ye optonal nhi hen

## Response snapshot

Box # (1 or more) and Box weight (more than 0) are required: no "(Optional)", Save stays off until both are filled, server rejects without them, DB columns NOT NULL (migration 0082).

## Outcome

- ✅ Impact: every shipment has a box number and weight
- 🧪 Tests: tsc, eslint, migration
- 📁 Files: see list
- 🔁 Next prompts: owner browser check
- 🧠 Reflection: none
