---
id: 0302
title: Order sheet 1000 random files
stage: green
date: 2026-11-10
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: chat
labels: ["order-sheet","excel","csv","tests"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/read-sheet.ts
tests:
 - seeded generator of 1000 messy sheets (xlsx 695, csv 305) → 1000/1000, 28,950 rows, 198,867 cells, 47 refused by rules
 - mutation check: old reader (no formats, UTF-8 only) → 383/1000, so the test catches faults
 - 100-case script still 100/100
---

## Prompt

mazeed 1000 kro test , k ulti seedhi customer files jese deta he , agy peeche format, sb kro

## Response snapshot

Built a seeded generator: random column sets/order, heading case/spaces/line breaks, Qty aliases, bare Name/Number, Sr No, blank heading, duplicate heading, title rows, empty rows, prefilled Sr No tail, hidden rows/cols, number formats (00/000/@/0.00/#,##0/%/formula/negative), rich text, hyperlink, formulas, booleans, dates, Unicode names; xlsx with extra sheets/renamed Orders; CSV with , ; tab, UTF-8, BOM, UTF-16, ANSI, CRLF. Reader fixes found while building: CSV decoding (UTF-16 BOM, Windows-1252 fallback), separator from the Size heading line (title rows safe), xlsx picks Orders → first sheet with a Size heading → first. Result 1000/1000.

## Outcome

- ✅ Impact: reader proven on 1000 messy files
- 🧪 Tests: 1000/1000; mutation 383/1000
- 📁 Files: 1
- 🔁 Next prompts: keep both scripts as a permanent test; Colors sheet; "No size" count
- 🧠 Reflection: building the generator itself exposed 3 real gaps (ANSI CSV, title row separator, renamed sheet)
