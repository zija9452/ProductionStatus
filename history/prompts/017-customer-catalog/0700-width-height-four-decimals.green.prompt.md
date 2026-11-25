---
id: 0700
title: Width height four decimals
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["width-height", "validation", "migration"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0105_panel_size_four_decimals.sql (+ meta; applied: numeric(9,4))
 - src/lib/db/schema/catalog.ts, src/lib/admin/schemas.ts (up to 4 decimals)
 - src/components/admin/PanelSizesAdmin.tsx (4 decimals while typing; saved values shown as text without trailing zeros)
 - tests/unit/admin-schemas.test.ts, specs/017-customer-catalog/spec.md
tests:
 - admin-schemas.test.ts 16 passed; tsc, eslint clean
---

## Prompt

(pasted: the Width & Height grid with Front W 22.1727 H 31.5556, Back 22.1727 / 31.5556, Sleeves 17.5 / 10.608, Neck 18 / 2.25, Twill Tape 12 / 1.5, and the message "Width and height: inches, like 18.5 (up to 3 decimals).")

 , mtkb ?

## Response snapshot

The message came from 22.1727 and 31.5556, which have 4 decimals, while the rule allowed 3. The owner's measurements come with 4 decimals, so a width or height can now have up to 4 decimals. The database columns were widened to numeric(9,4), and both the box and the server allow 4. The same values will save now, so Save again. If the page still shows the old message, reload it once.

## Outcome

- ✅ Impact: real measurements save
- 🧪 Tests: pass
- 📁 Files: as listed
- 🔁 Next prompts: product cover/rename/delete placement; terms fallback; delete test data; commit/deploy
- 🧠 Reflection: the decimal limit should have come from real measurements, not a guess

## Evaluation notes (flywheel)

- Failure modes observed: a guessed precision limit blocked real data
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
