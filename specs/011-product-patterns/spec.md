# Feature Specification: Products with patterns and size charts (advanced mockup request, part 1)

**Feature Branch**: `011-product-patterns` · **Created**: 2026-10-24 · **Status**: Draft
**Input**: owner PDF "Software Design-1 Mockup Layout" (Step 1 customer view); chat 2026-10-24 ("Level 1 ko hi
advanced bnana", company defaults so a new customer never sees an empty list, dummy data to walk the flow, all
customer-facing data in the cloud). Changes feature 003 (mockup wizard) and 002 (Administration).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Admin sets up sports, products and company defaults (Priority: P1)
Administration → Categories becomes **Sports → Products**. A sport (e.g. Basketball) holds products (Jersey,
Shorts); a product has a name, Active, order, default route and **Neck styles** (e.g. V-neck, Round). Each product
can have a **company default size chart** and a **company default mockup pattern** (one image: blank front and back).
A size chart is a table (Size + measurements, unit inches or cm) and may also have a file. On a customer's page the
existing Size charts / Mockup pattern tabs can add that customer's own chart or pattern **for a product**; it
replaces the company default for that customer only.

### User Story 2 - Customer picks products (Priority: P1)
Step 1 of the mockup wizard shows the products as **tiles grouped by sport** with their name ("Basketball Jersey").
Each tile shows the product's **mockup pattern** (blank front/back) so the customer sees what a polo, jersey or soccer
kit looks like. Tapping a tile adds a product card; tapping again adds one more (✓ ×2).

### User Story 3 - One card per product, like the PDF (Priority: P1)
Each card: product name; on the left the **mockup pattern** (blank front/back) and the **size chart** (table and/or the
customer's chart picture shown inline); then **Neck style** (if the product has any), **Mockup description** with
"Upload ideal image", **Front description** with Upload, **Back description** with Upload. (No "Same design as": owner
2026-10-24 "ye to unnecessary he, jb hm ideal image le rhe hen"; every card is its own design.) The request title field is labelled "Team / request
name". No request-wide "Overall notes" box: each card has its own "Overall look" (owner 2026-10-24). Review shows each card's neck style and descriptions.

### User Story 4 - Staff see what the customer saw (Priority: P2)
The mockup detail (Admin, Mockup Incharge, Designer) shows per product: **the mockup pattern for that customer and
product (own, else company default)**, the size chart shown to the customer, neck style, the three descriptions and the
files under Ideal / Front / Back. Production patterns are for staff only.

### User Story 5 - Dummy data to walk the flow (Priority: P2)
`npm run seed:defaults` creates sports (Basketball, Soccer, Baseball, Volleyball, Cricket, Teamwear) with products,
neck styles, a company size chart per product (common sportswear measurements, XS–3XL) and a drawn blank front/back
pattern per product shape (SVG). Files are uploaded to the cloud store, rows go to Neon. Running it again changes
nothing. Admin can edit or replace all of it.

### Edge Cases
- A product with no chart or pattern (customer or company) shows "No size chart yet" / a plain placeholder; the
  request can still be sent.
- Existing categories and old requests keep working: existing categories move under the sport "Teamwear".
- A customer's own chart for a product hides the company one for that customer; a hidden (inactive) own chart does not.
- "Same design as" cannot point to itself or form a loop; removing the card it points to clears it.
- Sizing specs tab: the customer sees, per product, their own size chart or else the company default. Production
  patterns are never shown to customers.
- Order request: the customer picks an approved mockup and sees the mockup we sent (already so in 005).

### Clarifications (2026-10-24, defaults chosen by the agent; owner may change)
- Neck style is asked in the mockup request; fabric stays in the order request only (decision #8 kept for fabric).
- The separate Designs panel is gone; each card is its own design (design key 1, 2, …), so features 004–006 keep working.
  The stored `same_as` column and its rules stay for requests that might use it later; the wizard always sends none.
- Request title = team name in the PDF ("BULLDOG MOCKUP").
- Pins on the pattern, team colors, start from a past design, approval pins and revision compare are part 2
  (not in this feature).
- Pattern = one picture with front and back side by side (as in the PDF).
- Owner 2026-10-24: "pattern nhi dikhayen ge customer ko, sirf mockup dikhayen ge, or order k wakt bhi hmara sent
  kia gya mockup dikhayen ge". Changed the same day: "mockup ka pattern ... dikhao", "use pta kese chle ga k phr kesi
  hoti hen polo ya jersey" — the **mockup pattern** (blank front/back) is shown to the customer on tiles and cards;
  production **patterns** stay staff-only; at order time the customer sees the mockup we sent.
- Owner 2026-10-24: "neck style change hoga to change hogi na mockup picture" — a mockup pattern can be for one neck
  style of a product; the card picture follows the chosen neck style (customer's own for that neck style → company's
  for that neck style → general picture of the product → any picture). The item keeps the pattern for its neck style.
- Owner 2026-10-24: "size charts me image upload kr skte hen na? ek se zyada?" — a product can have several size
  charts (e.g. Men, Youth); the customer sees all their own ones, else all the company ones; the item keeps all of them.
- Customers' own size charts are usually pictures they gave us: Admin uploads the picture for that customer and
  product; a table is optional. The customer's own chart always replaces the company default.
- Records in Neon, files in Cloudinary (cloud store); nothing customer-facing in the code's public folder.

## Requirements
- FR-001 Sports table; products (categories) belong to a sport, unique per sport; neck styles per product.
- FR-002 Size charts and mockup patterns can be company defaults (no customer) and are linked to a product; a
  size chart holds a table and an optional file.
- FR-003 Lookup: customer's active doc for the product, else the company default, else none.
- FR-004 Wizard step 1: tiles by sport with the mockup pattern picture; product cards as US3; validation as today (title,
  at least one product, some file or description or notes).
- FR-005 Request items store neck style, front/back descriptions, "same as" and the chart/pattern doc ids shown;
  files carry Ideal / Front / Back.
- FR-006 Staff mockup detail shows US4; customer pages show mockup patterns but never production patterns.
- FR-007 Seed script for US5, idempotent, files to the cloud store.
- FR-008 Administration: Sports & products, company defaults, per-customer per-product charts/patterns.

## Success Criteria
- SC-001 A brand-new customer sees products and size charts without any admin setup beyond the seed; staff see the
  company pattern for every product.
- SC-002 Unit tests for lookup, "same as" rules and chart validation; e2e for admin setup → customer request →
  staff detail.
