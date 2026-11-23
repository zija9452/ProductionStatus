# Implementation Plan: Per-article sub-orders with On hold

**Branch**: `014-sub-orders` | **Date**: 2026-11-06 | **Spec**: [spec.md](./spec.md)
**Input**: Feature specification from `/specs/014-sub-orders/spec.md`

## Summary

On submit, one customer order (OR-n) becomes **one request row per article** (OR-n-1, OR-n-2 …). The rows are tied by `order_group` and `group_code`. Because every production feature already works per request row, each part moves on its own with no changes to stages, shortfalls, test prints, the board or the lists.

Articles whose design is not approved can now be ordered. Their part is created with the new holder **`hold`**, which keeps it out of every work list and count by construction. When the article is approved, a release step in the same transaction moves it to Admin's Inbox with a bell. P2 adds dispatching all parts together (a part waits at Packing until its siblings are packed, and Admin can override with a note).

## Technical Context

**Language/Version**: TypeScript 5 strict, Node 24
**Primary Dependencies**: Next.js 16 (App Router, Server Actions), React 19, Tailwind v4, Drizzle 0.45, zod 4, Better Auth. No new packages.
**Storage**: Neon Postgres. Migration 0047 is additive: two enum values and five nullable columns on `request`, plus two indexes. No backfill.
**Testing**: Vitest (pure domain: splitting, the hold guard, release rule, dispatch group), Playwright `sub-orders.spec.ts` (order with a pending article → held → approve → released).
**Target Platform**: web (staff app + customer portal)
**Project Type**: single Next.js project
**Performance Goals**: submit with up to 50 parts in one transaction stays under ~3 s. Release is immediate (same transaction as the approval).
**Constraints**: old orders (`order_group IS NULL`) unchanged. Flat UI: no rounding, no boxes in boxes. Few customer choices.
**Scale/Scope**: up to 50 parts per order, tens of orders a day.

## Constitution Check

| Principle | Status |
|---|---|
| I Prototype fidelity | ⚠ New UI (part grouping, On hold chip/banner) is not in the prototype. The owner asked for it on 2026-11-06, the same as 013. |
| III Data isolation | ✅ Parts carry `customer_id`. Pending articles are offered only from the customer's own MRs (checked on the server). |
| IV Workflow integrity | ✅ Hold/release/cancel are pure rules in `lib/domain` (`order-flow.ts`, new `sub-orders.ts`). Every change writes history in the same transaction. |
| V Send-back rule | ✅ Cancel and early dispatch need a note. |
| VI Locked submissions | ✅ Parts are locked like orders. |
| VII Test-first | ✅ Unit tests for `splitOrder`, `allowedOrderActions('hold')`, `releases`, `canDispatchGroup` come before the code. |
| VIII Type safety | ✅ zod at actions. Holder union is extended. |
| IX Simplicity | ✅ Reuse of request rows (see Complexity Tracking). No new tables. |
| X Customer notifications | ✅ Release and cancel write customer-visible history, so the bell works. Email follows the existing 009 path. |

Gate: **PASS**. Post-design re-check: PASS. The design only adds states and columns. Existing flows are untouched.

## Project Structure

### Documentation (this feature)

```text
specs/014-sub-orders/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/server-actions.md
└── tasks.md            # /sp.tasks
```

### Source Code (touched)

```text
drizzle/0047_sub_orders.sql                 # enum values hold/cancelled, request columns, indexes
src/lib/db/schema/request.ts                # holderEnum + order_group, group_code, part_no, hold_item_id, packed_at
src/lib/domain/sub-orders.ts                # NEW pure: partCode, splitOrder, releases, canDispatchGroup, groupStatus
src/lib/domain/order-flow.ts                # allowedOrderActions: 'hold' → cancel only; labels for hold/cancelled
src/lib/domain/roles.ts / request.ts        # Holder union + customer status words for hold/cancelled
src/app/(portal)/portal/[tab]/actions.ts    # submitOrderRequest: one row per part, hold for pending
src/lib/requests/queries.ts                 # orderableMockups (approved + pending), group siblings for pages
src/lib/requests/workflow.ts                # releaseHeld() in every approval path; guard; cancelHeldPart; packing group (P2)
src/app/(staff)/app/work-actions.ts         # cancelHeldPart, dispatchPackedParts actions
src/components/requests/OrderWizard.tsx     # "⏳ Design pending" tiles, review note
src/components/work/WorkList.tsx            # Orders: group by group_code, grey hold rows, "⏳ On hold (n)" chip
src/components/requests/OrderDetails.tsx    # hold banner (staff), parts list (customer)
src/lib/domain/notifications.ts             # "Design approved · ready to start" bell text
tests/unit/sub-orders.test.ts, tests/e2e/sub-orders.spec.ts
```

**Structure Decision**: the existing single project. The new pure rules go in `src/lib/domain/sub-orders.ts`.

## Phases (maps to user stories)

1. **Foundation**: migration 0047, schema, Holder union, pure `sub-orders.ts` with tests.
2. **US1 Split**: submit makes parts. Staff lists and the order page show `OR-n-k` and "from MR-x · Ak". The customer page groups parts.
3. **US2 + US3 Hold**: the wizard offers pending articles. A pending part is created `hold`. The server guard refuses moves. Orders list grouping, grey rows and the On hold chip. Staff banner. Admin cancel.
4. **US4 Release**: `releaseHeld` in every approval path, bell text, unit tests and e2e.
5. **US5 Dispatch together (P2)**: `packed_at`, "Packed · waiting for n parts", Admin early dispatch.

## Risks

1. **An approval path that misses `releaseHeld`**: the part stays held forever. Mitigation: one helper `setApproved()` used by every path, a unit test on `releases`, an e2e for both the customer path and the Admin-recorded path, and the Admin banner names the article, so a stuck part is visible.
2. **Code that assumes one order = all articles** (Excel download, reuse of print files for add-ons, `parentCodes`): parts keep `parentCodes`. Add-on reuse matches per article, checked in US1.
3. **Enum change on Neon**: `ALTER TYPE … ADD VALUE` can't run inside a transaction with its use. The migration adds the values in their own statements first.

## Complexity Tracking

| Choice | Why needed | Simpler alternative rejected because |
|---|---|---|
| Two new holder values | Keep held parts out of every list without touching each query, and let Admin cancel. | A boolean flag needs every list and count query changed, and one miss leaks held work into a queue. |
