---
id: 1425
title: Remove Open button from PDF viewer
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["pdf", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/PdfViewer.tsx
tests:
 - npx tsc --noEmit (clean)
---

## Prompt

remove open button in pdf viewer

## Response

Removed the phone-only "Open" link from the shared PDF viewer (used by the Price list and the Reports). Print, Download PDF and Close remain. Noted the risk: some phones cannot show a PDF inside the page; Download still works there.

## Outcome

- ✅ Impact: viewer toolbar simpler
- 🧪 Tests: tsc clean
- 📁 Files: PdfViewer.tsx; not committed
- 🔁 Next prompts: none
- 🧠 Reflection: none

make view pdf button in mbl view same as desktop

Response: View PDF on phones now shows the icon and the words, full size, like on a computer; it takes its own line at the right under the chips (no side scroll at 390/360).

and in customer side , change view pdf button to Download pdf , and it will directly download the pdf

Response: customer portal shows "Download PDF" (same look, page icon) that saves the PDF straight away (link to /api/price-list?v=1&download=1, attachment). Staff keep "View PDF" with the viewer. Tested in a browser: the download event fired, file price-list-<customer>.pdf.
