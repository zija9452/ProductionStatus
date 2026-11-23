---
id: 0291
title: One shared Dialog for all pop-ups
stage: refactor
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["ui","dialog","refactor","consistency"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/Dialog.tsx
 - src/components/work/AssignDialog.tsx
 - src/components/work/ForwardDialog.tsx
 - src/components/work/PassOnDialog.tsx
 - src/components/work/ProduceTop.tsx
 - src/components/work/QuickForward.tsx
 - src/components/work/SfTop.tsx
 - src/components/work/TestPrintPhotos.tsx
 - src/components/requests/OldDesignDialog.tsx
 - src/components/requests/MockupWizard.tsx
tests:
 - npx tsc --noEmit
 - npx eslint (changed files)
---

## Prompt

ye code consistency nhi lg rhi he, ye pop up ui alg alg hen ?
to com[ponent use nhi ho rha he , km se km code use krna he , reusable kro code ko , kahi bhi duplicate ya extra na ho

## Response snapshot

12 centre pop-ups each had their own portal, overlay, Esc handler and box (widths 420–720, some without rounded corners, only one with ✕). New ui/Dialog (portal, overlay, Esc, click-outside, ✕, one width 460 / wide 720, rounded, scroll) and all 12 moved to it; duplicated Esc effects and createPortal imports removed. Assign pop-up label "To" like Send changes.

## Outcome

- ✅ Impact: one pop-up look; less duplicate code
- 🧪 Tests: tsc/eslint clean; browser check pending
- 📁 Files: 10
- 🔁 Next prompts: footer buttons row still repeated per dialog (could be an `actions` prop)
- 🧠 Reflection: side panels (StageTop, CatalogForms) are drawers, left as is

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
