# Feature Specification: Production Stages

**Feature Branch**: `007-production-stages` · **Created**: 2026-10-20 · **Status**: Draft
**Input**: `SESSION_HISTORY_AND_SPEC.md` §6.2, §6.3, §8; prototype `pboard`, `earlyBox`, production `actionsFor`, `p_done`;
decisions #15, #21, #22.

## Clarifications
### Session 2026-10-20
- Q: Whole-order send-back in production (§11 Q3)? → A: Not in this feature; shortfalls (feature 008) replace it, as in
  the prototype. Can be added later if the owner asks.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A stage completes its work (Priority: P1)
Each production user (Printing, Transfer, Cutting, Stitching, Finishing, Packing) sees "<Stage> queue" with the orders
at their stage. Arriving at a stage means work started (no Start button). In the panel: optional note and
**Complete · send to <next stage>** (Packing: **Complete · mark dispatched**). The order moves; history "<Stage>
completed"; customer status follows (Printing … Dispatched).

### User Story 2 - Straight to cutting (Priority: P2)
Cutting's queue shows a box "Straight to cutting · N" listing orders still at Printing/Transfer whose plain articles
(route Straight to Cutting) can be cut now: "<code> <customer> · Shorts 30 pcs — Printed articles at Printing".

### User Story 3 - Admin sees production (Priority: P1)
Admin's Production page is a board of the six stages (column header with count, cards with code, customer, pieces);
a card opens the order in that stage's list. Sidebar shows counts for Inbox, Production and each stage; staff
sidebars show counts for their queues.

### User Story 4 - Completed list (Priority: P3)
Each production user has "Completed": orders their stage has completed (newest first).

### Edge Cases
- Only the stage's own users (and nobody else) can complete it; two clicks at once → one move.
- Packing cannot dispatch while the order has open shortfalls (rule ready for feature 008; 0 open shortfalls now).
- In production the panel shows only print files (no mockup / customer design files).

## Requirements
- **FR-001** nextStage: printing → transfer → cutting → stitching → finishing → packing → done (dispatched).
- **FR-002** Complete action allowed only to the active role equal to the order's stage; history row; started stays.
- **FR-003** canDispatch(openShortfalls) = openShortfalls = 0.
- **FR-004** Lists: stage queue (at = stage), Completed (history "<Stage> completed"), Admin stage pages and board.
- **FR-005** Sidebar counts for list pages.
- **FR-006** Production users may open orders in production (read-only except Complete at their stage).

## Success Criteria
- **SC-001** An order goes Printing → Dispatched in 6 clicks; each move visible to the next stage immediately.
- **SC-002** 100% of completes by a wrong stage are refused (unit tests).
