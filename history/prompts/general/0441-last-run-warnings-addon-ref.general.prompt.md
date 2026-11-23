---
id: 0441
title: Last run warnings and add-on ref
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["printing", "transfer", "test-print", "addon", "warnings"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/last-run.ts
 - src/lib/requests/workflow.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/work/PrintRunForm.tsx
 - src/components/work/TransferRunForm.tsx
 - src/components/work/WorkList.tsx
 - tests/unit/last-run.test.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (whole project, clean)
 - npx vitest run (462 passed, 3 new)
---

## Prompt

ok , jb hm test print bnaty hen to kch selection krte hen transfer and printing me , to wo hi agr select na kren to un k pasneeche warning de do warning icon k sath k pehle ye gya tha , or siwae page size k , or isi trha addon me bhi ho , agr se wo hi order ki addon ayi he to addon likha aye js trha mockup ka ref nmb ata he isi trhaaddon ka aye or same , k last timeye gya tha ,

ok done lekin printing me bhi printing machine nmb ka btana he

## Response snapshot

New pure rules (lib/domain/last-run.ts): printWarnings (Machine #, Ink, Paper brand/size/GSM) and transferWarnings (Shrinked, Temperature, Speed, Transfer machine) return last time's value for each chosen field that differs; Operator and print size not compared. workflow: previousOrder (shared with reuseSource) finds an add-on's earlier order. work-actions: runRefOf → for the full order after a test print, the test print's runs ("Test print"); for an add-on, the earlier order's production run ("Last time (OR-…)"); sent to Printing/Transfer on their own order. Forms show "⚠ Test print used: SEEING" under each differing choice (warning only). Order details show the add-on's earlier order next to its type ("Add-on · OR-1001-1"), in the stage view and the other views. Unit tests added.

## Outcome

- ✅ Impact: Printing/Transfer see when they differ from the test print or last order
- 🧪 Tests: tsc, eslint, vitest pass; browser check pending
- 📁 Files: listed above
- 🔁 Next prompts: owner check on OR-1001-2 (with Printing) / an add-on
- 🧠 Reflection: Operator and print size deliberately not compared

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
