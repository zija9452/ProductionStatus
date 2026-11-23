---
id: "0114"
title: "Typed sizes and dummy template rows"
stage: green
date: 2026-10-28
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["order", "sheet", "template"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - public/Standard_Order_Template.xlsx
  - src/lib/domain/sheet.ts
  - src/lib/domain/order.ts
  - src/components/requests/SheetForm.tsx
  - tests/integration/template.test.ts
tests:
  - npm test (273 passed, incl. template integration), tsc, eslint
---

## Prompt

manual me size type bhi krsken, or mere excel k template se data k dummy likh do , k accidentally ciustomer ne whi upload kr di to wo dummy wala use catch kr ske , k is me dummy he ,

## Response snapshot

Form: Size is a text box with the standard sizes as suggestions; "large" becomes L on leaving the box. Template: the
5 example rows' Front/Back Names now read "DUMMY ALI" etc., READ ME point 10 says to delete them (text format, frozen
header, merges, widths checked unchanged). A sheet with DUMMY in any cell is refused on upload and again on submit
(the rules run on the server too).

## Outcome

- Impact: an unchanged template can't become an order by mistake; any size can be typed.
- Tests: 273 pass (template test: as-is refused, without DUMMY parses all 18 headers); not tried in the browser.
