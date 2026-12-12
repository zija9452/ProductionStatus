# Plan: 020 Sample request

## Decision

A sample is **not a new table**. It reuses the request table, which already carries the mockup and order flows:

- **Request + design**: one `request` row, `type = 'mockup'`, `sample = true`, code **SR-n** (own sequence
  `sample_code_seq`). Its reference pictures are design 1 ("Reference pictures", scope `design`); its text box is
  `notes`. It has no articles until Admin approves it. It starts with Admin (`at = 'admin'`, article-wise).
- **Production**: the sample order makes order parts (`type = 'order'`, `sample = true`), codes **SR-n-k**,
  `group_code = SR-n`, `parent_codes = [SR-n]`, through the existing order flow; test print is never offered.

Why: every list, chat, file, history, notification, shortfall, shipment and invoice path already works on request
rows; a flag keeps the change small and reversible. Lists split on `sample` (Mockups / All Orders `sample = false`,
Samples `sample = true`).

📋 Architectural decision: samples as a flagged request type reusing the mockup and order flows (`/sp.adr sample-as-request-type`).

## Parts

1. **Done 2026-12-12**: column + sequence (migration 0134), SR code and search, Admin **Samples** under All Orders
   with **+ Add Sample** (customer pick → form), customer **Sample request** tab (list, form, detail), Sample tag,
   sidebar badges, notifications open the right list.
2. Admin decision on a sample with no articles: **Approve** (add products: Category → Product → Style from the
   styles on for that customer, optional change note → its articles, then forward to the Mockup Incharge),
   **Ask** (to the customer), **Decline** (reason, closed).
3. Design: existing article-wise mockup flow; Admin approves or sends to the customer; no "Order" for the customer.
4. **Make sample order**: pieces per size + fabric per product → parts SR-n-k through the order flow; no test print
   anywhere for `sample = true`.
5. Billing (price list amount, discount), reports count samples on their own, customer notification wording.

## Checks

`tsc`, `eslint`, unit tests (tests/unit/sample-request.test.ts); browser tests only when the owner asks.
