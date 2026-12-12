---
id: 1605
title: Sample part 1 tabs and request
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: 020-sample-request
branch: main
user: owner
command: chat
labels: ["sample","portal","admin","migration"]
links:
  spec: specs/020-sample-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0134_sample_request.sql
 - src/lib/db/schema/request.ts
 - src/lib/domain/request.ts
 - src/lib/domain/search.ts
 - src/lib/domain/nav.ts
 - src/lib/domain/access.ts
 - src/lib/requests/lists.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/schemas.ts
 - src/lib/requests/create-sample.ts
 - src/lib/requests/notifications.ts
 - src/components/requests/SampleForm.tsx
 - src/components/requests/RequestTable.tsx
 - src/components/requests/CustomerRequests.tsx
 - src/components/work/WorkList.tsx
 - src/components/ui/Pill.tsx
 - src/components/ui/nav-icons.ts
 - src/components/portal/PortalShell.tsx
 - src/app/(portal)/portal/layout.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/(portal)/portal/[tab]/new/page.tsx
 - src/app/(portal)/portal/[tab]/[code]/page.tsx
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/app/(staff)/app/new-order/actions.ts
 - src/app/(staff)/app/new-order/customer-pick.tsx
 - src/app/(staff)/app/new-sample/page.tsx
 - specs/020-sample-request/plan.md
tests:
 - tests/unit/sample-request.test.ts
 - tests/unit/nav.test.ts
---

## Prompt

ok start , and theme code consistency rhe , admin me all order k neeche Sample ka tab dena , isi trha customer me bhi

(mid-turn) and ui me bhi consistency rhe

## Response snapshot

Built part 1 on main: migration 0134 (request.sample, sample_code_seq) applied; SR-00001 codes; Admin "Samples" under All Orders with "+ Add Sample" (customer pick, same form); customer "Sample request" tab under Order request (list, form with pictures + one text box, detail page); Sample tag (same shape as Old design); own sidebar badge; samples left out of Mockups/All Orders/portal mockup and order tabs; notifications open the sample list. Reused existing components (Panel, Field, Textarea, FileTile, AddFileTile, LockNote, Button, SendingOverlay, RequestTable, WorkList, CustomerPick). Plan.md written with parts 2–5.

## Outcome

- Impact: part 1 of 5 done; Admin can't approve yet (part 2)
- Tests: tsc PASS, eslint PASS, unit 934/934 PASS
- Files: see list
- Next prompts: part 2 Admin Approve / Ask / Decline
- Reflection: flag on request row keeps every flow reusable

## Evaluation notes (flywheel)

- Failure modes observed: nav tests listed exact menus; updated
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS, unit PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): browser check of the Sample tab when owner asks
