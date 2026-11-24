---
id: 0647
title: Admin tab same as user view
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "pictures", "admin", "reuse"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Shipments.tsx
 - src/app/(staff)/app/[[...page]]/page.tsx
 - src/lib/domain/nav.ts
 - PROGRESS.md
 - history/prompts/general/0647-admin-tab-same-as-user.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
 - eslint on changed files (pass)
 - Playwright (Edge) as admin: /app/production/shipment-pictures shows the To photograph list and the same panel as the user
---

## Prompt

jese shipment picture ka user acc tha same wo hi to admin k tab pr dena he , na kam a zyaada , tm ne duplicate code to nhi kia ?

(while working) or mjhe side panel ki content se andza ho rha he tm ne duplicate code kia he'

## Response snapshot

No code was copied: the Admin tab already used the same ShipmentPhotos component, but with an extra `admin` flag and an AdminShipmentPhotos wrapper. That flag added saved shipments to the list, and their rows opened ShipmentView with the full details and Edit pictures, which is why the side panel looked different. Removed the flag and the wrapper. The route now sends admin production/shipment-pictures to the same ShipmentPhotosFor call as the user's To photograph page, and the nav item has the user's subtitle and empty text. Checked with a screenshot.

## Outcome

- ✅ Impact: Admin's tab is the user's To photograph view exactly, with one code path
- 🧪 Tests: tsc, eslint, screenshot
- 📁 Files: listed above
- 🔁 Next prompts: deploy, commit
- 🧠 Reflection: the stage pattern means "the same view as the user", which the first version went beyond

## Evaluation notes (flywheel)

- Failure modes observed: added admin-only behaviour that wasn't asked for
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
