---
id: 0738
title: Shortfall fabric in estimate
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "shortfall", "estimate", "consumed"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/fabric-use.ts
 - src/lib/requests/fabric-use.ts
 - src/components/work/FabricUse.tsx
 - tests/unit/fabric-use.test.ts
tests:
 - npx tsc --noEmit (clean)
 - npx vitest run tests/unit (695 passed)
---

## Prompt

1 order tha light mesh 200 gsm k 6 piece ka , transfer tk estimate me rha , transfer k bd consume me agya he , ab issue ye he k us me cutting me a gyi he shortfaall or mistake department printing he , it means k again fabric chahiye hoga ab transfer pr , to is ki estimate nhi aye ga kia ?? ye bhi to count ho estimate me , or phr ye shortfall nikal gyi transfer se , to order me total fabric k sath jo pehle fabric use hua then ye shortfall wala add ho total aye or side panel me mention k order me itna fabric l;ga tha ye shortfall ayi , is me itna lga total abhi tk is order me itna lg gya he , ??

Margin +0.5 × +0.5 in per panel ye text na aye

shorfall ka hi order nmb , or wo shortfall kahn he whi aye , mtlb k shortfal ki hi details ayen na

## Response snapshot

Shortfalls found at Transfer or later are now fetched whether or not they went through Transfer / Cutting again (cancelled or moved ones only when redone), with found at, now at and mistake dept. `orderFabric` splits them into redone (used, redoKg) and waiting (pendingKg) and returns each with its kg. New `fabricRows`: Estimate = orders not through Transfer + each waiting shortfall as its own row (its code, where it is now, pcs · size · part, its fabric); Consumed = orders through Transfer with redone shortfalls added. Side panel: shortfall details for a shortfall row; for every order a Fabric section (order used, shortfalls redone, used so far, waiting, total) and a Shortfalls table. Removed the toolbar margin text. Checked OR-1691-1-S1 (6 pcs M Front, found at Cutting, Printing mistake, now at Printing, not redone).

## Outcome

- ✅ Impact: a waiting shortfall's fabric shows in Estimate; once redone it adds to the order's used fabric.
- 🧪 Tests: 695 pass (new fabricRows cases).
- 📁 Files: see list.
- 🔁 Next prompts: owner checks OR-1691-1-S1 on Overview → Fabric use.
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: shell heredoc broke on a long script; used a script file instead
- Graders run and results (PASS/FAIL): tsc PASS, vitest PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
