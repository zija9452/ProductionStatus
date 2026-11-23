# Tasks: Per-article sub-orders with On hold

**Input**: Design documents from `/specs/014-sub-orders/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/server-actions.md, quickstart.md
**Tests**: required (Constitution VII). Unit tests for pure domain come before the code. One e2e for the main flow.

## Phase 1: Setup

- [x] T001 Create migration `drizzle/0047_sub_orders.sql`. Run `ALTER TYPE holder ADD VALUE 'hold'` and `ADD VALUE 'cancelled'` as separate statements. Add nullable `request` columns `order_group uuid`, `group_code text`, `part_no integer`, `hold_item_id uuid references request_item(id) on delete set null`, `packed_at timestamptz`. Add indexes `request_order_group_idx (order_group)` and `request_hold_item_idx (hold_item_id) where at = 'hold'`. Add the journal entry in `drizzle/meta/_journal.json`.
- [x] T002 Update `src/lib/db/schema/request.ts`: add `hold`, `cancelled` to `holderEnum` and the five columns with doc comments. Apply with `npm run db:migrate`, after the owner confirms.

## Phase 2: Foundational (blocks all stories)

- [x] T003 [P] Write `tests/unit/sub-orders.test.ts` first (failing):
  - `partCode("OR-1001", 3)` → `"OR-1001-3"`.
  - `splitOrder(picks, statusOf)` → one part per article in picked order, numbered from 1, each with its pick code, item and sheet. `hold: true` only for pending articles of an MR, never for an old design or an add-on.
  - `releases(before, after)` → true only when the stage becomes `approved` with an approved Rev.
  - `canDispatchGroup(parts)` / `groupStatus(parts)` → "2 in production · 1 waiting for your approval", "Waiting for 1 part".
- [x] T004 Implement the pure module `src/lib/domain/sub-orders.ts` (partCode, splitOrder, releases, canDispatchGroup, groupStatus) until T003 passes.
- [x] T005 [P] Extend the Holder union and labels for `hold` and `cancelled` in `src/lib/domain/roles.ts` and `src/lib/domain/request.ts`. Customer status words: "⏳ Waiting for your approval" and "Cancelled". Add tests in `tests/unit/request.test.ts`.
- [x] T006 [P] In `src/lib/domain/order-flow.ts`, `allowedOrderActions` returns only `cancel` (Admin) for `at = 'hold'` and nothing for `cancelled`. Hold message constant: "This part is on hold until its design is approved." Add tests in `tests/unit/order-flow.test.ts`.

## Phase 3: User Story 1 - One order becomes one part per article (P1) 🎯 MVP

**Goal**: a submitted order makes OR-n-1 … OR-n-k, and each part moves on its own.
**Independent test**: order 2 approved articles → Admin's Inbox has OR-n-1 and OR-n-2 → pass only -1 to Filing.

- [x] T007 [US1] Rewrite `submitOrderRequest` in `src/app/(portal)/portal/[tab]/actions.ts`:
  - Use `splitOrder`. Each part is its own `request` row (`code = partCode`, `group_code`, `order_group = draft id`, `part_no`) with its one `request_item`, its `order_sheet` and rows, and old-design files.
  - Each part gets one "Submitted" history row.
  - Idempotent on `order_group`. Return `{ code: group_code }`.
- [x] T008 [US1] In `src/lib/requests/queries.ts`, add `orderGroup(groupCode, customerId?)`, which returns the parts with their stage, article picture and item. Make `getRequest` accept a part code. Customer lookup by `group_code` returns the group.
- [x] T009 [US1] Customer order page `src/app/(portal)/portal/[tab]/[code]/page.tsx` + `src/components/requests/CustomerRequests.tsx`: for a group code, show one order with its parts, each with its picture, article ("from MR-x · Ak") and status. The top bar shows OR-n.
- [x] T010 [P] [US1] Staff: show the part code and "from MR-x · Ak" in `src/components/work/WorkList.tsx` rows and on the order detail in `src/components/requests/OrderDetails.tsx`.
- [x] T011 [US1] Check the code that assumed one order = all articles:
  - `reuseSource` in `src/lib/requests/workflow.ts`: match the add-on reuse per article.
  - The Excel download route: per part.
  - `approvedMockups.deliveredIn` in `queries.ts`: read the parts.
  - Fix each one and note it in the task.
- [x] T012 [US1] Customer order list `src/components/requests/RequestTable.tsx`: one row per group (OR-n) with "3 parts" and the group status, not one row per part.

## Phase 4: User Story 2 - Order an article whose design is pending (P1)

**Goal**: the wizard offers "⏳ Design pending" articles, and their parts are created On hold.
**Independent test**: Jersey approved and Short pending in one MR → order both → -1 with Admin, -2 `hold`.

- [x] T013 [US2] Replace `approvedMockups` with `orderableMockups` in `src/lib/requests/queries.ts`: articles get `status: 'approved' | 'pending'`. Pending = article-wise MR, stage ≠ approved. Picture = the latest sent Rev, else the newest designer picture, else a reference picture. Add-on keeps delivered articles only. Update callers in `src/app/(portal)/portal/[tab]/new/page.tsx` and `actions.ts`.
- [x] T014 [US2] In the server check in `submitOrderRequest`, accept pending articles of the customer's own article-wise MRs. Reject pending articles in add-ons with "Only delivered articles can be an add-on." Pending parts get `at = 'hold'`, `hold_item_id`, and the history row "On hold · waiting for design approval".
- [x] T015 [US2] Wizard `src/components/requests/OrderWizard.tsx`:
  - Pending tiles have a "⏳ Design pending" badge (yellow) where approved tiles have "✓ Approved". Approved tiles come first in each MR.
  - On the sheet step and the Review step, a held part says "⏳ On hold until you approve the design".
  - Review shows one line: "Delivery date counts from the last design approval."

## Phase 5: User Story 3 - Admin sees held parts apart (P1)

**Goal**: held parts are out of the Inbox, grouped and greyed in Orders, have a banner, and cannot be moved.
**Independent test**: Inbox has no OR-n-2. Orders → "⏳ On hold (1)". OR-n-2's page has a banner and disabled buttons. A forced move is refused.

- [x] T016 [US3] Server guard in `src/lib/requests/workflow.ts` (`applyOrderAction`, `completeStage`, test print and shortfall entry points in `src/lib/requests/shortfalls.ts`): refuse any action on `at = 'hold' | 'cancelled'` with the hold message.
- [x] T017 [US3] Orders list `src/components/work/WorkList.tsx` + `src/lib/requests/queries.ts` (`listRequestPage` counts):
  - Group parts under their `group_code` header.
  - Grey `hold` rows with the "⏳ On hold · design not approved" pill.
  - Add the chip "⏳ On hold (n)" (`at: ['hold']`).
  - Check that the Inbox and every count exclude `hold` and `cancelled`.
- [x] T018 [US3] Banner on the staff order page in `src/components/requests/OrderDetails.tsx`: "On hold · the design is not approved yet · MR-x · Ak (Short) · with <holder>", with "Open MR-x →". Use the article's stage via `holderGroups`. The move buttons in `src/components/work/ActionBox.tsx` are disabled with the reason "Design not approved".
- [x] T019 [US3] `cancelHeldPart` (Admin, note required) in `src/app/(staff)/app/work-actions.ts` → `workflow.ts`: `hold` → `cancelled`, with the history row "Cancelled by Admin", visible to the customer. Add a "Cancel this part" button on the banner, with SweetAlert confirm + note.

## Phase 6: User Story 4 - Approval releases the held part (P1)

**Goal**: approving the article moves its held parts to Admin's Inbox with a bell.
**Independent test**: approve A3 → OR-n-2 in the Inbox, the bell rings, and there is no banner.

- [x] T020 [US4] Add `releaseHeld(tx, itemId, actorId)` in `src/lib/requests/workflow.ts`: every `hold` order with this `hold_item_id` goes to `admin`, `hold_item_id` is cleared, and the history row "Design approved · ready to start" is written (Customer → Admin). Signal Admin after the commit.
- [x] T021 [US4] Call `releaseHeld` wherever an article becomes approved: `applyStageDecision` (the `to === "approved"` branch, also covering Admin-recorded approvals), `applyCustomerOnRev` (approve), `decideArticleChange` (`plan.set === "approve"`). Use `releases()` from `sub-orders.ts` to decide.
- [x] T022 [P] [US4] Bell text in `src/lib/domain/notifications.ts`: "Design approved · ready to start" → "OR-n-k · design approved, ready to start". Add a test in `tests/unit/notifications.test.ts`.
- [ ] T023 [US4] e2e `tests/e2e/sub-orders.spec.ts`: an order with an approved and a pending article → the held part is not in the Inbox → the customer approves → the part is in the Inbox. Also test an Admin-recorded approval.

## Phase 7: User Story 5 - Dispatch together (P2)

**Goal**: parts dispatch together by default, and Admin can dispatch packed parts early with a note.
**Independent test**: pack -1 only → "Packed · waiting for 1 part". Admin early dispatch needs a note.

- [x] T024 [US5] `completeStage` at Packing in `src/lib/requests/workflow.ts`: if `canDispatchGroup` is false, set `packed_at` and stay. When the last part is packed, move all parts to `done` in one transaction, each with its "Dispatched" history.
- [x] T025 [US5] `dispatchPackedParts({ groupCode, note })` (Admin) in `src/app/(staff)/app/work-actions.ts`, plus a button on the order group in `src/components/work/WorkList.tsx` / `OrderDetails.tsx`.
- [x] T026 [P] [US5] Show "Packed · waiting for n parts" in the packing queue (`src/components/work/Production.tsx`) and "Waiting for n parts" on the group header.

## Phase 8: Polish

- [x] T027 [P] Flat UI pass on the new pieces (no rounding, no boxes in boxes). Use the short English labels from the spec.
- [ ] T028 Run `npx vitest run`, `npx tsc --noEmit`, `npx eslint`. Run the e2e `sub-orders.spec.ts`, and the existing `order-request.spec.ts` updated for part codes.
- [ ] T029 Update `PROGRESS.md` and the memory note `pending-order-hold-lines`.

## Dependencies

- Phase 1 → Phase 2 → US1 (T007–T012) → US2 (needs part rows) → US3 (needs `hold` parts) → US4 (needs `hold` parts) → US5.
- US3 and US4 can run side by side after US2. Within US4, T022 is [P].

## Parallel examples

- Phase 2: T003, T005 and T006 are separate files and can run together. T004 follows T003.
- US1: T010 runs next to T008/T009.
- US4: T022 runs next to T020/T021.

## Implementation strategy

- **MVP** = Phases 1–3 (US1). Orders split into parts, and nothing is held yet. Ship and check with the owner.
- **Then US2 + US3 + US4** together: the hold is only useful with its release.
- **US5** last (P2).
