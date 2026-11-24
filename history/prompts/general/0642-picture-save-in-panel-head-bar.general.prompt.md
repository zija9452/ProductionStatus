---
id: 0642
title: Picture save in panel head bar
stage: general
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["shipment", "pictures", "ui", "consistency", "side-panel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/panel-slot.ts
 - src/components/admin/AdminList.tsx
 - src/components/work/StageTop.tsx
 - src/components/work/Shipments.tsx
 - history/prompts/general/0642-picture-save-in-panel-head-bar.general.prompt.md
tests:
 - npx tsc --noEmit (pass)
 - eslint on changed files (pass)
 - Playwright (Edge) screenshots as shipment.pictures at 1400px and 390px: Cancel / Save in the head bar before ‹ › ⤢ ✕
---

## Prompt

no not there , put it on a top side abr nav, didn't you see prev user account , like designiners ,printing , and all of the other have same logic

## Response snapshot

Other users' panels put Cancel/Save in the side panel head bar (DetailPanel titleExtra / SidePanel headSlot with PanelSlot + createPortal). Moved PanelSlot context to src/components/ui/panel-slot.ts (StageTop re-exports it). AdminList got an opt-in `headSlot` prop: an empty span in the head bar's titleExtra plus a PanelSlot provider around the panel. Both Shipment AdminLists use it. PicturesForm portals small Cancel + Save (same classes as the work panels; Save button tied to the form by `form` id) into the slot, falling back to an inline row when there is no slot. Checked with screenshots on desktop and phone.

## Outcome

- ✅ Impact: Save/Cancel in the head bar like other users
- 🧪 Tests: tsc, eslint, screenshots
- 📁 Files: listed above
- 🔁 Next prompts: upload test, deploy, commit
- 🧠 Reflection: should have checked the work-panel pattern before the first try

## Evaluation notes (flywheel)

- Failure modes observed: first attempt put buttons in the panel body instead of the head bar
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
