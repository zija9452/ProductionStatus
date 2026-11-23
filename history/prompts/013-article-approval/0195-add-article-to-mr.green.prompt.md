---
id: 0195
title: Add article to a submitted MR
stage: green
date: 2026-11-06
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["add-article","mockup","portal","order-wizard-ui","bugfix"]
links:
  spec: specs/013-article-approval/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(portal)/portal/[tab]/new/page.tsx
  - src/components/requests/MockupWizard.tsx
  - src/components/requests/CustomerRequests.tsx
  - src/lib/requests/schemas.ts
  - src/lib/requests/workflow.ts
  - src/lib/domain/notifications.ts
  - src/components/ui/Field.tsx
  - src/components/requests/OrderWizard.tsx
  - src/components/requests/SheetForm.tsx
tests:
  - full unit suite 293 pass (no new pure logic for add-article; DB action not tested in browser)
---

## Prompt

(series) order wizard UI polish: 70/30 tiles, zoom icon, MR bold, Approved green, big pictures in the sheet step, separate square boxes, no progress line, no size chips, compact file card, "✓ Filled", "sizes" wording, square Upload button, "fill it manually"; "qty me ek hi digit a skta he , its a bug"; "back number me letters bhi dal skty hen ??" → restriction added then "restriction na lgao yr nmbs pr"; "mjhe ek or short add krna he mr-1001 me , option hi nhi a rha he ab ??"; "ok add atticle pr working start , pehle pln ?"; "mene pucha tha , k kahn hona chhaiye hen? top pr ya bottom pr ?"; "ok , recommended"

## Response snapshot

- **Qty bug:** `w-full` in inputClass beat the caller's width in the built CSS. Field.tsx now drops `w-full` when the caller gives a `w-` class.
- **Number restriction:** built, then removed on the owner's request.
- **"+ Add article":** a button at the top of the customer's MR page opens the mockup wizard in addTo mode.
  - addMockupArticles runs the same checks as a new MR (checkMockupItems helper).
  - New articles get the next numbers and design keys, start with Admin, and get the history action "Article added" (bell text: "Customer added an article").
  - No migration.

## Outcome

- ✅ Impact: the customer can add a short to an existing team MR
- 🧪 Tests: 293 unit pass; not browser-checked, e2e not run
- 📁 Files: 10
- 🔁 Next prompts: owner browser check; order hold lines ("Design pending"); sub-orders
- 🧠 Reflection: answer the question asked (placement) before building

## Evaluation notes (flywheel)

- Failure modes observed: misread "top or bottom?" as an instruction
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, eslint PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
