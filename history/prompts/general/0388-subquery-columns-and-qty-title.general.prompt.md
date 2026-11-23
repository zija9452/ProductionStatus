---
id: 0388
title: Subquery columns fix and qty title
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["bug","sql","lists","panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/lib/requests/notifications.ts
 - src/lib/requests/customer-approvals.ts
 - src/components/work/WorkList.tsx
tests:
 - live check: style / category / parts / print date now read correctly; unit 453 passed
---

## Prompt

C:\Users\Administrator\Pictures\Capture.PNG ye q empty a rhe hen , in ki details nhi he kia ?? (Categories and Style & Cut "–" in the list)

(mid-turn) order me qty bhi upr likhi a ajye , at k andaza ho sky k kitne peice hen na / 19 qty

## Response snapshot

Cause: in select lists drizzle writes an outer column bare ("id", "source_item_id"), so inside a sub-select it meant
the sub-select's own row. Category / Style & Cut were null; also Print date, Transfer date, parts count ("1 of n"),
test print changes / print revs in lists, notification part counts and the With-customers waiting count. All such
sub-selects now name the outer table ("request"."id", "request_item"."source_item_id"). Verified against live data.
Order side panel title adds "· 19 Qty".

## Outcome

- ✅ Impact: list columns and counts correct
- 🧪 Tests: unit pass; live query check
- 📁 Files: listed above
- 🔁 Next prompts: browser check, commit
- 🧠 Reflection: WHERE clauses were fine (drizzle qualifies there); only select-list sub-selects were wrong

## Evaluation notes (flywheel)

- Failure modes observed: silent wrong values from unqualified columns
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
