---
id: 0794
title: Filter buttons fixed bottom
stage: general
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["fabric-use", "ui", "filters"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx
tests:
 - static HTML replica screenshot (short and long list)
---

## Prompt

filter me clear done ka button fix kro bottom pr , isi trhafabric ho ya order us me bhi ye dono button fix kro'
(mid-turn) thora neeche kro button ko , uper ja rhe hen

## Response snapshot

Clear / Done are now a sticky bar at the bottom of the filter panel: in the filter list and inside each filter (Fabric, Customer, Order #, dates, margin). The bar is pulled into the panel's bottom padding (sticky -bottom-10 with -mb-10), so it sits flush at the panel's bottom edge, not 40px above it. With a long list the bar stays in sight while the list scrolls under it.

Checked on a replica page in Chrome with a 3-item and a 30-item list.

## Outcome

- ✅ Impact: buttons always at the panel bottom.
- 🧪 Tests: replica screenshots
- 📁 Files: FabricUse.tsx
- 🔁 Next prompts: browser look.
- 🧠 Reflection: in this panel the sticky bar sat 40px up because of the body's bottom padding.

## Evaluation notes (flywheel)

- Failure modes observed: first try left the bar 40px up.
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
