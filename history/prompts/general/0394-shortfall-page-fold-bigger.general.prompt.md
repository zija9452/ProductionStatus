---
id: 0394
title: Shortfall page fold and bigger text
stage: general
date: 2026-11-12
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["shortfall","ui","admin"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FaultBars.tsx
 - src/components/work/ShortfallList.tsx
 - src/components/ui/DataTable.tsx
tests:
 - tsc + eslint clean
---

## Prompt

shortfall page collapse kr sken , or shortfall me font increase kro , gap zyada do height ka ,

(mid-turn) same whi heading border line ho ,

## Response snapshot

Admin Shortfalls page: "Mistakes by department" and "By person" boxes fold by their own heading (▾ / ▸, a line under
the heading while open, open at first). Bars 15px with more space. Shortfalls list: DataTable `large` (15px text,
taller rows). Shortfall side panel: details 15px with more row gap, piece chips and history table bigger.

## Outcome

- ✅ Impact: readable, foldable shortfall page
- 🧪 Tests: tsc + eslint clean
- 📁 Files: listed above
- 🔁 Next prompts: browser check
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a

## Follow-up

- "or zyada gap do , or front back sath bhi to shortfall askti he , or phr all bhi do" -> more row height (list py-5, panel gap-y-6, report sheet rows taller); a ticked piece can have several bad parts (Front + Back) plus an "All" button; validateRows accepts "Front, Back" (each from the product parts, saved in product order); server part length 300.
- "is me uper joint hua va he , or ui bhi achi nhi he" (screenshot of the report sheet) -> ticked piece and its parts row read as one block (no line between, thicker line under the block); parts row stays in view and wraps (sticky, max 520px) instead of running off the right; chosen parts orange with ✓ instead of black; heading "choose their parts".
- "Which parts are bad? , abhi bhi ui achi nhi he , kch or ?" (answer: list under the sheet) -> sheet rows only tick; under the sheet "Selected pieces · n": one line per piece (#12 · XL · two sheet values) with All + part chips (orange, ✓), "← choose" when none, ✕ to untick.
- "nhi usi me chahiye he , space de do na , height zyada rkho , or which part is bad ko kisi or trha ui me likho" -> back to the parts row inside the sheet (restored), more room (pt-1 pb-4, chip gap 8px, max 560px), label now a small "⚠ BAD PARTS" tag (red until a part is chosen).
- "start se lo , gap q he left se? bad part se pehle" -> parts row spans from the first column (no empty cell), sticky at the left edge.
- "collapse ui nhi bnai is page pr ? jese side panel ki hen" + screenshot of ⤢ -> every titled SidePanel gets the ⤢ / ⤡ (full width) button like the order panel; Report shortfall panels (stage and shortfall) now titled "Report shortfall · <code>" in the head bar, heading inside the form hidden there.
- "size jahn a rhe hen sheet is ki height or increase hogi na" / "parts pr tick hon to pehle hi width do" -> sheet text 14px, rows py-4, header py-3; part chips keep room for the ✓ (invisible when off), so their width does not change.
- "bad parts text remove kr do" -> the "⚠ BAD PARTS" tag removed; only the chips under the ticked piece.
- "1 piece · Jersey S · Front, Back ... → redo at Designing ye end text remove kro" -> summary line at the end of the sheet form removed (and its unused values).
- "jis trha isse pehle ki panel jese open hoti he , usi trha ye bhi collapse sahi kro" -> ⤢ in side panels now opens over the page area next to the sidebar (sidebar stays visible, like the order panel's expand), ⤡ back to the side.
