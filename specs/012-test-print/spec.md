# Feature 012: Test print approval + order pictures stay in the office

Owner, 2026-10-26: "order dia, admin pas gya, admin ne filing incharge ko sent kia, incharge ne designer ko… test print
niklta he us ki pics hm customer sent krte hen, wo approval deta he, then order pr working shuru hoti he"; "designing ki
files heavy hoti hen, wo internet pr na jayen"; "local server pr rhen sb images order ki, koi bhi cloud pr na ajye"
(only what Admin sends to the customer goes to the cloud).

## Flow (orders)
1. Customer places the order → Admin → Filing Incharge → Filing Designer (as today).
2. Designer makes the print file for **one size** and submits it (file on the office share) → Incharge checks it.
3. Incharge presses **Send test print** → the order goes to **Printing → Transfer**, labelled **TEST PRINT** on their screens.
4. Transfer completes → the order returns to the **Filing Incharge Inbox**: "Test print ready, send photos" (it does not
   go on to Cutting).
5. Incharge sends photos of the physical test print in the chat with Admin (pictures stored on the office share).
6. Admin forwards them to the customer: only now are those pictures copied to the cloud.
7. Customer chat shows two buttons: **✓ Approve test print** / **Request changes**.
   - Request changes → back to Admin (chat opens for details) → Incharge → Designer → step 2 again.
8. Approved → Filing Incharge Inbox: "Test print approved, make all sizes" → Designer makes **all sizes** → Incharge →
   production (Printing → … → Dispatch) as today.
9. Admin can record an approval the customer gave by phone (**✓ Customer approved**), as for mockups.

Customer steps: Received → Test print → Your approval → In production → Dispatched.

## Which orders
- Admin chooses per order when forwarding to the Filing Incharge: **Test print needed** (default on).
- Add-ons that reuse earlier print files skip the test print.

## Pictures and files of orders stay in the office
- Print files, designer files and every picture or file in order **staff chats** are written to the office share
  (`\\srv-1\F\JNS Portal`) by the staff browser; the cloud stores only name, size and path. Staff see them by reading
  the share (office network / folder access in the browser).
- When **Admin forwards** order pictures to the customer, the browser copies just those files to cloud storage and the
  customer message points to the copies. Nothing else of an order reaches the cloud.
- Mockup requests are unchanged (their pictures are for the customer anyway).

## Rules
- Workflow moves are checked on the server (as for mockups): only the Incharge sends a test print, only while the
  designer's test-print file is pending; Transfer completing a test print returns to the Incharge.
- The customer approves only while the test print waits for them.
- Production stages stay hidden from the customer.

## Acceptance
- [ ] New order with test print: Admin → Incharge → Designer (1 size) → Incharge → Printing → Transfer → Incharge Inbox.
- [ ] Printing / Transfer show "TEST PRINT".
- [ ] Incharge photos are stored on the office share (no cloud upload); Admin sees them in the chat.
- [ ] Admin forwards to the customer: those pictures are copied to the cloud; the customer sees them with Approve / Request changes.
- [ ] Approve → Incharge Inbox "make all sizes" → designer → Incharge → full production; customer sees "In production".
- [ ] Request changes → back through Admin → Incharge → Designer.
- [ ] Order without test print, and add-on reuse, behave as today.
