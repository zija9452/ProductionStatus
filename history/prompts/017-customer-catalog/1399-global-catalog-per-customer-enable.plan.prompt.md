---
id: 1399
title: Global catalog with per-customer enable
stage: plan
date: 2026-12-08
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["catalog", "customer-catalog", "size-specs", "plan"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - none (exploration and plan only)
tests:
 - none
---

## Prompt

explore my whole project , and is me abhi ye ho rha he k admin se globally add hoty hen catalog or customer k alg krne prte hen , to aesa ho k admin hi add kre catalog jo k globally he is me category , product , style , patterns , Sizes, Mockup Patterns , Real piece photo ho , is me size spec na ho , customer catalog me ye sb details a jayen , or wo bhi disable , s customers ko , or size specs ka option sb se last me k wo bs ye dal ske , or neeche to active and disable he hi , jb admin add kre koi product style to by default customers pas disable rhe , jis customer ko need hogi hm use de den ge specs dal kr , kia kro ge ??

## Response snapshot

Explored spec 017 and the catalog code (schema/catalog.ts, lib/requests/products.ts customerCatalog, lib/admin/queries.ts listStyles, components/admin/StylesAdmin.tsx, customer [tab] page). Today a customer catalog is a separate copy (category/article/fabric rows with customer_id). Proposed: global styles only in Admin → Catalog (Size specs removed from that form); new link table customer_style (customer_id, style_id, active default false); customer Catalog tab lists every global style read-only with Size specs (customer_doc with customer_id + style_id) last and an Active toggle; customer portal and order checks read enabled links. Asked clarifiers: existing customer-owned catalogs, Width & Height / garment weight scope, fabrics, whether enabling requires a size spec.

## Outcome

- ✅ Impact: plan proposed, awaiting owner answers
- 🧪 Tests: none
- 📁 Files: none changed
- 🔁 Next prompts: owner answers → update spec 017 → implement
- 🧠 Reflection: the change reverses spec 017 decision 1 (copies per customer); ADR-worthy

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): link table instead of copying rows
