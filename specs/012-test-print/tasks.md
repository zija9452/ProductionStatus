# Tasks: Test print approval (012)

- [x] T001 Order flow rules + tests: test-print phase (needed / printing / with customer / approved), Incharge "Send test print", Transfer completing a test print returns to the Incharge, customer approve / changes, Admin "Customer approved"; "make all sizes" after approval
- [x] T002 Database: request.test_print (+ needed flag); migration
- [x] T003 Server: moves wired in applyOrderAction / completeStage; notifications + signals
- [x] T004 Admin chooses "Test print needed" when forwarding an order (default on; add-on reuse skips)
- [x] T005 Printing / Transfer: TEST PRINT label; Incharge Inbox reasons ("Test print ready", "Approved, make all sizes")
- [ ] T006 Order chat files on the office share: upload to share, show from share, forward to customer copies to cloud
- [x] T007 Customer: order steps (Received → Test print → Your approval → In production → Dispatched), two buttons in the chat
- [ ] T008 tsc, lint, unit; e2e for the order test-print path; commit
