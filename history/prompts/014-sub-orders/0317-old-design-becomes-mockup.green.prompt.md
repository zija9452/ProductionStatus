---
id: 0317
title: Old design becomes approved mockup
stage: green
date: 2026-11-11
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["old-design","mockup","add-on","migration"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/request.ts
 - drizzle/0055_old_design.sql
 - drizzle/meta/_journal.json
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(staff)/app/work-actions.ts
 - src/lib/requests/queries.ts
 - src/components/ui/Pill.tsx
 - src/components/work/OldDesignPictures.tsx
 - src/components/work/RevisionReview.tsx
 - src/components/work/WorkList.tsx
 - src/components/requests/RequestTable.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/components/requests/OrderGroup.tsx
 - src/components/requests/OrderWizard.tsx
tests:
 - npx vitest run tests/unit (427 passed)
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

jese hi order de to mockup me show ho jaye , qk a to gya he design , then admin ya incharge ya designer koi bhi lga skta he old ref images, to wo show ho jayen , then order chla jaye to normally addon order me bhi show ho '

(Answers: one MR per team; staff add pictures on the MR page, customer sees them too; "Old design" tag on MR and order.)

## Response snapshot

Migration 0055 adds request.old_design (applied). Submitting an order with old designs creates one approved,
article-wise MR per team (at done, Rev 1 = customer's pictures, main first); the order line points to that MR article
(sourceItemId, mockupCode, parentCodes), so tiles show "Ordered in" / "Delivered in" and Add-on works. Staff (Admin,
Incharge, designer who can open it) get "Add pictures" + "Make main" on each approved old design article card
(createOldDesignUpload / addOldDesignPictures / setOldDesignMain). "Old design" tag (OldTag) on lists, page headings,
order group and wizard tiles.
