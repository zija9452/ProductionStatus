---
id: 0398
title: Artwork move resize parts and notes
stage: general
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "job-sheet", "drag", "resize"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/Artwork.tsx
 - src/app/(staff)/app/artwork-actions.ts
 - src/lib/db/schema/request.ts
tests:
 - npx tsc --noEmit (pass)
 - npx eslint (pass)
---

## Prompt

me agy peeche nhi kr skti khud se images ? agr krna chahun to ?

(mid-turn) proportionally pic ko resize kr skun?

(mid-turn) isi trha text bhi inc kr sken font , or drag kr sken kahi bhii , ye jo instruction k hen

(mid-turn) "C:\Users\Administrator\Pictures\Screenshots\Screenshot (24).png" , is trha pic ki position nhi chnage kr skti me ?

(mid-turn) "C:\Users\Administrator\Pictures\Screenshots\Screenshot (25).png" is trha se age jahn drag kr k chorun image whi ajaye

## Response snapshot

Layout is now positional (neck on top by name, then first two big, rest under); a new artwork starts with Front/Back first (startOrder in buildArtwork), so ← → really move parts. Each part: free drag anywhere (offset x,y in page px, 5px threshold so click still replaces; ↺ puts it back), corner handle resizes proportionally (scale 0.2–1, also arrow keys). Instruction blocks (General, Finishing): drag anywhere (x,y as page fraction), A− / A+ text size 8–32px, ↺ back to the bottom line. All saved in orderArtwork.data (jsonb, no migration): parts[].scale/x/y, notesLayout.

## Outcome

- ✅ Impact: designer can arrange the artwork freely; print matches (fixed-size page)
- 🧪 Tests: tsc + eslint clean; owner browser check pending
- 📁 Files: Artwork.tsx, artwork-actions.ts, schema/request.ts
- 🔁 Next prompts: owner check; old saved artworks keep their saved order (Front/Back may need moving once)
- 🧠 Reflection: offsets in page px work because the page is laid out at a fixed 194×136 mm

## Evaluation notes (flywheel)

- Failure modes observed: bash heredoc parsing failed twice; used scratchpad script files
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
