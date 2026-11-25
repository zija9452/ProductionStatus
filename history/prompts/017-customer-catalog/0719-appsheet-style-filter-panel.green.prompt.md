---
id: 0719
title: AppSheet style filter panel
stage: green
date: 2026-11-24
surface: agent
model: claude-opus-5-5
feature: 017-customer-catalog
branch: main
user: Zija Yaseen
command: none
labels: ["fabric", "overview", "filters", "appsheet"]
links:
  spec: specs/017-customer-catalog/spec.md
  ticket: null
  adr: null
  pr: null
files:
 - src/components/work/FabricUse.tsx (All filters panel: list of filters with ›, each with its own choices, Clear / Done)
tests:
 - vitest 688 passed; tsc, eslint clean; Edge screenshots (filter list; Fabric step with Polyzone chosen)
---

## Prompt

By fabric · click one to see only its orders … , yhi to hota he filter me , aese hi to lgty hen na filter

(then) C:\Users\Administrator\Pictures\Capture.PNG , something like that , nhi ?

## Response snapshot

Removed the By fabric table from the page. Then, following the owner's AppSheet screenshot (Size & Weight: "All filters", orange chips, a right panel listing Measurement ID / GSM / Size / … with ›, Clear / Done), rebuilt the filter panel the same way:
- **"All filters · n"** button.
- **Filters list:** Fabric, Customer, Order #, Order date and Cutting margin, each with what is set shown under it and a ›.
- **Clicking one** opens its own list with "‹ All filters" to go back:
  - Fabric: radio rows "All fabrics", then each fabric with its orders, pcs, not measured and kg on the right.
  - Customer: radio rows with order counts.
  - Order #: "Contains".
  - Order date: From and To.
  - Margin: Width + and Height +.
- **Bottom:** Clear and Done.
- **On the page:** the chips with ✕, and one totals line per fabric.

## Outcome

- ✅ Impact: filter panel like the owner's AppSheet app
- 🧪 Tests: pass; screenshots checked
- 📁 Files: 1
- 🔁 Next prompts: commit/deploy
- 🧠 Reflection: the owner's own reference (their AppSheet) is the spec; ask for or use it early

## Evaluation notes (flywheel)

- Failure modes observed: several rounds before the owner's reference image
- Graders run and results (PASS/FAIL): vitest PASS
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): ask for a reference screenshot on UI requests
