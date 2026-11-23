# Feature Specification: Customer Order Request

**Feature Branch**: `005-order-request`
**Created**: 2026-10-20
**Status**: Draft
**Input**: Customer order wizard — `SESSION_HISTORY_AND_SPEC.md` §4.2, §6.4, §9; prototype `orderWizard`, `ow0–ow3`,
`odValidate`, `submitOrder`, `parseSheet`, `sizeChips`, `sheetTable`; owner decision on sheets (2026-10-20).

## Clarifications

### Session 2026-10-20

- Q: One order sheet for the whole mockup or one per category (spec §11 Q4)? → A: Both must work. Tops (Jersey,
  Hoodie, Tank Top…) can share one sheet and bottoms (Shorts, Trouser…) another, or every category can use the same
  sheet. Each mockup in an order has Sheet 1, Sheet 2…; every category picks which sheet it uses (default Sheet 1).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Customer places a new order from approved mockups (Priority: P1)

Order request tab → "+ New order request". Stepper: 1 Order type · 2 Choose mockups · 3 Fabric & order sheet · 4 Review.
1. Two big cards: **New order** ("Start a fresh order from any mockup you have approved." + count) and **Add-on**
   ("Extra pieces for an order we already delivered. Same design, more players." + count).
2. Gallery cards of the customer's approved mockups (designer images per category, code, title, categories, tag
   "Approved" or "Delivered in OR-…"); multi-select with ✓.
3. Per chosen mockup: fabric per category (admin fabric list), sheets (Sheet 1 by default; "+ Sheet"), each sheet is
   either **Order sheet (names & numbers)** with ⬇ Download template / ⬆ Upload Excel, or **Sizes only** (XS…3XL
   quantities); each category picks its sheet. After upload: big total, size chips (S 2 · M 4), collapsible preview,
   Replace / Remove. Needed by (Optional), Notes (Optional).
4. Review: order type, mockups, per mockup a table Category · Fabric · Sheet · Pieces, size chips, sheet file names,
   lock warning, T&C. Submit → OR-xxxx, locked, with Admin, history "Submitted".

**Acceptance Scenarios**:

1. No mockup chosen → "Select at least one mockup."
2. A category without fabric → "<MR code>: choose a fabric for <category>."
3. A sheet with no pieces → "<MR code>: upload the order sheet" (sheet mode) / "enter at least one size" (sizes only).
4. Upload without a Size column → "No Size column found. Please use the J&S order template."
5. Sizes are normalised (Small → S, Medium → M, Large → L, X-Large → XL, XXL → 2XL…); "07" stays "07".
6. Jersey and Hoodie on Sheet 1 (12 rows) and Shorts on Sheet 2 (10 rows) → Jersey 12, Hoodie 12, Shorts 10.

### User Story 2 - Add-on order (Priority: P2)

Add-on lists only mockups that were part of a dispatched order ("Delivered in OR-…"); with none: "No delivered orders
yet. Add-ons show up after your first order is dispatched." The order is marked Add-on with its parent mockup codes.

### User Story 3 - Customer and Admin see the order (Priority: P1)

The order appears in the customer's Order request and Order status lists and on its page (categories, fabric, sizes,
pieces, sheet names, production timeline). Admin sees it in Inbox and Orders; the panel shows items with fabric and
size columns, total quantity, the order sheets (collapsed preview) and customer notes.

### Edge Cases

- Sheet rows with an empty Size are ignored; `Sr No` / `S.No` columns ignored; header whitespace normalised.
- Bare `Name` means Front Name and bare `Number` means Back Number only when no Front/Back columns exist.
- A file that is not a readable .xlsx/.csv → "Couldn't read this file. Upload the .xlsx order template."
- More than 2,000 rows in one sheet → refused ("An order sheet can have up to 2,000 rows.").
- The draft (choices, fabrics, parsed sheets) survives a refresh on the same device.
- A mockup chosen must still be approved and belong to the customer at submit time (server re-checks).

## Requirements *(mandatory)*

- **FR-001**: Order wizard with the 4 prototype steps, labels, and buttons (Cancel, Back, Continue, Submit order).
- **FR-002**: New order lists every approved mockup of the customer; Add-on only mockups delivered in a dispatched order.
- **FR-003**: Fabric per category from active fabrics; colors are not asked.
- **FR-004**: Per mockup, one or more sheets; each category uses exactly one sheet (default Sheet 1).
- **FR-005**: Order sheets are read in the browser following §6.4 (find Size header row, normalise headers and sizes,
  ignore Sr No, Name/Number rule, every cell kept as text) and the server re-validates the parsed rows.
- **FR-006**: "⬇ Download template" gives `Standard_Order_Template.xlsx`.
- **FR-007**: Submit creates the order (code OR-2001…), kind new/add-on, parent mockup codes, items per category
  (design = its mockup, fabric, sheet, sizes per size), stored sheets with rows, needed-by, notes, terms version,
  history "Submitted"; locked; with Admin.
- **FR-008**: Validation exactly as US1 scenarios 1–4.
- **FR-009**: Customer and Admin views as US3.
- **FR-010**: Approved mockup page "Place order from this mockup" opens the wizard with that mockup chosen.

### Key Entities

- **Order** (request type order): kind, parent mockup codes, needed-by.
- **Order item**: mockup, category, fabric, sheet number, sizes {S:…}.
- **Order sheet**: order, mockup, sheet number, mode (sheet | sizes), file name, headers.
- **Order sheet row**: sheet, row number, values by header (text).

## Success Criteria *(mandatory)*

- **SC-001**: A 2-mockup order with one uploaded sheet is placed in under 4 minutes.
- **SC-002**: Piece counts per category always equal the rows of its sheet (automated tests).
- **SC-003**: Parsing the J&S template gives the same counts as the prototype for the sample sheet.

## Assumptions

- Order codes start at OR-2001.
- Template file is served from the app (same file as `Standard_Order_Template.xlsx`).
- Mockup images shown in step 2 are the approved (sent) designer files.
