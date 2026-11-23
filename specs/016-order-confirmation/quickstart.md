# Quickstart: check Order confirmation by hand

Needs dev users: Admin, Filing Incharge and Filing Designer (`scripts/seed-dev-users.ts`), plus an order part assigned to the designer whose sheet has at least 3 rows.

1. **Whole**:
   - As the designer, open the part and press ❓ Confirmation → Whole order. Write "Collar navy or black?", add a picture, and send.
   - Check: the "On confirmation" tag, Upload & submit disabled, and a yellow card in the Incharge chat.
   - As the Incharge, press Pass to Admin. As Admin, write the answer "Navy".
   - Check: the green card in the Admin↔Incharge chat, with the confirmation now at the Incharge.
   - As the Incharge, press Pass to designer.
   - Check: the designer sees the green card, the tag is gone, and Upload & submit works.
2. **Pieces**:
   - As the designer, press ❓ Confirmation → Some pieces, tick row 2, and send.
   - Check: entry `<part>-C1` (1 piece) appears, and row 2 shows as held in the preview.
   - Submit the part, then Checker → Incharge → production.
   - Check: Printing sees the part without row 2.
   - As the Incharge, answer. Then, as the designer, Upload & submit the C1 file; as the Incharge, approve.
   - Check: C1 goes to Printing and merges when it meets the part.
3. **Chips**: at each person, check the "On confirmation" chip counts and that All includes them. The customer portal shows nothing.
4. **Refusals**:
   - A second Whole order while one is open.
   - Ticking every row.
   - During a test print.
   - Two tabs pressing on the same confirmation (the second one gets "has moved").
