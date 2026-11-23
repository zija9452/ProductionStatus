---
id: 0287
title: Staff revision band and originals
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["watermark","staff","revisions"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/queries.ts
 - src/app/(staff)/app/work-actions.ts
 - src/components/ui/Gallery.tsx
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit
 - npx eslint (changed files)
---

## Prompt

staff pr bhi lga dain ?? ye na ho k staff se koi ghlti ho jaye ?? nhi ??
ok , lekin rev bhi likha ho jese 2.2 ?? or code bhi ho , ta k easy rhe samjhne me k code milane k bd usi wakt pta ho k kon sa rev chl rha he
or patti image k uper to nhi a rhi he , blke height brh kr neeche add ho rhi he

## Response snapshot

getRequest now stamps mockup_rev pictures for staff too, with the exact version (2.2) + #code; customer keeps whole Rev. Admin/designer get `original` (clean URL) shown as "⬇ Original" under gallery tiles. Confirmed band is extra height below the picture, nothing covered.

## Outcome

- ✅ Impact: staff-forwarded pictures carry band
- 🧪 Tests: tsc/eslint clean; browser check pending
- 📁 Files: 4
- 🔁 Next prompts: After approval page pictures still clean
- 🧠 Reflection: staff band shows 2.2 — if staff forwards to customer, customer sees decimal

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
