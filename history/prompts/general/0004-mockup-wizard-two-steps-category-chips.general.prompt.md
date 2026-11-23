---
id: 0004
title: Mockup wizard two steps category chips
stage: general
date: 2026-10-24
surface: agent
model: claude-opus-5-5
feature: 003-mockup-request
branch: 008-shortfalls
user: Zija Yaseen
command: none
labels: ["mockup-wizard", "customer-ui", "categories"]
links:
  spec: specs/003-mockup-request/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/MockupWizard.tsx
 - src/lib/domain/request.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - tests/unit/request.test.ts
 - tests/e2e/mockup-request.spec.ts
 - specs/003-mockup-request/spec.md
 - PROGRESS.md
tests:
 - tests/e2e/mockup-request.spec.ts
 - npm test (175 unit tests)
---

## Prompt

ok kro

(during the turn) mjhe lient ka new mockup req me detail ka page nhi chahiye he , nam title ka second page k start me , or optional note last me de do second page , k ek hi page in dono ka ajaye ga

(during the turn) Categories
+ Category
Jersey
Tank Top
Hoodie
Shorts
Tracksuit
Polo
Jacket
Compression Shirt
Socks

 ye categories ka ui froendly bnao , customer ko kese pta chle ga k new categories pr click kren ge to ye option ayen ge ? aesa hona chahiye he kia ye ?

## Response snapshot

T007 e2e (Packing dispatch blocked until merge; child shortfall merges into parent) added and committed. Mockup
wizard reduced to 2 steps: Designs & categories (title first, overall notes last) and Review; validation and
server check updated. Categories now always visible as "+ <name>" chips with a hint; added ones show ✓ and a
count, a tap adds another card. Spec 003, unit and e2e tests updated; all pass.

## Outcome

- ✅ Impact: T007 done; customer wizard simpler
- 🧪 Tests: shortfall e2e 5/5, mockup-request e2e pass, 175 unit pass
- 📁 Files: see list
- 🔁 Next prompts: T008 full checks and merge 008
- 🧠 Reflection: wizard change made on the 008 branch as its own commits

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS, vitest PASS, playwright PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
