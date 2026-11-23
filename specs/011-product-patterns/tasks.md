# Tasks: Products with patterns and size charts

- [x] T001 Rules + unit tests `src/lib/domain/products.ts`: display name, doc lookup (own → company → none), "same as" (no self/loop, cleared on remove), size chart table validation
- [x] T002 Schema + migration: `sport`; category.sport_id + neck_styles (existing → "Teamwear"); customer_doc.customer_id nullable + category_id + chart; request_item neck_style, front_desc, back_desc, same_as, size_chart_doc_id, pattern_doc_id; request_file.side
- [x] T003 Seed `scripts/seed-defaults.ts` + `npm run seed:defaults`: sports, products, neck styles, size charts, SVG patterns uploaded to the cloud store; idempotent
- [x] T004 Administration: Sports & products (neck styles), company defaults (size chart table + file, pattern), product on customer charts/patterns
- [x] T005 Wizard: product tiles by sport, product card (size chart, neck style, three descriptions with uploads, same as), review; submit + server checks
- [x] T006 Staff mockup detail shows pattern (staff only) + chart + sides; customer request page shows products and charts; Sizing specs tab shows only size charts
- [x] T007 E2E: admin setup → customer request with pattern/chart → staff detail; update mockup-request e2e
- [ ] T008 tsc, lint, unit, e2e, build; commit
