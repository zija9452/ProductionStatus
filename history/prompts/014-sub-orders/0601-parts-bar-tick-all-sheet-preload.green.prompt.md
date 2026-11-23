---
id: 0601
title: Parts bar, tick all, sheet preload
stage: green
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: 016-order-confirmation
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["order-confirmation", "shortfall", "parts", "ui"]
links:
  spec: specs/016-order-confirmation/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/PartsBar.tsx
 - src/components/work/ConfirmationTop.tsx
 - src/components/work/ShortfallForm.tsx
tests:
 - typecheck; lint; vitest 641/641
---

## Prompt

acha confirmation me ek issue he , ek to is ki ui thk nhi he , jo create krte hen secomd thng ye k jb koi piece select krun to us k sath us k sb parts select hue aty hen , aesa na ho , or uper all parts neck or parts front ... isi trha sb parts ka ho , coz 400 pieces hen sb ki neck me issue he , to kia krem ge hm ?? isi trha shortfall me bhi , thk he ?

1. ok but note bhi na dikhe , ek bt : mjhe loadeing achi nhi lg rhi he order sheet ki

## Response snapshot

- Ticking a piece no longer picks its parts. There is no red note; Send/Create stays off until every ticked piece has a part.
- New PartsBar ("On N ticked: All parts · Neck · …") and a head TickAll checkbox, in the Confirmation and order Shortfall forms.
- The confirmation's order sheet loads when the form opens, with a ListSkeleton in place of "Loading…".
- Also this session: all test data wiped on owner ok (6 requests, 27 Cloudinary files, counters reset).
- Next (plan given, waiting for yes): order + new code boxes above What waits, server max+1 numbering with retry, What waits UI polish.

## Outcome

- ✅ Impact: bulk part choice for big orders
- 🧪 Tests: typecheck, lint, unit
- 📁 Files: listed above
- 🔁 Next prompts: answer on Whole order C number; yes to the plan
- 🧠 Reflection: none
