# Tasks: 018 lock order sizes

- [x] T1 `material-lock.ts` pure `settleMaterial`, `sizesDiff`, `hasGaps` + unit tests (US1, US2)
- [x] T2 `orderFabric` uses `frozenKg` on the order and on redos + test
- [x] T3 Table `order_material` in schema, migration 0110, applied
- [x] T4 `loadOrders` settles and saves, uses locked lines / saved figures; `lockOrder(id)`; `lockAllOrders()`
- [x] T5 Hooks: `completeStage` (printing/transfer/cutting), shortfall `next` from those, made-before order → `lockOrder` after the response
- [x] T6 History kind `sizes_fetched`; action `fetchSizes` (Admin, missing / all) with diff note
- [x] T7 Side panel: "Sizes" line + "Fetch missing sizes" / "Take sizes from the style again"; Consumed not-measured count
- [x] T8 One-time fill script, run once; check totals unchanged (SC-004)
- [x] T9 tsc, lint, unit tests, build

Done 2026-11-28: migration 0110 applied; fill run (30 parts locked, 30 paper, 24 fabric; totals unchanged; second run wrote nothing); 725 unit tests; build OK.
