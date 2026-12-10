---
id: 1423
title: Price PDF in Roboto like the UI
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["price-list", "pdf", "font"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/reports/pdf-kit.ts
 - src/lib/reports/price-pdf.ts
tests:
 - npx tsc --noEmit (clean)
 - npx vitest run tests/unit
 - price PDF rendered to an image and compared with the screen
---

## Prompt

why not pdf attractive as ui ?
don't need bold , it looks great yet

## Response

Cause: the PDF used Helvetica (PDF built-in) with smaller text and tighter cells; the screen uses Roboto. pdf-kit now loads Roboto (Regular/Medium/Italic) from pdfmake's bundled vfs_fonts into its shared virtual file system (no disk or URL access) and renderPdf takes { portrait, font }; the price PDF uses Roboto with screen-like sizes (10.5pt text, 8.5pt headers, 10pt section rows, 17pt title) and cell padding 7/5. Other reports keep Helvetica. Roboto Bold download was stopped at the owner's request (Medium stands in for bold).

## Outcome

- ✅ Impact: PDF matches the screen's look
- 🧪 Tests: tsc clean, unit tests, visual comparison
- 📁 Files: pdf-kit.ts, price-pdf.ts; not committed
- 🔁 Next prompts: none
- 🧠 Reflection: none

Category    Item    Fabric    Price font inc

Response: column header font increased: screen 12px -> 14px (12.5px on phones), PDF 8.5pt -> 10pt; Admin and portal; checked at 1366/390 and in the PDF.
