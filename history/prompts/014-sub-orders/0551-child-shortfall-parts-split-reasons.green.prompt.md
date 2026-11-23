---
id: 0551
title: Child shortfall parts split, reasons
stage: green
date: 2026-11-18
surface: agent
model: claude-opus-5-5
feature: 014-sub-orders
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","parts","form","reasons"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/ShortfallForm.tsx
 - src/lib/requests/shortfalls.ts
 - src/lib/domain/shortfall.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/work/WorkList.tsx
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

2 · Which pieces? · 1 pieces in OR-1001-2-S2 · Jersey S Front, Back
#    Size    Piece    Parts    Qty
    1    S    Jackson · 1    Front, Back    1 ye alg he abhi bhi order ki shortfall se , us me all or parts aty the , lets suppose ye 2 piece hen , or is me sirf ek hi ki shortfall ayi he ab?

orye box jb select hoty hen to aese nhi aty hen ? ye bg or ui nhi hoti he , deklho again shortfall order ka

shortfall me puri order sheet q dikha di , jis ki thi shortfall wo dikhaty na bs , kia hogya plan btaya kro na pehle

imjhe bs wo list chahiye he , jo shortfall me gyi thi , coz ek piece ki front back shortfall megyi ,a b us ki back dubara kharab ho gyi to shortfall back ki bne or front agy chla jaye , or sirf agy walo ko phr front hi nazar aye , qk back new shortfall me move hogyi he , ab short meplan btao

ok perfect , or reason ka 1 point ek line me aye , show krna , just ui testing k liye

nhi , reason k point ek line me ek hi aye

## Response snapshot

Child shortfall form: a ticked piece looks like the order's (coloured, no line under it) with an All / parts row under it. Server: the chosen bad parts go to the new shortfall with a relabelled piece; the other parts stay in the parent (relabelled, its part line updated); new `relabelParts` helper and `pieceParts` input. Order's "You should receive" counts a piece split between shortfalls once. Explained that the full order sheet shows only from the order's ⚠ Shortfall and Admin's Create shortfall. Apologised for not giving the plan first. Reasons now one per line (Chips `stack`), in both the order and the shortfall forms.

## Outcome

- Impact: a part can be split off a shortfall piece; later stages see only the parts left.
- Tests: tsc and eslint clean; no browser or e2e run.
- Files: listed above
- Next prompts: browser check of the S2 → S3 split example.
- Reflection: give the plan before changing code (owner asked).

## Evaluation notes (flywheel)

- Failure modes observed: built the server split before the owner's yes
- Graders run and results (PASS/FAIL): tsc PASS, eslint PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
