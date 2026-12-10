---
id: 1484
title: Seed orders and paid minus
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","test-data","pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - scripts/seed-billing-orders.mts
 - scripts/stubs/register.mjs
 - scripts/stubs/hooks.mjs
 - scripts/stubs/next-cache.mjs
 - scripts/stubs/next-cache.cjs
 - src/lib/reports/invoice-pdf.ts
 - src/components/billing/InvoiceDetails.tsx
tests:
 - npx vitest run tests/unit/invoice-pdf.test.ts (pass)
 - npx tsc --noEmit (pass)
---

## Prompt

bht saray order dalna , or data blkl thk dalna un ka , not invoiced me , dekh lena jin k price hon wo fabric use krna bs

(mid-turn) or meri inv 00001 is me kitni amount bn rhi thi total ki or inv me kitni ayo qk in me kit price ayen hen na

−$948.00 pdf me paid amount k sath minus to htao

## Response snapshot

Seed script (createOrder as Admin, real estimates) made OR-00003…OR-00045 for ss sports: 26 fully priced (MR-00006 Fleece 200, half kits with matched sizes; $11,554.00 not invoiced); 17 earlier ones (Polyzone 160 / Mesh 280, kit-only prices) are "price on request" and can't be invoiced: asked to delete them; flagged app gap (kit-only pricing can't be billed). Script runs outside Next with a no-op next/cache stub. INV-00001: estimates $442 + $512 = $954; invoice $948 (OR-00002 kit pairs $6 less). Removed the minus before Paid and Advance on the invoice PDF and the invoice side panel (Discount keeps its minus).

## Outcome

- Impact: billable test data; PDF reads Paid $948.00.
- Pending: delete 17 unbillable orders? kit-only pricing fix?
