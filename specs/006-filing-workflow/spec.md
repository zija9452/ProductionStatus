# Feature Specification: Order Filing Workflow

**Feature Branch**: `006-filing-workflow` · **Created**: 2026-10-20 · **Status**: Draft
**Input**: `SESSION_HISTORY_AND_SPEC.md` §6.1, §6.2, §6.4 (staff download), §9; prototype `actionsFor` (orders),
`routeBox`, `reuseBox`, `prevFiles`, `sendToProd`, `xlsx` export; decisions #19, #20, #21.

## Clarifications

### Session 2026-10-20
- Q: Admin "Release to production" path (§11 Q2)? → A: Kept as an optional path (Filing Incharge "Send to Admin" →
  Admin "Release to production" with the same route box), as in the prototype; the main path is Incharge → production.
- Q: Default routes? → A: From each category's default route (owner: all Printing for now; Admin can change).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - New order through filing to production (Priority: P1)
Admin opens a new order → **Send to Filing Incharge**. The Filing Incharge (first visit of a new order: **no
production button**) assigns a Filing Designer. The designer uploads print files (images/zip/pdf/ai) and **Submit Rev
N to Incharge**. The Incharge sees "Where does each article go?" with one line per article
**[Printing] [Straight to Cutting]** pre-filled from the category default, and presses **✓ Approve · send to
production** → order goes to Printing (or straight to Cutting when every article is plain); history notes e.g.
"Shorts straight to Cutting". Customer status: Received → Filing → Printing/Cutting.

### User Story 2 - Add-on reuses print files (Priority: P1)
An add-on's first visit at the Incharge shows a green box "Add-on · print files already made" with the previous
dispatched order's print files, the routes, and **✓ Reuse files · send to production**; below "or make new files"
the Incharge can still assign a designer.

### User Story 3 - Queries and send-backs (Priority: P2)
Same rules as mockups: every send-back needs a note, counts, red history row (Incharge → Admin, Designer → Incharge,
Incharge → Designer, Admin → Incharge). Incharge may **Send to Admin** with a pending print file; Admin then
**Release to production** (route box) or sends back. Admin can **Ask customer** on a new order.

### User Story 4 - Excel download (Priority: P2)
Admin, Filing Incharge and the order's Filing Designer get **⬇ Download Excel** on an order: "Orders" sheet(s) (title
row + the 18 template columns + extra customer columns, all text), "Order info" (order, customer, type, parent mockup,
needed-by, category/fabric/qty), "Colors".

### Edge Cases
- Filing staff never see mockups; Mockup staff never see orders.
- Production arrival means started (no Start button); the order shows only print files from then on.
- Two people acting at once → only the first succeeds.
- Routes must cover every article; unknown items refused.

## Requirements *(mandatory)*
- **FR-001** Order state machine per §9 (orders) with actions forward, ask, assign, submit, approve (to Admin), back,
  produce (Incharge → production), reuse (add-on, first visit), release (Admin → production).
- **FR-002** First visit of a new order at the Incharge: assign / back only.
- **FR-003** Routes per article stored on the item; production target = Printing if any article is printed, else Cutting.
- **FR-004** Print files are revisions (scope print_rev); the revision sent to production is recorded.
- **FR-005** Reuse copies the previous dispatched order's production print files (same stored files) as Rev 1.
- **FR-006** Excel download as US4, role-checked on the server.
- **FR-007** History row every move; customer stage follows the holder.

## Success Criteria
- **SC-001** 100% of disallowed order moves refused (unit tests on the machine).
- **SC-002** Excel download keeps "07" as text and includes all 18 template headers (automated test).
