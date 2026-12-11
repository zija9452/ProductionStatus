---
id: 1521
title: Search, cleanup, upload and price list fixes
stage: general
date: 2026-12-11
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: free text
labels: ["security","search","performance","cleanup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/app/api/price-list/route.ts
 - src/lib/storage/cloudinary.ts
 - src/lib/domain/search.ts
 - src/lib/search-where.ts
 - src/lib/requests/queries.ts
 - src/lib/requests/kit.ts
 - src/lib/requests/customer-approvals.ts
 - src/lib/requests/shortfalls.ts
 - src/lib/billing/queries.ts
 - src/app/(staff)/app/shortfall-actions.ts
 - src/components/admin/AdminList.tsx
 - src/components/admin/CatalogForms.tsx
 - src/components/reports/ReportGenerator.tsx
 - src/components/reports/ShipmentPlanPicker.tsx
 - src/components/ui/MultiPick.tsx
 - src/components/work/AfterApprovalChanges.tsx
 - src/components/work/ConfirmationList.tsx
 - src/components/work/ShortfallList.tsx
 - src/components/work/WorkList.tsx
 - src/lib/offline/orders.ts
 - src/lib/db/schema/request.ts
 - src/lib/db/schema/customer.ts
 - src/lib/db/schema/shortfall.ts
 - src/lib/db/schema/billing.ts
 - drizzle/0133_search_trgm.sql
 - src/lib/maintenance/log-cleanup.ts
 - src/lib/auth/auth.ts
 - tests/unit/search.test.ts
tests:
 - tests/unit/search.test.ts (new)
 - npx vitest run (877 passed)
 - tsc, eslint
---

## Prompt

3. add check  , 4. add, yeah search box ko effevient krne hen sb k , jese europeansports me hen , order nmb exact baki sb me diffe order bhi or dekh lena us me , or fast bhi jo tm ne kaha he . or mene dia hua he na sync off ka , whn se load nhi hoty kia ? whi se hon load bs jb koi change ho to gaain sync ho jata he na ? hn log audit session every 15 days me last khu delete ho jaye usse last 15 days k , jese aj he 11-12 to last 15 day hta kr sb hi delte ho jayen or ye bs every 15day bd ho ,

## Response snapshot

Price list download is Super Admin only. Cloudinary picture/PDF uploads are signed with allowed_formats (size per file is capped by the Cloudinary account limit; no signed byte-size parameter exists). One search rule for every box, as in European Sports: numbers exact (OR-12/12/00012 find OR-00012 and its parts only), everything else words in any order; pg_trgm GIN indexes (migration 0133, applied). Every 15 days, triggered after a login and claimed in app_setting: admin_log older than 15 days deleted (invoice history kept) and sessions unused for 15 days deleted; first run deleted 79 log rows and 146 sessions. Explained online lists come from the server page by page; the saved copy is used offline, refreshed only for changes. Spelling-mistake fallback not added (offered).

## Outcome

- ✅ Impact: faster, exact search; smaller log tables; two audit fixes
- 🧪 Tests: 877 unit tests pass; searches run against the DB
- 📁 Files: listed above
- 🔁 Next prompts: spelling fallback? keep or delete invoice history in cleanup?
- 🧠 Reflection: no signed size limit in Cloudinary; size check stays the account limit

## Evaluation notes (flywheel)

- Failure modes observed: drizzle inArray typing with SQL columns, used sql in instead
- Graders run and results (PASS/FAIL): PASS
- Prompt variant (if applicable): n/a
- Next experiment (smallest change to try): word_similarity fallback when nothing matches
