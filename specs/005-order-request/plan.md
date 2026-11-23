# Implementation Plan: Customer Order Request

Pure rules in `lib/domain/sheet.ts` (template parsing, sizes) and `lib/domain/order.ts` (wizard validation, sheets per
category) with tests; browser Excel reading with `exceljs` (lazy-loaded) and a small CSV reader; tables `order_sheet`,
`order_sheet_row`, `request_item.mockup_code/sheet_no`; `submitOrderRequest` re-checks approved mockups, fabrics and
categories and writes everything in one transaction; wizard `OrderWizard.tsx` (4 prototype steps, device draft);
order items/sheets on the customer page and the Admin panel. Constitution: I, III, IV, VI, VII, VIII PASS.
