# Tasks: Administration

**Input**: plan.md, spec.md, data-model.md, research.md · Tests: domain/unit first (constitution VII), Playwright for admin flows.

## Phase 1: Setup

- [X] T001 Add optional CLOUDINARY_CLOUD_NAME / CLOUDINARY_API_KEY / CLOUDINARY_API_SECRET to `src/lib/env.ts` and `.env.example`; add `.data/` to `.gitignore`

## Phase 2: Foundational

- [X] T002 [P] Failing tests for admin rules (`wouldRemoveAdmin`, username normalize, price validation) in `tests/unit/admin-rules.test.ts`
- [X] T003 [P] Failing tests for zod schemas (staff create/update, category, fabric, chart, price, terms) in `tests/unit/admin-schemas.test.ts`
- [X] T004 [P] Failing tests for Cloudinary signature + dev token in `tests/unit/storage-sign.test.ts`
- [X] T005 Implement `src/lib/domain/admin-rules.ts` (T002 green)
- [X] T006 Implement `src/lib/admin/schemas.ts` (T003 green)
- [X] T007 Drizzle tables category, fabric, size_chart, price_row, terms_version, admin_log + route enum in `src/lib/db/schema/catalog.ts`; export from index; generate + apply migration in `drizzle/`
- [X] T008 Storage adapters `src/lib/storage/cloudinary.ts`, `src/lib/storage/dev-local.ts`, `src/lib/storage/index.ts` + routes `src/app/api/dev-upload/route.ts`, `src/app/api/dev-files/route.ts` (T004 green)
- [X] T009 `ADMIN_SECTIONS` in `src/lib/domain/nav.ts`, admin access to `administration/<section>` in `src/lib/domain/access.ts` + unit test cases in `tests/unit/access.test.ts`
- [X] T010 `requireAdmin()` in `src/lib/auth/guards.ts`; `logAdmin()` in `src/lib/admin/log.ts`; read queries in `src/lib/admin/queries.ts`
- [X] T011 Idempotent catalog seed `scripts/seed-catalog.ts` + `seed:catalog` script in `package.json`
- [X] T012 Administration routing: `src/app/(staff)/app/administration/page.tsx` (→ users), `[section]/page.tsx`, `SectionTabs` in `src/components/admin/SectionTabs.tsx`

## Phase 3: US1 Staff accounts (P1)

- [X] T013 [US1] Actions createStaff, updateStaff, setUserStatus (atomic last-admin guard), resetStaffPassword in `src/app/(staff)/app/administration/actions.ts`
- [X] T014 [US1] Users list + detail panel (create form, edit roles/department with double-role option, disable/enable, reset password, admin log history) in `src/components/admin/UsersAdmin.tsx`
- [X] T015 [P] [US1] Playwright: create Filing Designer → logs in; double role; disable/enable; reset password; last admin refused; non-admin refused in `tests/e2e/admin-users.spec.ts`

## Phase 4: US2 Categories & fabrics (P1)

- [X] T016 [US2] Actions saveCategory, saveFabric in `actions.ts`
- [X] T017 [US2] `CategoriesAdmin.tsx` (name, active, order, route) and `FabricsAdmin.tsx` in `src/components/admin/`
- [X] T018 [P] [US2] Playwright: seeded list order/routes, add/rename/deactivate, duplicate refused in `tests/e2e/admin-catalog.spec.ts`

## Phase 5: US3 Size charts, price list, terms (P2)

- [X] T019 [US3] Actions createUploadTarget, saveSizeChart, setSizeChartActive, savePriceRow, deletePriceRow, publishTerms in `actions.ts`
- [X] T020 [US3] `FileUpload.tsx` (direct signed upload with progress), `SizeChartsAdmin.tsx`, `PriceAdmin.tsx`, `TermsAdmin.tsx` in `src/components/admin/`
- [X] T021 [US3] Customer tabs Sizing specs (cards + callout + open file), Price list (prototype table, empty text), Terms (latest + version) in `src/app/(portal)/portal/[tab]/page.tsx`
- [X] T022 [P] [US3] Playwright: upload chart → customer sees it; price rows → customer table; publish terms → version 2 shown in `tests/e2e/admin-catalog.spec.ts`

## Phase 6: US4 Customers (P3)

- [X] T023 [US4] `CustomersAdmin.tsx` (search club/email/phone, sign-up method, requests 0, disable/enable)
- [X] T024 [P] [US4] Playwright: disable customer → login shows disabled message in `tests/e2e/admin-users.spec.ts`

## Phase 7: Polish

- [X] T025 Run `npm test`, `npm run test:e2e`, `npm run build`, lint; fix failures

## Dependencies

Setup → Foundational (T002–T012) → US1/US2 in parallel → US3 → US4 → Polish. Tests before implementation in each phase.
