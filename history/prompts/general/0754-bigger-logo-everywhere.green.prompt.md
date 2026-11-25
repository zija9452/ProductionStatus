---
id: 0754
title: Bigger logo everywhere
stage: green
date: 2026-11-25
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["branding", "logo"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/auth/AuthFrame.tsx
 - src/components/ui/AppShell.tsx
 - src/components/work/JobSheet.tsx
 - src/components/work/Artwork.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

ok , tp sb sb jga logo utna bara kr do , jitna navba rme kia tha , layout me nhi hoga , use chor do

## Response snapshot

Same ~1.44× as the sidebar (36 → 52): login/sign-up 110 → 160px, phone top bar 30 → 44px, job sheet header 56 → 80px (h-14 → h-20), artwork header 80 → 112px (h-20 → h-28). Browser tab and artwork watermark (already 80% of the page) left as they are.

## Outcome

- ✅ Impact: bigger logo in four places.
- 🧪 Tests: typecheck clean; not looked at in the browser or printed.
- 📁 Files: see list.
- 🔁 Next prompts: check the artwork still fits half A4 (taller header leaves less room for parts).
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): tsc PASS
- Prompt variant (if applicable): null
- Next experiment (smallest change to try): null
