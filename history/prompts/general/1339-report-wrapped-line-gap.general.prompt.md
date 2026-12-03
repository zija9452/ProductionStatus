---
id: 1339
title: Report wrapped line gap
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["reports", "pdf", "line-height"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - none
tests:
  - computed from pdfkit Helvetica metrics (the same lineHeight pdfmake uses)
---

## Prompt

pending list me agr content us line me nhi ata to dusri line me ajata he usi box me to dekho pending list me in dono line k beech kitna gap he or shipment plan me kitna he or shipment report me kitna he

## Response snapshot

pdfmake sets a line's height to Helvetica (ascender − descender) × font size × lineHeight, which is 0.925 × size × lineHeight.

Baseline-to-baseline distance of a wrapped line:
- Pending list (src/lib/reports/pending-pdf.ts:33, no lineHeight, so 1.0):
  - 5.5 pt text: 5.09 pt (1.79 mm);
  - 6 pt qty: 5.55 pt (1.96 mm).
- Shipment plan (src/lib/reports/shipment-plan-pdf.ts:23, lineHeight 1.3, owner 2026-11-28):
  - 5.5 pt text: 6.61 pt (2.33 mm);
  - 6 pt qty: 7.22 pt (2.55 mm).
- Shipment report (src/lib/reports/shipment-pdf.ts:25, 1.0): 5.5 pt text, 5.09 pt (1.79 mm).

Empty space between a letter like "g" and a capital below it:
- 0 pt in Pending and the Shipment report (they touch);
- about 1.5 pt (0.54 mm) in the Shipment plan.

Offered to give Pending and the Shipment report lineHeight 1.3. No change was made.

## Outcome

- ✅ Impact: Gaps measured for all three reports.
- 🧪 Tests: calculation only
- 📁 Files: none
- 🔁 Next prompts: maybe match Pending / Shipment report to 1.3
- 🧠 Reflection: n/a

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
