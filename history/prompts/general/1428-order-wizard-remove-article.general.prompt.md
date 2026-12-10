---
id: 1428
title: Remove an article on the order sheet step
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["order-wizard", "portal", "ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/requests/OrderWizard.tsx
tests:
 - temporary Playwright: two mockups picked, remove one on the sheet step, remove the last (back to Choose mockups), 1366 and 390 screenshots
---

## Prompt

ok , when i create an order in customer portal and i select two diff mockup and details filling page i want to remove first mockup which i mistakenly add , so there is no remove button

## Response

Added "✕ Remove" on each article's box on the "Fabric & order sheet" step (next to its status pill). It asks to confirm, removes the article and its fabric/sizes, renumbers that mockup's sheets (sheetPerArticle), drops the mockup when it has no article left, and goes back to "Choose mockups" when nothing is left.

## Outcome

- ✅ Impact: a mockup picked by mistake can be removed without going back
- 🧪 Tests: tsc, eslint, browser flow
- 📁 Files: OrderWizard.tsx; not committed
- 🔁 Next prompts: none
- 🧠 Reflection: none

remove with no cross icon

Response: button text is now just "Remove" (no ✕).

Add fabric & sizes aticle 1 . jersey or short , put the text next to that

Response: the status pill (Add fabric & sizes / Add fabric / Add sizes / ✓ Filled) now sits right after "Article 1 · Jersey"; Remove alone on the right. Checked at 1366 and 390.
