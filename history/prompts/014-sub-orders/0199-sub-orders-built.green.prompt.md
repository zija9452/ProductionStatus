---
id: 0199
title: Sub-orders and On hold built
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: /sp.implement (by prompts)
labels: ["orders","sub-orders","on-hold","watermark","dispatch","inline-errors"]
links:
  spec: specs/014-sub-orders/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0047_sub_orders.sql
  - src/lib/db/schema/request.ts
  - src/lib/domain/sub-orders.ts
  - src/lib/domain/request.ts
  - src/lib/domain/order-flow.ts
  - src/lib/domain/notifications.ts
  - src/lib/requests/queries.ts
  - src/lib/requests/workflow.ts
  - src/lib/requests/notifications.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(portal)/portal/[tab]/[code]/page.tsx
  - src/app/(staff)/app/work-actions.ts
  - src/components/requests/OrderWizard.tsx
  - src/components/requests/OrderGroup.tsx
  - src/components/requests/HoldBanner.tsx
  - src/components/requests/OrderDetails.tsx
  - src/components/requests/RequestTable.tsx
  - src/components/requests/CustomerRequests.tsx
  - src/components/work/WorkList.tsx
  - src/components/ui/HoldMark.tsx
  - src/components/ui/Pill.tsx
  - src/components/ui/alerts.ts
tests:
  - tests/unit/sub-orders.test.ts (8), request/order-flow/notifications tests added; full unit 305 pass
---

## Prompt

ok (MVP) · ok agy ka bhi complete kro pura · jb tk hold pr he, mockup ka main show ho pic pr or bara sa watermark k on hold or in design ya not approved yet · pic kon si ati he is watermarkk peeche ? qk filhal jersey ki a rhi he ,? q ? jb k ye short he , mjhe pic ka btana · to mockup ka pattern a jaye , · acha mera ek or concern he , kia is trha show krwana on hold thk he bhi ya confusion hogi bd me isse ?? · 3.ok , bs yhi kro · MR-1001: choose a fabric for Jersey. ye fabric input k niche hi aye na error , top pr q a rhahe · mockup not approved yet. ye likha aye , · C:\Users\Administrator\Pictures\Capture.PNG , is ki ui is trha ho k gropu kr do , jersey 1 pr click kro to excel ki jese sizes and cols thr wo a jayen max 10 or us k bd load more link , or phr 10 , is tha se , or neeche se ye sizes ka then unnecessary ho jaye ga remove kr dena

## Response snapshot

- Built feature 014: migration 0047 (applied), order parts OR-n-k, pending articles held, guards.
- Watermark "ON HOLD · Mockup not approved yet". The picture behind it is the sent main Rev, else the customer's reference, else the mockup pattern (no more MR fallback, which caused the jersey bug).
- Staff: On hold chip, grey rows and a banner with Admin cancel. Release on approval and one Admin bell per order.
- Packed parts dispatch together, with an Admin early-dispatch option.
- Customer: group page and a one-row list.
- Wizard: inline field errors; the Review step opens each article's sheet with load more (10 at a time) and no size chips.
- Add-on reuse now matches per article.

## Outcome

- ✅ Impact: order kits with pending designs; held parts can never start
- 🧪 Tests: 305 unit pass, tsc and eslint clean; e2e not written or run
- 📁 Files: 22+
- 🔁 Next prompts: owner browser check; e2e sub-orders.spec; update order-request.spec; commit
- 🧠 Reflection: the MR-image fallback hid a missing picture; showing the article's own picture or pattern is safer

## Evaluation notes (flywheel)

- Failure modes observed: a heredoc broke on an apostrophe; a partial index can't use a new enum value in the same migration
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
