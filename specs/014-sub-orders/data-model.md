# Data model: Per-article sub-orders with On hold

Migration **0047_sub_orders** (additive, no backfill).

## `holder` enum

- Add the value **`hold`**: an order part waiting for its design approval.
- Add the value **`cancelled`**: Admin cancelled a held part with a note. Orders have no cancel today. It is used only for held parts in this feature.

## `request` (only rows with `type = 'order'` use the new columns)

| Column | Type | Meaning |
|---|---|---|
| `order_group` | uuid, null | The customer's order (wizard draft id), shared by all its parts. Null = an order placed before 014. |
| `group_code` | text, null | `OR-n`, shown to the customer, and used for dispatch and invoice. |
| `part_no` | integer, null | k in `OR-n-k` (1-based, order picked). |
| `hold_item_id` | uuid, null, FK `request_item.id` on delete set null | The MR article this part waits for while `at = 'hold'`. |
| `packed_at` | timestamptz, null | Packing finished. The part waits for its siblings to dispatch together. |

Indexes:
- `request_order_group_idx (order_group)` for siblings.
- `request_hold_item_idx (hold_item_id) WHERE at = 'hold'` for release.

## Invariants

- `at = 'hold'` ⇔ `hold_item_id IS NOT NULL` (set together, cleared together).
- `code = group_code || '-' || part_no` for 014 orders.
- Every part has exactly one order item line (one article), with its own `order_sheet` and rows.
- A part is never created `hold` for an old-design line or an add-on.

## State transitions (order part)

```
submit ── approved article ──▶ admin ─▶ (existing order flow) … ─▶ packing ─▶ done
   └──── pending article ───▶ hold ── article approved ──▶ admin
                               └── Admin cancels (note) ──▶ cancelled
packing ── complete, siblings not packed ──▶ packing + packed_at ── last sibling packed ──▶ done (all)
                                              └── Admin "dispatch packed parts now" (note) ──▶ done (packed ones)
```

## Pure domain (lib/domain, unit tested)

- `partCode(groupCode, k)` builds the part code. `splitOrder(picks)` turns the wizard picks into one part per article, numbered, each with its sheet and with `hold: boolean`.
- `allowedOrderActions('hold', role)` allows only `cancel` for Admin.
- `releases(beforeStage, afterStage, approvedRev)` says whether an article change approves it, which releases its held parts.
- `canDispatchGroup(parts)` and `groupStatus(parts)` power the "Waiting for n parts" and "2 in production · 1 waiting for your approval" lines.
