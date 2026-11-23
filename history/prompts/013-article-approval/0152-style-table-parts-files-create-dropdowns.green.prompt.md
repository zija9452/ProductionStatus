---
id: 0152
title: Style table, parts, files, create dropdowns
stage: green
date: 2026-10-29
surface: agent
model: claude-opus-5-5
feature: 013-article-approval
branch: 013-article-approval
user: Zija Yaseen
command: none
labels: ["admin","styles","parts","migration","ui"]
links: {spec: null, ticket: null, adr: null, pr: null}
files:
 - src/lib/db/schema/catalog.ts
 - drizzle/0038_style_table.sql
 - src/lib/admin/queries.ts
 - src/lib/admin/schemas.ts
 - src/app/(staff)/app/administration/actions.ts
 - src/app/(staff)/app/administration/[section]/page.tsx
 - src/lib/domain/nav.ts
 - src/lib/domain/products.ts
 - src/lib/requests/products.ts
 - src/app/(portal)/portal/[tab]/actions.ts
 - src/components/admin/CatalogForms.tsx
 - src/components/admin/CategoriesAdmin.tsx
 - src/components/admin/StylesAdmin.tsx
 - src/components/admin/NamedAdmin.tsx
 - src/components/requests/MockupWizard.tsx
 - tests/unit/admin-schemas.test.ts
tests:
 - npm test (274 passed); tsc, eslint pass; not tried in browser
---

## Prompt

acha hm style me hi parts den ge , jese category select ki , then hm ne product k , article ka nam product kr do , then hm ne us ka style btaya , style k bd hi hm usi style k parts mange ge , yani k pattern , k us jersey me front , back , left sleeve ,. right sleeve , neck he , ya troiser he to kiaa he , bs ise duynamic rlkhna he qk ye pattern hoodie k time change hon ge or style pr change hon ge , parts k bd usi me mockup k pattern den ge , wo ek se zyada ho skty hen main dena imp he , jo k main pr aye ga , or baki bhi de skty hen , isi trha size specs bhi sui me , acha dropdown me hmari cartegory or article na ho to hm usi wakt create kr sken , jese dropdown me uper  ajaye create ka hi , jese appsheet ki ui me hota he
(answers) 1.ok , 2.ok , 3. ok , 4. parts kese product se hat kr ayen ge ? user admin khud part k anm de gaa , 5.ok , 6. ok ,
(mid-turn) section bhi to thk kro , categories hi rkho us ka nam , or product ka product hi rkho

## Response snapshot

New `style` table (product, name, part_ids, active, order); style files stay in customer_doc with style_id + is_main (migration 0038; article.part_ids dropped; no styles/parts existed). Style form: Category (+ Create category) → Product (+ Create product) → Style → Parts chips (+ New part) → Mockup patterns (several, one Main, required) → Size specs (several, one Main, required) → Order/Active. "Articles" renamed "Products" in Admin; URLs /administration/categories and /administration/products. Wizard: parts come from the chosen style (switching style drops parts it lacks), main mockup big with the others as small tiles; pickDoc prefers main. Parts tab shows "Used in" styles and filters by product.

## Outcome

- Impact: styles own parts and files; inline creation in dropdowns
- Next: owner tries the Style form; customer wizard labels still say "Article"
