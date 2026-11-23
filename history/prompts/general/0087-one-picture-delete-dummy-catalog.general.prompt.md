---
id: "0087"
title: "One picture pattern delete dummy catalog"
stage: general
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["mockup-pattern", "catalog", "cloudinary", "cleanup"]
links:
  spec: specs/011-product-patterns/spec.md
  ticket: null
  adr: null
  pr: null
files:
  - history/prompts/general/0087-one-picture-delete-dummy-catalog.general.prompt.md
tests:
  - none
---

## Prompt

kia mjhe ek hi picture upload krni he front and back ki , ye thk rhe ga na , front back ek hi me export krwa lun gi , or ek hi picture l jaye gi ? or me de dun gi pictures , abhi ye existing data delete krna he , or mjhe aese add krna he , seekhao , or ho jaye ga yev

## Response snapshot

Confirmed one picture (front left, back right) is how the app works (LabelledPattern labels the two halves).
Checked DB: only dummy data (22 products, 22 company size charts, 49 company mockup patterns on Cloudinary, 0 price
rows, 0 customer docs). The bulk delete was blocked by the auto-mode classifier, so a one-off script was saved in the
scratchpad for the user to run with `!`. Taught the Admin steps: Products (sport Teamwear, no neck styles) then
Company specs → Mockup pattern with the picture. Warned not to run seed:defaults / seed:catalog again.

## Outcome

- Impact: no data or code changed yet; delete waits for the user.
- Tests: none
- Files: PHR only; scratchpad delete-dummy-catalog.mjs
- Next prompts: run the delete, add the 15 items, maybe hide the product picker in the pattern form.
- Reflection: seed scripts would recreate the dummy catalog.
