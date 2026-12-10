---
id: 1426
title: Kit fabric named per piece
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["price-list", "kit", "ui", "pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/prices.ts
 - src/components/ui/PriceLines.tsx
 - src/components/admin/PriceAdmin.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/lib/reports/price-pdf.ts
 - tests/unit/prices.test.ts
tests:
 - npx vitest run tests/unit (added fabricLines test)
 - temporary Playwright screenshots 1366/390 and the PDF with a kit
---

## Prompt

i cannot differntiate between which fabric belongs to jersey or which one belong to short ?

## Response

Kit rows now show each piece on its own line in Item (Jersey · Round Neck / Shorts · Without Pocket Shorts) and Fabric names the product first (Jersey: Polyzone 160 GSM / Shorts: Mesh 160 GSM), lines side by side. New helper fabricLines in prices.ts (single piece = just the fabric) with a unit test; shared `Lines` component; same in staff, portal and PDF.

## Outcome

- ✅ Impact: clear which fabric belongs to which kit piece
- 🧪 Tests: unit tests pass; visual checks
- 📁 Files: listed above; not committed
- 🔁 Next prompts: none
- 🧠 Reflection: none
