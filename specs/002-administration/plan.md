# Implementation Plan: Administration

**Branch**: `002-administration` | **Date**: 2026-10-20 | **Spec**: [spec.md](./spec.md)

## Summary

Admin-only Administration area at `/app/administration/<section>` (Users, Customers, Categories,
Fabrics, Size charts, Price list, Terms) in the staff look (sub-tabs, table, right detail panel),
backed by new Drizzle tables, admin-guarded Server Actions with zod, an admin log, the last-admin
guard done atomically in SQL, and a first real cloud storage adapter (Cloudinary, signed direct
uploads) with a dev fallback. Customer tabs Sizing specs, Price list and Terms show this content.

## Technical Context

**Language/Version**: TypeScript 5 strict, Node 24
**Primary Dependencies**: existing (Next.js 16.4, Better Auth 1.7, Drizzle 0.45, zod 4). No new packages:
Cloudinary is called over its REST API with a server-side SHA-1 signature.
**Storage**: Neon (new tables); files: Cloudinary when `CLOUDINARY_*` env is set, otherwise (dev only)
a local `.data/uploads` adapter behind the same interface
**Testing**: Vitest (admin rules, schemas, signature), Playwright (admin flows, customer tabs)
**Project Type**: single Next.js app
**Constraints**: Admin-only on server; last active Admin can never be removed; file bytes never go through
Vercel functions; size chart files PDF/image ≤ 20 MB
**Scale/Scope**: ~50 staff, hundreds of customers, ~10 categories/fabrics, a few charts

## Constitution Check

| Principle | Status |
|---|---|
| I Prototype fidelity | PASS — staff tables/panel, customer tabs copy prototype markup (price table, chart cards, callout) |
| III Isolation & security | PASS — `requireAdmin()` in every page and action; non-admin access tests |
| IV/V Workflow, send-back | N/A |
| VII Test-first | PASS — `admin-rules`, schemas, cloudinary signature unit tests first |
| VIII Type safety | PASS — shared zod schemas in `src/lib/admin/schemas.ts` |
| IX Simplicity | PASS — no SDKs added; dev storage adapter is the only extra (justified: tests without cloud keys) |
| XII Administration | PASS — this feature |
| Storage constraint | PASS — `settings` scope → cloud via `lib/storage/routing.ts`; direct signed upload |

## Design

- **Data** ([data-model.md](./data-model.md)): `category`, `fabric`, `size_chart`, `price_row`,
  `terms_version`, `admin_log`; enum `route` (printing|cutting). Idempotent seed
  `npm run seed:catalog` (categories all → printing, fabrics, chart names, terms v1).
- **Access**: `ADMIN_SECTIONS` in `lib/domain/nav.ts`; `canAccess` allows admin on
  `administration/<section>`; `/app/administration` redirects to `users`.
- **Rules** (`lib/domain/admin-rules.ts`, pure): role validation reuse, `canRemoveAdmin`,
  `wouldRemoveAdmin(before, after)`, price validation, username normalization.
- **Last-admin guard**: single conditional `UPDATE … WHERE (SELECT count(*) of other active admins) >= 1`
  when the change removes admin power; 0 rows → refuse.
- **Actions** (`app/(staff)/app/administration/actions.ts`): createStaff, updateStaff, setUserStatus,
  resetStaffPassword, saveCategory, saveFabric, saveSizeChart, setSizeChartActive, savePriceRow,
  deletePriceRow, publishTerms, createUploadTarget. Each: `requireAdmin` → zod → write → `admin_log`
  → `revalidatePath`. Disabling deletes sessions; password reset deletes sessions.
- **Storage**: `lib/storage/cloudinary.ts` (`createUpload` returns signed form fields for
  `https://api.cloudinary.com/v1_1/<cloud>/auto/upload`, `getDownloadUrl` = delivery URL of the stored
  public id), `lib/storage/dev-local.ts` (`/api/dev-upload` + `/api/dev-files`, HMAC-signed, dev only),
  `lib/storage/index.ts` picks the adapter.
- **UI**: `components/admin/*` — section tabs (prototype `.rtabs`), one client list+panel per section
  using `DataTable`/`DetailPanel`/`FilterChips`/`SearchBox` from 001.
- **Customer tabs**: `/portal/sizing`, `/portal/price`, `/portal/terms` read the tables.

## Project Structure

```text
src/lib/db/schema/catalog.ts          src/lib/domain/admin-rules.ts
src/lib/admin/{schemas,queries,log}.ts src/lib/storage/{cloudinary,dev-local,index}.ts
src/app/(staff)/app/administration/{page.tsx,[section]/page.tsx,actions.ts}
src/components/admin/{SectionTabs,UsersAdmin,CustomersAdmin,CategoriesAdmin,FabricsAdmin,
  SizeChartsAdmin,PriceAdmin,TermsAdmin,FileUpload}.tsx
src/app/api/dev-upload/route.ts, src/app/api/dev-files/route.ts
scripts/seed-catalog.ts
tests/unit/{admin-rules,admin-schemas,cloudinary}.test.ts
tests/e2e/{admin-users,admin-catalog}.spec.ts
```

## Complexity Tracking

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| Dev-only local storage adapter | Owner has no Cloudinary keys yet; uploads must be testable | Blocking the feature on keys, or sending files through Vercel (constitution) |
