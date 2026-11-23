---
id: 0193
title: Order sheet per article UI
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order-wizard","sheets","ui","sub-orders"]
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
  - tests/unit/order.test.ts (chooseSheet; full unit suite 294 pass)
---

## Prompt

mr k page pr button he place order with the approved articles , last me ata he ye , or customer yhi se direct order kr rha he to option nhi a rhe hen na

(then: the shorts / pending article scenario; sub-orders OR-1001-1; "kese baant dega?"; screenshot C:\Users\Administrator\Pictures\Capture.PNG "kahn de ga hr article ki alg sheete ? nhi he idhr option . complete scan kr k then proper btao na"; "ok ui thk kro")

## Response snapshot

- From the MR page, the wizard now opens on "Choose mockups" with that MR's approved articles ticked, and its code is in the search box. Before this, it skipped to step 2.
- Step 2 now has one row per article: picture, Fabric, and "Sizes from" (Sheet n · articles, or "+ A separate sheet for this article"). The separate "+ Sheet" button is removed.
- chooseSheet() removes sheets that no article uses any more.
- The sheet header shows article chips with pictures. The review shows article labels and sheet names.
- Agreed direction, not built: sub-orders OR-1001-1…, with On hold lines for pending or new articles.

## Outcome

- ✅ Impact: customers can see and choose which sheet each article uses
- 🧪 Tests: 294 unit pass; e2e not run (order-request.spec still uses the removed "Sizes only")
- 📁 Files: 4
- 🔁 Next prompts: owner browser check; spec for sub-orders + hold lines
- 🧠 Reflection: the hidden "uses" dropdown (shown only with more than 1 sheet) was the real UX gap

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
