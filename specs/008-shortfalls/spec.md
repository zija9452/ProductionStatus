# Feature Specification: Shortfalls (rework)

**Feature Branch**: `008-shortfalls` · **Created**: 2026-10-20 · **Status**: Draft
**Input**: `SESSION_HISTORY_AND_SPEC.md` §7, §9; prototype `sfForm`, `sfCreate`, `pieceGroups`, `tryMerge`, `sfActions`,
`sfws`, `faultBars`, `orderSFSection`, `p_done`; decisions #16, #23, #24, #25.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - A stage reports a shortfall (Priority: P1)
On an order at their stage, a production user presses **⚠ Report shortfall** and fills 4 steps (each unlocks after
the previous; a finished step shows ✓): 1 **Whose mistake?** department chips (Designing, Printing, Transfer,
Cutting, Stitching, Finishing) then person chips (Optional); 2 **Which piece?** article chips (if more than one),
**Size** chips with counts from the order sheet, **Part** chips Front · Back · Sleeve · Neck; 3 **Select the pieces**
from the sheet for that size and part (Front: Front Name · Number · Logo; Back: Back Name · Number; Sleeve/Neck: the
player's name · number; duplicates once with ×N and a quantity; multi-select; plain pieces → "How many?"); 4 **Send to
redo**: department (Designing + stages up to the current one; default the mistake department when it is at or before
the current stage) and Note (Optional). Red summary e.g. "2 pieces · Jersey M Front · mistake: Printing (Imran) → redo
at Printing"; **Create shortfall** disabled until complete. The shortfall gets SF-001…; both histories record it.

### User Story 2 - Redo moves and merges (Priority: P1)
A shortfall moves stage by stage with **Complete · send to <next>**. Designing: goes to the Filing Incharge, who
assigns a Filing Designer (the order's designer pre-selected); the designer presses **File fixed · send to Incharge**;
the Incharge chooses **✓ Approve · send to Printing** or **↩ Back to Designer**. **Auto-merge**: when a shortfall
reaches the stage where the order is, or the order reaches the stage where the shortfall waits, it merges; both
histories: "Shortfall SF-003 merged · 1 pcs back in the order". The order never waits; Packing cannot dispatch while a
shortfall is open.

### User Story 3 - Where shortfalls show (Priority: P2)
Admin **Shortfalls** page: "Mistakes by department" and "By person" bars (pieces, all time), table with Open / Merged /
All (SF #, Order, Customer, Category, Size, Part, Pieces, Qty, Found at, Mistake by, Now at, Status) and a side panel
with full history. Production roles: **Shortfalls** (open at their stage). Filing Incharge: **Shortfalls** (design
shortfalls). Filing Designer: **Shortfall fixes**. Order detail: "Shortfalls" field (count + departments) and a
shortfalls table; orders list: Shortfalls column.

### Edge Cases
- Only the user of the order's current stage can report; quantities can't exceed the pieces in the sheet.
- Orders with sizes only (no names) → plain pieces with "How many?".
- Two people acting on one shortfall at once → one move.

### Clarifications (2026-10-20)
- **Cancel**: Admin can cancel an open shortfall; a note is required; both histories record it.
- **Re-report**: other articles, other parts and the rest of a quantity can always be reported. Only the quantity of the
  same piece (article · size · part · label) already in an open shortfall is blocked, so the form shows the remainder.
- **No Back inside a shortfall**: a shortfall only moves forward. A new mistake on a shortfall is reported as a new
  shortfall of that shortfall (child, parent = SF-001) by the user of the stage where it is. Its pieces leave the
  parent (SF-001 5 pcs → 2 to SF-002, 3 move on); a parent left with 0 pieces closes as "moved to SF-002". The
  Filing Incharge "↩ Back to Designer" review step stays.
- **Child merge**: a child merges with whichever it meets first at the same production stage: its open parent, else
  the order.
- **Mistake person** chips: real active staff users of that department; Designing → Filing Designers.

## Requirements
- FR-001 Pure rules: piece groups, redo options and default, validation, summary, next holder, merge check.
- FR-002 Report creates shortfall + pieces + histories (order and shortfall) in one transaction.
- FR-003 Shortfall moves: next (stage user), assign / approve / back (Filing Incharge), fix (assigned Filing Designer).
- FR-004 Merge on shortfall move and on order Complete; dispatch blocked while open.
- FR-006 Admin cancel with a required note; child shortfalls (report on a shortfall) as in Clarifications.
- FR-005 Lists, panel, stats as US3.

## Success Criteria
- SC-001 Every piece count and merge case covered by unit tests; report → merge works end to end.
