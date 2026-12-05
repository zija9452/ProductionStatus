---
id: 1381
title: Live test fixes cleanup and test print
stage: general
date: 2026-12-05
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["live-test","signals","cleanup","test-print"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/create-order.ts
 - src/lib/realtime/staff-ring.ts
 - src/components/work/PrintRunForm.tsx
 - tests/e2e/fixtures/users.ts
 - tests/e2e/customer-edge.spec.ts
 - tests/e2e/customer-signup.spec.ts
tests:
 - tsc clean; vitest 64 files / 831 tests pass
 - localhost: old-design order rings mockup.incharge (F1); MR-1140 audience without shipment roles (F2); machine buttons fit at 1366/1024/390 (F5)
 - live: test-print flow end to end, rings ok
---

## Prompt

ok , jo left hen kro , or jo issue hen fix kro , or deployed pr testing ki thi ye ?
(mid-turn) old design ka ye issue kia tha
(mid-turn) data delte kr do dummy wala , hmy need nhi he
(question answer) Delete: "All dummy + live-test data"
mjhe ek bt btao k jb customer en old design kr k bnaya he mockup or order de dia , to designer ki bell q ring hui ?
(mid-turn) wo to order me jaye ga na phr ?
jo changes kiye hen wo tets ki hen ?

## Response snapshot

Testing was on the deployed site. Fixed F1 (old-design MR rung), F2 (no shipment ring for mockups), F5 (machine buttons
fit; first try still cut at 1024, fixed with auto-fit). F3/F6/F9 not bugs. Deleted all dummy data with a backup.
Tested the test-print flow on live. The designer bell the owner saw was from my test order OR-1829-1 (also old design),
assigned to Samra; the owner's OR-1828-1 went to Admin only. Verified all fixes on localhost, then deleted test orders.

## Outcome

- ✅ Impact: 3 fixes verified locally; dummy data removed; test-print flow checked on live.
- 🧪 Tests: tsc, vitest 831 pass; localhost checks for F1/F2/F5.
- 📁 Files: 3 source files, 3 e2e files.
- 🔁 Next prompts: owner OK to push/deploy; mockup flow; one-tap confirm; e2e database.
- 🧠 Reflection: "tested" must mean seen working; the first F5 change passed unit tests but was still cut at 1024.

## Evaluation notes (flywheel)

- Failure modes observed: a DB shortcut (setting `at` directly) made an invalid order; moved it through the app instead.
- Graders run and results (PASS/FAIL): localhost F1 PASS, F2 PASS, F5 PASS at 3 widths.
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): push and re-check F1/F5 on live.
