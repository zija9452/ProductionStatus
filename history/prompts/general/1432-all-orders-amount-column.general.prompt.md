---
id: 1432
title: All Orders amount column admin only
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["orders", "estimate", "admin", "pricing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/estimate.ts
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/WorkList.tsx
 - tests/unit/estimate.test.ts
tests:
 - tsc, eslint, unit tests (852); no browser test (user's rule)
---

## Prompt

department col k bd add kro , kitna bill hua is order ka customer ko ? or kia mjhe ek boll dikhna chahiye he ya alg alg ?? admin pr to alg aye ga or staff k pas?

Follow-up: ok , leki hover pr bhi full amount nhi

## Response

"Amount" column after Department in Admin's All Orders / Inbox columns: each order part's own amount (its lines + its share of the rush: percent by its priced amount, flat by its pieces), "–" for mockups or no estimate; no whole-order total anywhere, not even on hover. Amounts only computed and sent for Admin (listRequestPage amounts option on the orders/inbox pages and in moreRequests when the active role is admin); other roles never receive them. New domain partTotals with 3 unit tests.

## Outcome

- ✅ Impact: Admin sees what each part is billed at
- 🧪 Tests: 852 unit tests pass
- 📁 Files: listed above; not committed
- 🔁 Next prompts: show invoiced amount once invoices exist
- 🧠 Reflection: keep prices off non-admin payloads, not just hidden
