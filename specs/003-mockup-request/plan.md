# Implementation Plan: Customer Mockup Request

**Branch**: `003-mockup-request` | **Date**: 2026-10-20 | **Spec**: [spec.md](./spec.md)

## Summary

Request data model (shared later by orders), a 3-step client wizard with a device-saved draft and direct
signed uploads, one server action that validates and writes the whole request atomically, customer list and
request page, and Admin Mockups/Inbox work lists with the prototype detail panel.

## Technical Context

TypeScript strict · Next.js 16.4 App Router · Drizzle (neon-http `db.batch` for atomic multi-insert) · zod 4 ·
Cloudinary (image for images/PDF, raw for everything else) · no new packages.
Constraints: customer sees only own rows; requests immutable after submit; file bytes never pass through Vercel.

## Constitution Check

I fidelity (prototype `wizard/step0/step1/step3/reqTable/detail/ws/idetail`) PASS · III isolation (customerId on
every query, key prefix check on files) PASS · IV history row on submit PASS · VI locked PASS · VII domain tests
first (`lib/domain/request.ts`: validation, design renumber, codes, customer stage) PASS · IX simplicity PASS.

## Design

- **Tables**: `request` (id uuid = draft id, code unique, type mockup|order, kind, customerId, title, notes,
  neededBy, at holder enum, designerId, rev, backs, customerChanges, started, locked, parentCodes text[],
  termsVersion, submittedAt), `request_design` (requestId, key int, label), `request_item` (requestId,
  categoryId, categoryName, designKey, notes, fabric, route, sizes jsonb), `request_file` (requestId, scope
  design|item|mockup_rev|print_rev|reply, designKey, itemId, rev, provider, key, name, mime, size),
  `request_history` (requestId, at, fromLabel, toLabel, action, note, rev, actorId). Sequences
  `mockup_code_seq` (1001), `order_code_seq` (2001).
- **Keys**: `customers/<folderSlug>/requests/<requestId>/{designs,items}/<time>-<file>`; submit checks every key
  starts with the customer's prefix for that request id.
- **Domain** (`lib/domain/request.ts`, pure + tests): `validateMockupStep`, `removeDesign` (renumber, move items
  to Design 1), `formatCode`, `customerStage`, `holderLabel`.
- **Server actions** (`app/(portal)/portal/[tab]/actions.ts`): `createRequestUpload`, `submitMockupRequest`
  (idempotent on request id; batch insert request, designs, items, files, history).
- **Customer UI**: `/portal/mockup` list, `/portal/mockup/new` wizard (`components/requests/MockupWizard.tsx`,
  draft in localStorage per customer), `/portal/mockup/[code]` page.
- **Staff UI**: `components/work/WorkList.tsx` (prototype `ws` table + `idetail` panel); Admin `mockups` and
  `inbox` pages read `lib/requests/queries.ts`.

## Complexity Tracking

None.
