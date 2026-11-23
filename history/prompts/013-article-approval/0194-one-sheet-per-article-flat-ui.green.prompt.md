---
id: 0194
title: One sheet per article, flat UI
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order-wizard","sheets","flat-ui"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/lib/domain/order.ts
  - tests/unit/order.test.ts
  - src/components/requests/OrderWizard.tsx
  - tests/e2e/order-request.spec.ts
tests:
  - full unit suite 293 pass
---

## Prompt

meri samjh me nhi a rha he , itni ghaty ui or complex bhi he , me kia samjhun is ko ?? simple scenario tha , samjhao to non-tech me user flows ?
lekin is k liye u bht complex he , mene cust ko alg alg dono options nhi den e, is me ghlti k chances zyda hen ,
ok hn , or ye case to solved hi nhi hua he k customer ko agr ek or short ka mockup bnwana hua to ? usi team me ?
1001 main pr koi pic na aye , sirf team name and order id ajaye , qk pic kisi ek ki lge gi or ghlt ho jaye ga wo
sath jersey article name bhi do ,
is ki ui or better kro , unnecessary borders and boxes avoid kro , complete application me

## Response snapshot

- Every article now has its own order sheet, with no dropdown and no "+ Sheet" (sheetPerArticle). Validation messages name the article.
- The MR header shows only the MR no. and team name. Each article shows its picture and "Article n · Jersey" plus its name.
- Order wizard step 2: the nested boxes are flattened, so articles are split by lines.
- Not built yet: the flow for a new short in the same team, and an app-wide sweep to remove extra boxes (proposed file by file).

## Outcome

- ✅ Impact: simpler step 2 with fewer choices
- 🧪 Tests: 293 unit pass; e2e not run
- 📁 Files: 4
- 🔁 Next prompts: owner browser check; app-wide flat UI sweep; spec for sub-orders + hold + new article
- 🧠 Reflection: owner prefers one fixed rule over options

## Evaluation notes (flywheel)

- Failure modes observed: over-complex first proposal
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
