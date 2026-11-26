# Data Model: 001 Foundation

Postgres (Neon) via Drizzle. Tables marked **(001)** are created in this feature; the rest are
the agreed target model from `SESSION_HISTORY_AND_SPEC.md` §9, created by later features.

## Enums (001)

- `user_kind`: customer | staff
- `role`: customer | admin | incharge | designer | printing | transfer | cutting | stitching |
  finishing | packing
- `department`: mockup | filing
- `user_status`: active | disabled

## user (001, Better Auth core + additional fields)

| Field | Type | Rules |
|---|---|---|
| id | text PK | Better Auth id |
| name | text | required |
| email | text unique, nullable for staff | customers: required, verified before portal access |
| emailVerified | bool | |
| image | text null | |
| username | text unique (case-insensitive) | staff only, required for staff; 3–32 chars `[a-z0-9._-]` |
| displayUsername | text | as typed |
| kind | user_kind | customer via sign-up; staff only via Admin/seed |
| roles | role[] | exactly 1 role, OR exactly {incharge, designer}; customers = {customer} |
| department | department null | required iff roles ∩ {incharge, designer} ≠ ∅; else null |
| status | user_status | default active |
| mustChangePassword | bool | default false (true for Admin-created/reset staff, used in 002) |
| createdAt / updatedAt | timestamptz | |

Validation (`lib/domain/roles.ts`): `kind=customer ⇔ roles={customer}`; `admin` and production
roles never combine; double role only `{incharge, designer}` with one department.

## session / account / verification / rateLimit (001, Better Auth)

Standard Better Auth tables. `account.providerId` ∈ {credential, google}. Sessions: customers
30 days, staff 30 days (owner 2026-11-26; was 12 hours), set in a session-create hook and renewed daily while used.

## customer (001)

| Field | Type | Rules |
|---|---|---|
| id | uuid PK | |
| userId | text FK → user.id, unique | one customer per user |
| clubName | text | required, 2–120 chars, not unique |
| phone | text | required, E.164 (default +92) |
| folderSlug | text unique | Windows-safe slug of clubName + short id, used by storage paths |
| createdAt / updatedAt | timestamptz | |

Lifecycle: created at email sign-up, or at `/complete-profile` for Google sign-ups. Portal access
requires: user.status=active, (credential → emailVerified), customer row exists.

## Later features (target model, §9)

- 002: `category` (name, isActive, sortOrder, defaultRoute), `fabric`, `size_chart`,
  `content_page` (price list, T&C with version).
- 003–006: `request` (code MR/OR, type, kind, customerId, title, notes, neededBy, at, designerId,
  rev, backs, customerChanges, started, locked, parentCodes, tcVersion, submittedAt), `design`,
  `request_item` (categoryId, nameSnapshot, designKey, fabric, notes, route, sizes jsonb),
  `asset` (requestId, scope, designKey?, itemId?, rev?, **provider**, **key**, name, mime, size),
  `revision`, `order_sheet`, `order_sheet_row`, `history`, `message`.
- 008: `shortfall`, `shortfall_piece`, `shortfall_history`.
- 009: `notification` (userId, requestId, text, readAt, emailedAt).
- 010: `client_op` (client UUID idempotency keys).
