# Quickstart: try sub-orders and On hold

1. Apply the migration: `npm run db:migrate` (0047_sub_orders).
2. Customer: open MR-1001. A1 and A2 are approved. Use "+ Add article" to add a Short (A4), which stays with Admin and is not approved.
3. Customer: Orders → New order → Choose mockups. A1 and A2 show "✓ Approved" and A4 shows "⏳ Design pending". Tick all three and give each its sheet. Review says A4 is on hold. Submit.
4. Admin: the Inbox lists OR-n-1 and OR-n-2, but not OR-n-3. Orders lists OR-n with 3 parts. OR-n-3 is grey with "⏳ On hold · design not approved", and the "⏳ On hold (1)" chip shows it.
5. Admin: open OR-n-3. A yellow banner names MR-1001 · A4 and who has its design. "Pass to Filing" is disabled.
6. Take A4 through design → customer approves → OR-n-3 enters Admin's Inbox, and the bell says "OR-n-3 · design approved, ready to start".
7. Move OR-n-1 to Filing while OR-n-2 stays with Admin, to check that each part moves alone.
8. (P2) Pack OR-n-1 only. It shows "Packed · waiting for 2 parts". Admin → "Dispatch packed parts now" asks for a note.

Tests: `npx vitest run tests/unit/sub-orders.test.ts`. e2e: `tests/e2e/sub-orders.spec.ts`.
