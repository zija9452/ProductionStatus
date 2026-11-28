# Feature Specification: Lock order sizes and freeze consumed paper / fabric

**Feature Branch**: `018-lock-order-sizes` (work stays on `main`, as for earlier features)
**Created**: 2026-11-28
**Status**: Draft
**Input**: User description: "Lock order spec sizes and freeze consumed paper/fabric. Today an order item stores only its style name; panel W×H per size are read live from the style (Width & Height tab), and consumed paper/fabric figures are recomputed live on every page load. So editing a style's sizes, the cutting margin, or the formula later changes old orders' estimate and consumed figures. Requirements (owner 2026-11-28): (1) Until an order goes through Printing, its sizes follow the style live (values entered or corrected later apply automatically). When it goes through Printing, the style's panels and W×H per size are copied into the order and locked; later style edits do not affect it. Panels/sizes still empty at lock time show as "not measured" and are filled from the style once entered (fill-only, a locked value never changes). Shortfalls (redo prints/cuts) use the order's locked sizes. (2) Consumed figures are frozen: paper metres per roll width (60", 64" — widths from Administration paper sizes) saved when the order (or a shortfall redo) goes through Printing; fabric kg and the cutting margin used saved when it goes through Transfer/Cutting. A figure frozen while sizes were missing is recomputed once when the gap is filled, otherwise never changes. Estimate (orders not yet through Printing for paper / Transfer for fabric, and waiting shortfalls) stays live. Existing orders already past Printing/Transfer are backfilled once from today's style sizes and today's formula/margin. Paper formula: Σ(W+0.5)(H+0.5) ÷ roll width ÷ 39.37 (no wastage); fabric: Σ(W+margin)(H+margin) in² → m² × GSM ÷ 1000. Printing's own entered "Paper used" is unchanged."

## Background

Fabric and paper use (Admin → Overview) works out paper metres and fabric kg from each order's panel widths and
heights. An order keeps only its style's name, so the sizes are read from the style every time the page opens, and
every figure (Estimate and Consumed) is worked out again from today's sizes, today's formula and the cutting margin
chosen on the viewer's own device. Editing a style for new orders, changing the margin, or changing the formula
therefore changes the figures of orders printed and cut months ago. Owner (2026-11-28): an order's sizes and its used
figures must stay as they were when the work was done.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - An order keeps its sizes once printed (Priority: P1)

Admin changes a style's panel sizes for new orders (e.g. the Small Front from 22" to 21.5" wide). Orders already through
Printing keep the sizes they were printed with; orders not printed yet take the new sizes at once.

**Why this priority**: It is the root of the problem: without it every figure of an old order moves when a style is
edited.

**Independent Test**: Take an order through Printing, edit its style's sizes, open Fabric use: the printed order's
paper and fabric figures are unchanged; an unprinted order of the same style shows the new sizes.

**Acceptance Scenarios**:

1. **Given** an order not through Printing, **When** Admin edits its style's Width & Height, **Then** its estimate uses the new sizes on the next page load.
2. **Given** an order that went through Printing, **When** Admin edits its style's Width & Height, **Then** its paper and fabric figures (Estimate and Consumed) do not change.
3. **Given** an order whose style had a size with no width / height when it went through Printing, **When** Admin later enters that width / height in the style, **Then** the order is unchanged until Admin presses "Fetch missing sizes" on it; then only the empty sizes are filled and its figures include them, while every size already locked keeps its value.
4. **Given** a locked order, **When** a shortfall of it is printed or cut again, **Then** the shortfall's paper and fabric use the order's locked sizes, not the style's current ones.

---

### User Story 2 - Consumed figures stay as they were on the day (Priority: P1)

The Consumed view shows, for each order, the paper estimate on the roll used and the fabric kg exactly as worked out when
the order went through Printing (paper) and Transfer / Cutting (fabric), even if the formula or cutting margin changes
later.

**Why this priority**: Consumed is the record of what was used; a record that changes on its own cannot be trusted or
compared month to month.

**Independent Test**: Take an order through Printing and Transfer, note its Consumed paper estimate and fabric kg, then
change the formula constants (in a test): the order's Consumed figures stay the
same; a new order taken through afterwards gets the new values.

**Acceptance Scenarios**:

1. **Given** an order goes through Printing, **When** it does, **Then** its paper metres for every roll width are saved with it.
2. **Given** an order goes through Transfer (or Cutting, for a line cut straight from fabric), **When** it does, **Then** its fabric kg and the cutting margin used are saved with it.
3. **Given** an order with saved figures, **When** the fixed margin or formula is changed in a later release, **Then** its Consumed fabric kg and margin shown do not change.
4. **Given** a shortfall redo goes through Printing / Transfer, **When** it does, **Then** its own paper metres / fabric kg are saved with it, apart from the order's.
5. **Given** figures saved while some sizes had no width / height, **When** Admin fetches those sizes, **Then** the figures are worked out once more (with the margin saved with them) and saved again; after that they do not change.
6. **Given** Printing's own "Paper used" entries, **When** anything in this feature happens, **Then** they are unchanged and Difference = used − saved estimate.

---

### User Story 3 - Existing orders get their figures once (Priority: P2)

Orders already past Printing / Transfer before this feature get their sizes and figures saved once, from today's style
sizes, today's formula and the standard margin, so the Consumed view is stable from now on.

**Why this priority**: Without it, existing orders would stay live and still move; it is needed once, at release.

**Independent Test**: Run the one-time fill on a copy of the data: every order through Printing has locked sizes and
paper metres; every order through Transfer / Cutting has fabric kg and margin; running it a second time changes nothing.

**Acceptance Scenarios**:

1. **Given** orders through Printing / Transfer with no saved sizes or figures, **When** the one-time fill runs, **Then** each gets them from today's sizes and formula.
2. **Given** the fill has run, **When** it runs again, **Then** nothing changes.
3. **Given** the fill has run, **When** the Consumed view opens, **Then** its totals equal the live figures shown just before the fill (same sizes, same formula, standard margin).

---

### Edge Cases

- **Order with no style found** (old order, style renamed): nothing to lock; it shows "style not in the catalog" as today and is locked if the style is found later, before or after Printing (fill-only).
- **Style deleted after the lock**: the order keeps its locked sizes and figures.
- **Panel added to / removed from a style after the lock**: the order keeps the panels it was locked with; a new panel is not added to it (only empty sizes of its own panels are filled).
- **Order sent back to an earlier stage and printed again**: the first time through Printing / Transfer counts; the lock and the saved figures are not taken again (as "first went through" works today).
- **Roll width added in Administration after an order was printed** (e.g. 58"): the order's saved figures have no 58" value; it shows "–" for that width. Printing's roll, if it is new, is worked out once from the locked sizes when its run is written and saved.
- **Order through Printing with every size empty**: locked with nothing; figures are saved as 0 / not measured and filled once the sizes are entered.
- **Line straight to Cutting** (no Printing): its sizes are locked when it goes through Cutting, and its fabric is saved then.
- **Cancelled / on-hold orders**: as today, not shown; their saved data stays.

## Requirements *(mandatory)*

### Functional Requirements

**Sizes**

- **FR-001**: Until an order goes through Printing for the first time, its panels and widths / heights MUST be read from its style live (today's behaviour).
- **FR-002**: When an order first goes through Printing (or Cutting, for a line not printed), the system MUST copy its style's panels and every size's width / height into the order and use only that copy from then on.
- **FR-003**: A size or panel with no width / height at lock time MUST be shown as "not measured" and MUST NOT be filled by itself (owner 2026-11-28). Admin MAY press "Fetch missing sizes" on that order: only its empty cells are filled from the style; a copied value never changes. Consumed MUST say how many of its orders still have sizes with no width / height.
- **FR-004**: Shortfall redos MUST use their order's copy once it exists.

**Saved figures**

- **FR-005**: When an order or a shortfall redo first goes through Printing, the system MUST save its paper metres for every roll width in Administration's paper sizes, worked out as Σ (W + 0.5) × (H + 0.5) ÷ roll width ÷ 39.37.
- **FR-006**: When an order or a shortfall redo first goes through Transfer (or Cutting, for a line straight to Cutting), the system MUST save its fabric kg and the cutting margin used, worked out as Σ (W + margin W) × (H + margin H) × 0.00064516 × GSM ÷ 1000.
- **FR-007**: The cutting margin MUST be the standard 0.5" × 0.5", fixed in the system and the same for Estimate and Consumed (owner 2026-11-28); it is no longer chosen on the page.
- **FR-008**: The Consumed view MUST show the saved figures (paper estimate on the roll Printing used, fabric kg, the margin saved) and MUST NOT work them out again from current sizes, formula or margin.
- **FR-009**: Figures saved while sizes were missing MUST be worked out again only when Admin fetches the missing sizes (FR-003) or takes all again (FR-013); otherwise they MUST never change.
- **FR-010**: The Estimate view MUST stay live (sizes from the order's copy when it has one, else the style; the fixed margin).
- **FR-011**: Printing's "Paper used" entries MUST be unchanged; Difference = used − saved estimate.

**Existing orders**

- **FR-012**: A one-time fill MUST lock sizes and save figures for every order (and shortfall redo) already through Printing / Transfer / Cutting, from today's style sizes, today's formula and the standard 0.5 × 0.5 margin; running it again MUST change nothing.

**Correcting a mistake**

- **FR-013**: Admin MUST be able to correct one locked order with "Take sizes from the style again" (owner 2026-11-28, option B): after fixing the style, the order's copy is replaced from the style, its saved paper and fabric figures are worked out again, and the order's history records who, when and each changed value (old → new). Only Admin; never automatic; one order at a time.

### Key Entities

- **Order sizes copy**: per order line, the style's panels and each size's width / height in inches, taken at the first Printing (or Cutting); empty cells allowed and filled later.
- **Saved paper figure**: per order (and per shortfall redo), the metres for each roll width, when saved, and whether any size was missing.
- **Saved fabric figure**: per order (and per shortfall redo), the kg, the margin used (width, height), the GSM used, when saved, and whether any size was missing.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: After a style's sizes are edited, 100% of orders through Printing show the same paper and fabric figures as before the edit.
- **SC-002**: After the cutting margin or the formula is changed, 100% of Consumed figures dated before the change stay the same.
- **SC-003**: Consumed shows how many orders have sizes not measured; one click on such an order fetches them from the style.
- **SC-004**: Right after the one-time fill, the Consumed totals for any date range equal the totals shown just before it (0 difference).
- **SC-005**: Fabric use opens no slower than today for the same date range.
- **SC-006**: A locked order with a typo is corrected in under 1 minute (fix the style, one click on the order), with the change visible in its history.

## Assumptions

- "Goes through" means the first stage-completed record for that stage, as Fabric use uses today.
- The standard margin (fill and every save) is 0.5" × 0.5" (today's default on the page); changing it later is a code change and affects only figures saved after it.
- GSM is saved with the fabric figure as the order's GSM at that moment (from its fabric text, as today).
- Roll widths are those in Administration → Printing paper sizes at the moment of saving (today 60" and 64").
- Only Admin sees Fabric use; no new screens for other roles.

## Out of Scope

- Recording the actual fabric weighed / used at Cutting or Transfer (a separate feature).
- Changing the paper or fabric formulas themselves.
- Versioned styles (keeping a history of every style edit).
