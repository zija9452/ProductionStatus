---
id: 1413
title: Price list single kit extra sizes
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["prices", "catalog", "kit", "migration", "portal"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/domain/prices.ts
 - src/lib/db/schema/catalog.ts
 - drizzle/0117_price_row_drop_old.sql
 - drizzle/0118_price_row_single_kit.sql
 - src/lib/admin/schemas.ts
 - src/lib/admin/queries.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
 - src/components/admin/PriceAdmin.tsx
 - src/app/(portal)/portal/[tab]/page.tsx
 - tests/unit/prices.test.ts
 - tests/unit/admin-schemas.test.ts
 - tests/unit/master-cache.test.ts
 - tests/e2e/fixtures/users.ts
tests:
 - tests/unit (64 files, 834 passed); tsc clean; temporary Playwright run (admin single + kit, customer portal, 1280/390) passed and removed
---

## Prompt

prices me pehle category choose krni hen , then product , then style then fabric then prices den ge , ek normal price hon ge , or ek 2xl , 3xl , 4xl , is trha se , ab ye xl jitna bhana chahe user plus click krne pr text aye nexyt next me 2,3,4,5sath xl bhi , or is k price enter kren , or mjhe kit k bhi prices dene hen , prices me aesa kese kr sktu hun me ?? or price list neet and clean bni ho k samjhne me asani ho staff k , or yhi price list hm customer ko bhi show kren ge na phr ?? to kia hona chahiye he?? or prices kahn use hoty hen ? jb order bne to alg col me save hon aesa na ho k price change to invoices bhi change ho jayen hmari , kher ye to bd ki bt hr , abhi bs itna kro
(answers) qty bands: "No, one normal price"; "+": auto next 2XL, 3XL…; kit: "price do trha se set kren ge single piece , or kit k , jb staff single kre to yhi process chle , jb kit kre to pair me aye k category ek br , product 2 br , or style jo chahe wo ? samjh ayi ??"; customer sees same list: yes; kit fabric: per product; kit size: always 2
(mid-turn) kia kiya he short me >

## Response snapshot

price_row reworked (0 rows existed; migrations 0117 drop, 0118 add): kind single|kit, product/style/fabric 1 and 2 (kit only, check constraint), price, size_prices jsonb. Admin form: Single piece / Kit (pair) → Category → per piece Product → Style → Fabric → price → "+ 2XL", "+ 3XL"… (nextExtraSize). Save checks styles/fabrics switched on for the customer and both kit pieces in one Category. List: chips All / Single piece / Kit, columns Category, Item, Fabric, Price, Extra sizes. Customer portal Price list shows the same, one section per Category. Delete guards for product, style, fabric in a price list. Prices still not saved on orders (later: snapshot on order).

## Outcome

- ✅ Impact: new price list for single pieces and kits with extra-size prices
- 🧪 Tests: unit 834 passed, typecheck clean, live UI check passed
- 📁 Files: listed above
- 🔁 Next prompts: deploy; later, copy prices into orders/invoices
- 🧠 Reflection: price data model changed; ADR candidate

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): vitest PASS, tsc PASS, Playwright PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): order price snapshot
