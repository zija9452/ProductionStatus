---
id: 1402
title: Wipe catalog, orders and mockups
stage: misc
date: 2026-12-08
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["data-wipe", "catalog", "orders", "mockups", "production-db"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/cache/master.ts
tests:
 - tests/unit/master-cache.test.ts (9 passed)
---

## Prompt

sari delete kr do catalogs , me new bnaun gi
(mid-turn) orders or mockup bhi
(answers) fabrics too: "Haan, fabrics bhi"; delete all mockups and orders: "Haan, sab delete karo"; numbering from 1: "Haan, 1 se shuru"

## Response snapshot

On the production Neon DB, after the owner confirmed: deleted every request (3 mockups, 1 order) with its cascades (items, history, files, designs, messages, order sheet), shipments, notification_read and offline_op rows. Also deleted the whole catalog: categories, products, styles, docs, customer switches, W&H, weights, price rows and the 7 fabrics. Restarted the sequences: MR-1, OR-1, shortfall 1, shipment 10001. Deleted 25 Cloudinary files. Kept 2 customers, 22 users, 41 employees and the settings. Added customerFabric to MASTER_TABLES, because orderFabrics, which is cached, reads it.

## Outcome

- ✅ Impact: clean catalog and requests for the owner to rebuild
- 🧪 Tests: master-cache test passes
- 📁 Files: src/lib/cache/master.ts
- 🔁 Next prompts: deploy the new catalog code, then build the catalog
- 🧠 Reflection: the live-test F1–F10 evidence on orders is gone (owner accepted)

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): post-wipe counts all 0
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
