---
id: 0535
title: Shortfall reasons and admin create
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","reasons","admin","chips"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/db/schema/shortfall.ts
 - drizzle/0088_shortfall_reasons.sql
 - drizzle/meta/_journal.json
 - src/app/(staff)/app/administration/shortfall-reason-actions.ts
 - src/components/admin/ShortfallReasonsAdmin.tsx
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/lib/domain/nav.ts
 - src/lib/requests/shortfalls.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/ShortfallForm.tsx
 - src/components/work/ShortfallCreate.tsx
 - src/components/work/ShortfallList.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/components/work/WorkList.tsx
 - src/components/work/StageTabs.tsx
 - src/components/admin/AdminList.tsx
 - src/components/work/AfterApprovalChanges.tsx
 - src/components/requests/OrderWizard.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint on changed folders (pass)
 - npx vitest run (599 passed)
 - npm run db:migrate (0088 applied)
---

## Prompt

printing se finshing tk na , packing me hm ne option rkha he nhi bnti udhr shortfall ? qk finishing se finalize ho kr agy brhta he , ya rkhun ye bhi,  packing me bhi a skti he ?hn recommended, or note ki jga reasons do option me , or reasons admin me create kr den ge depart wise , k printing ho to ye reason ho skte hen finishing hon to ye , cutting hon to ye , or other k khud se type kr sken , admin me kesa hona chahiye he ? ye dynamic rkhna he , bnao , or best practices k sath , or shortfall page pr merged and total pr counting nmb na aye chips pr , sirf open pr aye

(mid-turn) paper brand ink brand in pr chips nhi chahiye he , chips sirf inbox pr chahiye thi , sb dept k, bs

(mid-turn) or dummy reason bhi dal dena filhal , or administration ki ui hk kro side bar ki , ye sb bht complicate ho rha he na , samjhna mushkil ho jaye ga , dept me users employes ka data , then other me or dept names aye , samjh hi nhi a rha he

## Response snapshot

New shortfall_reason table (dept, text, active, sort, unique dept+text); shortfall gets reason (text snapshot) and
reason_id (FK set null); note kept for old rows. Admin → Shortfall reasons (chip per department). Report forms: Note
replaced by required Reason (department's ready reasons + Other with text), validated on the server. Admin "+ Create
shortfall" on Shortfalls page: pick an order at Printing–Finishing, same form at the order's stage; server enforces
reportsShortfalls for everyone. Shortfalls page chips: count only on Open. Chip counts only on Inbox/stage queue pages
(removed from Admin lists, Completed, Admin production pages, After approval, Order wizard). Dummy reasons script
ready but Neon DNS failed (EAI_AGAIN); not inserted yet. Packing shortfall and admin sidebar regrouping proposed, awaiting yes.
