---
id: 0164
title: Create category popup in dropdown
stage: green
date: 2026-11-03
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","categories","ui"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
tests:
 - npx tsc --noEmit (clean)
 - npx eslint on changed files (clean)
---

## Prompt

product an dstyle me jo category dropdown he us me category create krna ka option ui friendly kro , k agr mjhe koi category create krni he to pehle me create category pr click krun then mere pas foam or side bar or pop up jis trha category me fields hoti hen us ka , then me create krun or udhr alg button ho na ,

(follow-up) hn, or ye change nhi ho rha he , pehle jesa hi he

## Response snapshot

First attempt never ran (shell hung before the edit). Applied: SelectOrCreate "+ Create …" now opens a pop-up (CreateDialog) with the full form (Name, Order, Active; typed text prefilled, next order), Create saves and selects it. Used for Category (Products + Styles) and Product (Styles, category shown locked). Events stop at the pop-up so the panel form is not submitted/closed.

## Outcome

- Impact: Admin creates category/product from the dropdown via pop-up form
- Next: owner checks in browser
