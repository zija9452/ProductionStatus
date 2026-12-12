---
id: 1641
title: Dark theme fixed colour boxes
stage: green
date: 2026-12-12
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: owner
command: chat
labels: ["dark-theme","ui","billing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/portal/InvoicesView.tsx
 - src/components/ui/EstimateTable.tsx
 - src/components/work/KitPairing.tsx
 - src/components/billing/PaidWhen.tsx
tests:
 - none
---

## Prompt

agr kisi k mbl or system ki them black hogi to ye black me jaye ga , lekin not invoiced yet box white or andar text bhi white hen , black theme pr , kch nazar nhi a rha he

## Response snapshot

The app follows the device's dark theme (prefers-color-scheme). The portal's "Not invoiced yet" total box had a fixed cream background (#fff6e0) with theme text (white in dark) → unreadable. Replaced fixed cream with bg-accent-soft / border-brand/30 / text-accent in the portal Total, price summary Subtotal (EstimateTable) and KitPairing cards; PaidWhen "Not paid yet" red box now bg-bad-soft / text-bad. Scanned: no other light fixed background without its own text colour. Status pills keep fixed light colours with fixed dark text (readable). Not checked in a browser.

## Outcome

- Impact: those boxes readable in dark theme
- Tests: tsc PASS, eslint PASS
- Files: 4 components
- Next prompts: deploy
- Reflection: fixed colours must pair background and text

## Evaluation notes (flywheel)

- Failure modes observed: fixed bg with theme text
- Graders run and results (PASS/FAIL): tsc PASS, lint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
