---
id: 1418
title: Price currency dollar or rupee
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["prices", "currency", "migration", "production-db"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/prices.ts
 - src/lib/db/schema/customer.ts
 - src/lib/db/schema/catalog.ts
 - drizzle/0119_customer_currency.sql
 - drizzle/0120_price_row_currency.sql
 - src/lib/admin/schemas.ts
 - src/lib/admin/queries.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/components/admin/PriceAdmin.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - tests/unit/prices.test.ts
 - tests/unit/admin-schemas.test.ts
tests:
 - tests/unit (837 passed); tsc clean; temporary Playwright run ($ default, $12.50 saved, Rs saved, Rs remembered, portal) passed and removed
---

## Prompt

(Rs) ye price dollar me den ge hm exports k sath working hogi
(answers) cents allowed: yes; currency: choose per customer
(mid-turn) tab na ho alg se , bs price set krte me hi dollar or Rs ka tab de dena , or yad rkh lena k last time kia dia tha , next time usi customer ka whi show krwa dena ui pr like we did it for fabric

## Response snapshot

Prices now kept in cents. Each price row has its own currency (USD | PKR, migration 0120); the price form has a full-width "$ Dollar / Rs Rupee" choice; a new price starts with the customer's last used currency (customer.currency, migration 0119, default USD, updated on save). Dollars allow 2 decimals, rupees whole (readPrice / centsOk). Admin list and customer portal show "$12.50" / "Rs 1,500". The first idea (a currency setting on the Details tab) was removed at the owner's request. Two real rows of "ss sports" saved earlier in whole units (13, 25 + Oversize) were converted ×100 to cents ($13.00, $25.00).

## Outcome

- ✅ Impact: dollar or rupee prices per row, remembered per customer
- 🧪 Tests: unit 837 passed, typecheck clean, live UI check passed
- 📁 Files: listed above
- 🔁 Next prompts: deploy; later, copy price + currency into orders
- 🧠 Reflection: unit change (whole → cents) needed a data fix for rows saved in between

## Evaluation notes (flywheel)

- Failure modes observed: owner had saved 2 real rows between migrations; caught by a post-test count
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, Playwright PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
