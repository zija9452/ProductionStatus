---
id: 0386
title: TP approval off on accept
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["test-print","after-approval","approval"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/order-flow.ts
 - tests/unit/order-flow.test.ts
 - src/components/work/WorkList.tsx
tests:
 - unit 453 passed (new case in order-flow.test.ts)
---

## Prompt

jb hm after approval change sreq accept kr len to customer k pas s eapproved hat jaye , sb k pas se bhi

(also earlier: "hr br printed transfer ki details na aye last ne wale ki ayen bs sirf test print me hi ho aesa" / "baki overwrite kr den ge ? ya history me saved rkhen ge ?")

## Response snapshot

testPrintRounds: "Change accepted · test print" not followed by "Test print approved · Rev n" turns the approved TP
Rev into "changes asked" (by Customer, with the request's note), so tpApproved is null and every screen (customer card,
staff test print card, After approval) stops showing it approved; approving another Rev instead still keeps one.
Derived from history, so it also fixes orders accepted before. Panel shows only the latest print / transfer run; all
runs stay saved (print_run / transfer_run rows and history lines).

## Outcome

- ✅ Impact: accepted change removes the approval everywhere
- 🧪 Tests: unit pass
- 📁 Files: listed above
- 🔁 Next prompts: mockup reopen keeps the approval for placed orders (by design 2026-11-05) — confirm if that should change too
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
- "checker k pas ye alg se picture q a rhi he , ise remove kr do , sirf chekcer k pas se" -> FrontFiles noPictures for the Checker: only the print files box, no artwork picture.
- "printing order me bhi ye choti pic a rhi he mockup ki , pd se remove" -> Printing panel: small artwork tile under the print files hidden (the big approved mockup stays).
