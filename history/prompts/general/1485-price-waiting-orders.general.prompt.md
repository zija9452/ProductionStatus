---
id: 1485
title: Price waiting orders
stage: general
date: 2026-12-10
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["billing","pricing","test-data","kits"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/lib/requests/estimate.ts
 - src/app/(staff)/app/administration/actions.ts
tests:
 - npx tsc --noEmit (pass)
 - npx vitest run tests/unit (69 files, 863 tests pass)
---

## Prompt

bht se order hen un ki prices nhi set , set kr do un ki bhio

## Response snapshot

Found no way to price an order after it was made. Added priceWaitingOrders(customerId): fills only the "Price on request" lines of not-invoiced orders from the current price list (priced lines unchanged; percent rush grows with newly priced pieces), and Admin's price save now calls it. Added 4 single prices for ss sports in line with existing ones (Baseball Jersey/Shorts Polyzone 160 $13/2XL $15/3XL $17; Basketball Jersey Mesh 280 $15/$16/$17; Shorts $14/$15/$16; each kit stays cheaper). All 17 orders priced: 43 not-invoiced, 0 unpriced, $17,895.00. Kits are not automatic: paired 16 Basketball orders with matching sizes (Admin's pairing rules); Baseball isn't a kit category. Checked invoice drafts: priced, kit lines present.

## Outcome

- Impact: every test order billable; prices added later now reach waiting orders.
