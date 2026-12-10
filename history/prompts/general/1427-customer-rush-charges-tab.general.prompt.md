---
id: 1427
title: Customer Rush Charges tab
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["rush-charge", "customer", "admin", "price-list", "pdf"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0121_customer_rush_charge.sql
 - src/lib/db/schema/customer.ts
 - src/lib/domain/prices.ts
 - src/lib/domain/nav.ts
 - src/lib/admin/schemas.ts
 - src/lib/admin/queries.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/components/admin/RushAdmin.tsx
 - src/components/admin/PriceAdmin.tsx
 - src/components/admin/AdminList.tsx
 - src/components/ui/PriceSheetHead.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - src/app/api/price-list/route.ts
 - src/lib/reports/price-pdf.ts
 - tests/unit/prices.test.ts
 - tests/unit/admin-schemas.test.ts
tests:
 - npx vitest run tests/unit (843 pass; rush helpers + RushCharge schema added)
 - temporary Playwright flow: add flat, change to percent, remove; 1366 and 390 screenshots
 - PDF built directly with the rush line
---

## Prompt

customer me ek or tab ho
add one more tab "Rush Charges" in a customer section .We charge rush chrages of 1 qty , so In rush tab make two chip and option flat/ fixed and percent , Flat charges option per qty how much , and dollar or pkr ? and in percentage 10 percent or 20 percent , user can add thier prices own

(answers: one per customer; percent of the item's price; customer sees it under the price list)

Follow-ups during the work:
- (pasted form text) side bar open button ??
- 10% 20% remove options
- and in a customer we can set just one rush charge , either percent or fixed
- and by default no one should be selected
- These buttons are not follow the my project theme ui , see printing side panel

## Response

New "Rush Charges" customer tab, like the other tabs: a list (one row at most) and "+ Rush Charge" opens the side panel; click the row to change or remove it. Form: Flat / Fixed or Percent (nothing chosen at first); Flat → $ Dollar or Rs Rupee, then the amount per piece (dollars with cents, rupees whole); Percent → typed percent of the item's price (above 0, at most 100), no 10/20 presets. Stored on customer (rush_kind, rush_value, rush_currency; migration 0121, check constraints). Shown as "Rush charge: $1.50 per piece" / "15% of the item's price, per piece" under the price list for staff and customer, and in the PDF. Choice buttons now use the app's shared Chips (as Printing), also in the Price form.

## Outcome

- ✅ Impact: rush charge per customer, visible to customer
- 🧪 Tests: 843 unit tests pass; browser flow and screenshots
- 📁 Files: listed above; not committed
- 🔁 Next prompts: use the rush charge when orders get prices
- 🧠 Reflection: the running dev server kept an old price_row schema for the PDF route; restart the dev server
