---
id: 0285
title: Mockup watermark with revision design
stage: general
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["watermark","revisions","design-question"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

jb client ko mockup pics di jayen to un pr koi watermark ho uper ya side me bottom pr kahi  , k agr wo hm se kisi or third party app pr pic sent klre to hmy pta ho k ye kon se revision ki he, lekin issue ye he k client ka rev 2 hoga , lekin designer ka 2.4 , to hm kese tackle kren ge ? or cleint ko to hm decimal nmb nhi dikhaty

## Response snapshot

Proposed: watermark shows customer Rev only plus a short reference code unique per sent picture (e.g. "J&S · MR-1003 · A1 · Rev 2 · #K7Q4"); staff search the code to get the exact designer version (2.4). Burn into the image with a Cloudinary text-overlay URL (no new package) so downloads/forwards carry it; originals stay clean for staff; dev local storage falls back to an on-screen overlay. Asked owner: position and whether to include the code.

## Outcome

- ✅ Impact: design proposed, awaiting owner choice
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: owner picks position / code; then build
- 🧠 Reflection: customer Rev alone may be ambiguous if two designer versions are sent under the same customer Rev

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
