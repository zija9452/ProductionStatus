# Plan: Lock order sizes and freeze consumed paper / fabric (018)

**Spec**: [spec.md](./spec.md) · **Date**: 2026-11-28 · Work on `main`.

## Approach

One read/settle path, so every way in (stage completion, page load, the one-time fill, "take again") behaves the same.

1. **Pure domain** `src/lib/domain/material-lock.ts`
   - `settleMaterial(prev, ctx)`: given the saved row (or none), the order's live lines (from the style), whether it
     went through Printing / Transfer-Cutting, its shortfall redos (printed again / done), the roll widths and GSM,
     returns the lines to use, the row to save and whether it changed.
     - Not through Printing nor Transfer / Cutting → live lines, nothing saved (FR-001).
     - First time through → copy the live lines (FR-002).
     - Already locked → kept as it is. Only Admin's "Fetch missing sizes" fills the empty cells of its own panels from
       the style (FR-003, owner 2026-11-28: never by itself); "Take sizes from the style again" copies all again.
     - Paper saved once it is printed; fabric once through Transfer / Cutting; each redo the same (FR-005/006).
     - A figure saved with gaps (or no GSM) is worked out again only when Admin fetched a gap (FR-009). A roll width
       missing from a saved paper figure (e.g. Printing's new roll) is added, the others kept.
   - `sizesDiff(old, new)`: the history note for "take again" (FR-013).
2. **Data**: table `order_material` (one row per order part): `lines` (jsonb, locked panels and W × H per size),
   `paper`, `fabric` (jsonb, saved figures with `missing`, margin, GSM), `redo` (jsonb, per shortfall code),
   `locked_at`, `updated_at`. Migration 0110. Additive; delete cascades with the order.
3. **Server** `src/lib/requests/fabric-use.ts` `loadOrders`: after reading live lines, runs `settleMaterial` per order
   with its saved row, writes the changed rows in one upsert, and uses the locked lines and saved figures for Estimate
   and Consumed (FR-008/010). `lockOrder(id)` = the same for one order.
4. **When**: `lockOrder` runs after the response (`after`) when an order completes Printing / Transfer / Cutting
   (`completeStage`), when a shortfall completes them, and when a made-before order is created at Shipment. Page loads
   settle anything missed (safety net). A failure there never blocks the stage move (logged).
5. **One-time fill** (FR-012): `scripts/lock-order-material.mts` settles every order through Printing / Transfer /
   Cutting; idempotent (a second run changes nothing).
6. **Fetch / take again** (FR-003, FR-013): Admin action `fetchSizes({ id, mode: "missing" | "all" })` settles the
   order with that mode; history kind `sizes_fetched` ("Missing sizes fetched from the style" / "Sizes taken from the
   style again", note = old → new per changed cell). Buttons in the Fabric use side panel when the order is locked;
   Consumed shows how many orders have sizes not measured.
7. **Fixed margin** (FR-007): `FABRIC_MARGIN` 0.5 × 0.5 in `lib/domain/fabric-use.ts` (done).

## Decisions

- Saved figures in jsonb (not columns): they are read only with their order and their shape is per roll width / per
  shortfall; no query filters on them.
- Lock in the read path as well as at the stage: no stage writer can be missed, and the fill is the same code.
- `orderFabric` takes saved kg (`frozenKg`) when present; bySize is still shown from the locked sizes.

## Risks

- First Consumed load after release writes many rows → the one-time fill is run at release.
- A wrong value locked → "Take sizes from the style again" (Admin, logged).

📋 ADR candidate: order material snapshot (lock at first stage, read-path settle).
