# Server actions: Per-article sub-orders with On hold

Every action re-validates with zod on the server. It returns `{ ok: true, data? } | { ok: false, error }`.

## Customer (portal)

### `submitOrderRequest(OrderSubmit)` (changed)

- **Input**: the same as today. Each pick's articles may now include **pending** articles of the customer's article-wise MRs.
- **Does**: makes `OR-n`, then one part `OR-n-k` per article: a request row with its item, sheet and rows, and files for an old design.
  - A part of an approved article (or an old design) gets `at = 'admin'`.
  - A part of a pending article gets `at = 'hold'` and `hold_item_id`.
  - One "Submitted" history row per part. A held part's row goes to "On hold", not to Admin.
- **Returns**: `{ code: "OR-n" }`, the customer's order page.
- **Errors**:
  - "MR-x: an article is no longer offered. Go back and choose again." (the article was removed, or belongs to another customer)
  - add-on with a pending article → "Only delivered articles can be an add-on."
- **Idempotent** on the draft id (`order_group`).

### `orderableMockups()` (query, replaces `approvedMockups` for the wizard)

- Each MR with `articles[]: { itemId, n, label, status: 'approved' | 'pending', image, deliveredIn[] }`.

## Admin / staff

### Existing order moves (`applyOrderAction`, `completeStage`, test print, shortfalls) (guarded)

- On a part with `at = 'hold'`, every move fails with **"This part is on hold until its design is approved."**. The only exception is `cancel` by Admin with a note.

### `cancelHeldPart({ code, note })` (new, Admin)

- Only a part with `at = 'hold'` can be cancelled, and a note is required. The part goes to `at = 'cancelled'`, with a history row "Cancelled by Admin". Siblings are not touched. The customer sees "Cancelled" on that part.

### `dispatchPackedParts({ groupCode, note })` (new, Admin, P2)

- A note is required. Every part of the group with `packed_at` set goes to `done` ("Dispatched · early, by Admin"). The rest keep going.

## Automatic (inside existing transactions)

### `releaseHeld(tx, itemId)`

- Called when an article becomes approved:
  - the customer approves a Rev
  - Admin records an approval
  - Admin accepts "approve Rev x instead"
- Every `hold` part of that article goes to `admin`, with the history row **"Design approved · ready to start"** (Customer → Admin). Admin's bell text: "OR-n-k · design approved, ready to start".

### `completeStage` at Packing (changed, P2)

- If siblings are not all packed: set `packed_at` and stay. The page shows "Packed · waiting for n parts".
- When the last one is packed: all parts go to `done` together.
