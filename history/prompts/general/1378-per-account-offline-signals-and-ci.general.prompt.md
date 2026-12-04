---
id: 1378
title: Per account offline signals and CI
stage: green
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["offline","signals","firestore","billing","ci","security"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/realtime/staff-ring.ts (new)
 - src/lib/domain/audience.ts (new)
 - src/lib/realtime/signal.ts
 - src/app/(staff)/app/layout.tsx
 - src/components/offline/OfflineSession.tsx
 - src/lib/requests/workflow.ts, shortfalls.ts, confirmations.ts, shipments.ts, create-order.ts, master-order.ts, fabric-use.ts
 - src/lib/offline/apply.ts, src/lib/customers/create-customer.ts
 - src/app/(staff)/app/work-actions.ts, artwork-actions.ts, shipment-actions.ts, folder-actions.ts
 - src/app/(staff)/app/administration/actions.ts, instruction-actions.ts, shortfall-reason-actions.ts
 - src/app/(portal)/portal/[tab]/actions.ts, src/app/(auth)/complete-profile/actions.ts
 - src/components/ui/ListControls.tsx (lint fix)
 - tests/unit/audience.test.ts (new), tests/unit/staff-ring-coverage.test.ts (new)
 - .github/workflows/ci.yml (new), .github/workflows/smoke.yml (new)
 - scripts/ci/audit.mjs, scripts/ci/audit-allowlist.json, scripts/ci/smoke.mjs (new)
tests:
 - npx vitest run (64 files, 831 tests pass)
 - npx tsc --noEmit after next typegen without .next (pass), npm run typecheck:sw (pass), npm run lint (pass)
 - npm run build with real env and with dummy env (pass)
 - mutation check: removing one ring makes staff-ring-coverage fail
 - audience query on real data (read only): order at Filing Incharge rings 3 of 20 accounts, ~106 ms
 - node scripts/ci/smoke.mjs https://jnsproduction.vercel.app (pass)
 - secret values from .env.local searched in all tracked files and full git history (none found; FedEx account number is in docs)
---

## Prompt

mjhe 4 krna he , k firestore pr ye bhi ho k kis acc k liye hua , ta k sirf whi puche or dekhe

risk = 0 k , qk pehle achi trha whole code explore kro , ta k koi reh na jaye , or designer k alg alg hon ge qk sirf unhi k acc alg hen , it means k hr user ka alg hoga , qk printing ka ek user bna kr sirf usi ko dety hen hm , samjh ayi ?? or is k bd test bhi krna complete , ci cd , or vercel deployed link ka bhi test krna  . or is trha easy rhe ga k agr req post edit add , delte ki he to ring , read pr koi ring nhi , isse easy rhe gi , or koi missbhi nhi hoga ? ya best practice kia he , best practice krna

basic purpose billing ko kam krna he  , vercel , neon , or firestore ki , isse or to high nhi hogi billing ?

sirf write nhi , edit, post , or update , or delete ki bhi ,

or ek case he k ek hi mint me 5 ring ayi , to ye ek mint k gap se resolved hon gi ?? ya next mint ye 5 hi resolved ho jayen gi ??

is trha to firestore pr read and writes zyada ho jayen ge , or storage bhi ?? to sirf last 30 days ka data rhe , baki khud delete ho jaye ??

pehle me or ab k output me to koi nuksan nhi hoga na ?

ci bna do na complete , real world ki trha advance , each and every cheez check kre , ta k customers ki trf se complains na ayen

mtlb k secrets nhi jayen ge na ? expose nhi hon ge ? qk pura folder ye git pr jata he , koi 1 percent bhi chance na ho expose ka

khud deploy krta he

q roz ?? sirf deployed pr enoug he na

ok kro , or vercel link se tm khud bhi ek complete test krna , each and evry function ka , or hr action ka , or hmy ci bnane ki need he ?? qk vercel khud bhi to dekha he na k koi error ho to

## Response snapshot

Per-account offline signals: each staff account listens only on its own Firestore doc `signals/u_<hmac>`. Every add/edit/delete calls ringStaff(order id/code, group code, shortfall/confirmation/shipment key) or ringAllStaff() (catalog, settings, accounts); reads ring nothing. After the response, one SQL query finds who may show the order (Admin, holder/stages, stages in history, department Incharge, Checker for orders, designer/checker/actors by id, shipment roles) and rings only them, batched per request. A static TypeScript test fails the build on any write without a ring. Firestore: one overwritten doc per account, so no storage growth and no TTL needed; reads drop, writes ~3-5 per change. 5 rings in a minute merge into one save. CI: types (next typegen), lint, tests, dummy-env build, dependency audit with reviewed allowlist, gitleaks, env-file check; smoke.yml checks the live site after each Vercel production deploy (daily timer removed on request). Secrets verified absent from code and history.

## Outcome

- Impact: only accounts a change shows to re-save offline copies (lower Vercel/Neon/Firestore use); CI guards coverage and secrets
- Tests: all pass (see tests)
- Files: see files
- Next prompts: live test on Vercel; FedEx account number in docs/history; optional Vercel "wait for checks"
- Reflection: ADR-worthy (per-account signal addressing + static ring guard)
