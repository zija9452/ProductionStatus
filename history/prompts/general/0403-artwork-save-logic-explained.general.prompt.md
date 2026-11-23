---
id: 0403
title: Artwork save logic explained
stage: explainer
date: 2026-11-17
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["artwork", "explainer", "storage"]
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

or mjhe behind the logic btao edit artwork ki , kia kese state saved ki he ? or ye image ki trha saved hota he artwork or kahn ??

## Response snapshot

Artwork is not saved as an image. It is data (JSON) in order_artwork.data, one row per order part: header lines, parts in order (name, fileId, scale, x, y), instructions, notesLayout. Part pictures are files in cloud storage with a request_file row (scope artwork_part); replacing one deletes the old file at once. The editor keeps changes in browser memory until "Save artwork" (validated with zod on the server); Cancel drops them, except picture uploads. Before the first save it is built from the order and the style's parts. The job sheet draws it as HTML from this data each time; print uses the same fixed 194×136 mm page; "Save as PDF" in the print dialog gives a file copy.

## Outcome

- ✅ Impact: owner understands where artwork lives
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: maybe save a PDF/PNG copy automatically if wanted
- 🧠 Reflection: none

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): n/a
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): n/a
