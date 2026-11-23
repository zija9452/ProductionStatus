# Research: Per-article sub-orders with On hold

## R1. How to store a sub-order

- **Decision**: Every sub-order is its own `request` row (`type = 'order'`, code `OR-n-k`). A shared `order_group` (the draft id) and `group_code` (`OR-n`) tie the parts of one order together.
- **Rationale**: everything in production already works per `request`:
  - the stage (`at`), history, test print, shortfalls (`shortfall.request_id`), order sheets and order files
  - lists, sidebar counts, the production board, Excel download, notifications and the customer page
  A row per part reuses all of it unchanged, so "each part moves on its own" (FR-003) comes for free. Factory labels say one article (SC-005).
- **Alternatives considered**:
  - **Per-item stages inside one order** (like article-wise mockups): every production action, shortfall, test print, board and list would need rewriting to work per item. This is far larger and riskier.
  - **A separate `order_part` table** next to `request`: it duplicates stage, history and files. Rejected for the same reason.

## R2. How to keep a held part out of every list

- **Decision**: add holder value **`hold`** to the `holder` enum. A held part is created with `at = 'hold'` and `hold_item_id` = the MR article it waits for.
- **Rationale**: every work list, Inbox and count filters on `at` (or `stages`). None of them include `hold`, so a held part is out of all of them with no extra filters (FR-007). The Orders list (`type = 'order'` with no `at` filter) still shows it, and gets an "On hold" chip (`at = ['hold']`).
- **Server guard (FR-008)**: every order move goes through `allowedOrderActions(at, …)`. With `at = 'hold'` it returns only `cancel` (Admin, with a note), so stale tabs are refused. Orders have no cancel today, so the enum also gets **`cancelled`**, which is used only for held parts.
- **Alternatives considered**: a boolean `on_hold` flag. Every list and count query would need `and not on_hold`, and a missed one would leak a held part into a queue.

## R3. Release on approval

- **Decision**: wherever an article becomes approved (`approvedRev` set and stage `approved`), call `releaseHeld(tx, itemId)` in the same transaction. It moves every `at = 'hold'` order whose `hold_item_id = itemId` to `at = 'admin'`, writes the history row "Design approved · ready to start" (to Admin), clears `hold_item_id`, and rings Admin's signal.
- **Where articles get approved**: the customer approves (`decideArticle` / `applyCustomerOnRev` / `applyStageDecision` "ok"), Admin records a phone approval (CustomerApprovals), and Admin accepts "approve another Rev" (`decideArticleChange` approve). All of these go through `workflow.ts`. A pure helper `approvesArticle(before, after)` decides when to release, and it gets unit tests.
- **Picture**: order lines already read the source article's live `approvedRev`, so the part shows the newly approved Rev with no snapshot needed.

## R4. Choosing pending articles in the wizard

- **Decision**: `approvedMockups()` becomes `orderableMockups()`. It returns each MR's articles with `status: 'approved' | 'pending'`. Pending = article-wise MR, stage not approved (including articles just added with "+ Add article").
- **Picture of a pending article**: its latest sent Rev, else its newest designer picture, else the customer's reference picture.
- Add-on orders still list delivered (approved) articles only.

## R5. Numbering

- **Decision**: `OR-n` comes from `order_code_seq` as today. Parts are `OR-n-1 … OR-n-k` in the order picked, including one-article orders. A new `part_no` integer is kept for sorting. `request.code` stays unique.
- **Idempotency**: the wizard's draft id becomes `order_group`. Submit returns `group_code` if a part with that `order_group` exists.

## R6. Dispatch together (US5, P2)

- **Decision**: Packing's "Complete" on a part whose siblings are not all packed sets `packed_at` and keeps it at `packing`, shown as "Packed · waiting for n parts". When the last sibling is packed, every part goes to `done` in one transaction. Admin's "Dispatch packed parts now" (note required) moves the packed parts to `done`.
- **Rule**: a pure `canDispatchGroup(parts)` gets unit tests.

## R7. Old orders

- **Decision**: rows with `order_group IS NULL` are pre-feature orders. They show and move exactly as today (FR-016). No data migration.
