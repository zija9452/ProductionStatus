---
id: 1411
title: Admin list gap under chips
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["ui", "admin", "spacing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/AdminList.tsx
 - src/components/ui/ListControls.tsx
tests:
 - tsc clean; temporary Playwright check at 1280 and 390 px (removed after)
---

## Prompt

customer fabric , chip all active disable k neeche itna gap q he ?
(follow-up) fabric row jo he heading ki , wo uper kr do to

## Response snapshot

Cause: on wide screens the list's search moves to the top bar, but its toolbar row stayed (empty) under the chips, adding two page gaps. Toolbar now takes a className; AdminList hides it on ≥821 px when it holds only the moved search (`min-[821px]:has-[[data-moved]]:hidden`, TopSearch marks its inline copy `data-moved`). Phones keep the search row. Measured: 1280 px chips→table 28 px; 390 px search row shown.

## Outcome

- ✅ Impact: table heading sits right under the chips in customer Fabrics / Catalog and other admin lists without "+ New"
- 🧪 Tests: tsc clean; screenshot check both widths
- 📁 Files: AdminList.tsx, ListControls.tsx
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): visual PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
