---
id: 1429
title: Order estimate at order time
stage: green
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["estimate", "invoice", "pricing", "order-wizard", "portal"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - drizzle/0122_order_estimate.sql
 - src/lib/db/schema/billing.ts
 - src/lib/db/schema/index.ts
 - src/lib/domain/estimate.ts
 - src/lib/requests/estimate.ts
 - src/lib/requests/create-order.ts
 - src/app/estimate-actions.ts
 - src/components/ui/EstimateTable.tsx
 - src/components/requests/OrderWizard.tsx
 - src/lib/admin/queries.ts
 - src/app/(portal)/portal/[tab]/page.tsx
 - tests/unit/estimate.test.ts
tests:
 - npx vitest run tests/unit (estimate tests added)
 - browser test NOT run (user: no e2e until asked)
---

## Prompt

ok , i have added prices n prce section , so you have to connected in order creation time , when customer create order of these product , so ek pending no billed invoice create krni he without inv nmb , ye ek estimated invoice hogi , jo k customer ki create ho jaye ? or show krwani hen review me pricing ? just ye keh kr estimated hen system kii trf se inv issue ki jayen gi review kr k , coz hota ye he k customer k bulk orders aty hen or meri company muliple order ki ek sath invoice bna leti he , or wo hi hm custmer ko bhejty hen to customer ko inv tab me do sectrion show hon ge ek inv ek billing/estimated jo bhi dekh lena , thk he ? jb us ki invoice create kr len ge hm to inv me show hon gi or pendin/estimate se remove ho jaye gi , dono ak balance alg alg chle ga , make sense ?? or per piece k price lgen ge hamesha jb customer order de ga to or estimated me hamesha per piece k ayen ge , hm bd me inv me kit price dal den ge ,

(answers: no price → "Price on request"; Oversize price per size; add rush charge on Rush orders; estimates now, invoices next)

Later: "ab jb tk e2e test nhi chlana jb tk me na kahun , abhi or changes krwani thi."

## Response

Estimate saved with every order (order_estimate table, no number, snapshot): per-piece single prices matched by product + style + fabric, Oversize per size (XXL = 2XL), "Price on request" when missing, rush charge (flat × pieces or % of priced amount) on Rush orders, totals per currency. Review step shows "Estimated pricing" with the note that the invoice is issued after review. Portal Invoices tab: "Invoices" (empty, next step) and "Estimates · not billed yet" with its own balance. Staff invoice maker (several orders → one invoice, removes estimates from the list) is the next step. Browser test stopped at the user's request; saved as a memory.

## Outcome

- ✅ Impact: customers see estimated prices at order time and in Invoices
- 🧪 Tests: tsc, eslint, unit tests; browser test pending (user's call)
- 📁 Files: listed above; not committed
- 🔁 Next prompts: user's further changes; later staff invoices
- 🧠 Reflection: ask before long browser tests

why prices not showing (pasted Review) / article me category to a hi nhi rhi he / wizard to jadugar ko kehty hen , and why you used ?

Response: prices did not match (Baseball Jersey priced only in Polyzone; Fleece 200 price is the Basketball Jersey; Shorts priced in Fleece, ordered Mesh 280, Mesh only in a kit). Category now shown first ("Baseball · Jersey · Round Neck") on the order sheet step, Review table and estimate (approvedMockups returns group). Explained "wizard" = step-by-step form.

estimated wording would make the customer panic; prices may change with shipping/discount — best practice? / ok apply the best one

Response: customer never sees "estimated": Review shows "Price summary" with "Subtotal"; Invoices tab "Orders not invoiced yet" with "Subtotal"; the yellow warning box replaced by one grey line "Shipping and any discounts are added on your invoice." Estimate still saved per order.

C:\Users\Administrator\Pictures\Capture.PNG the ui seems no attractie

Response: price summary redesigned like a checkout: per article a block (name + amount right, fabric · pieces muted, sizes grouped by price "S, M, L, XL · 16 × $13.00 … $208.00"), rush lines, big Subtotal; card max 640px aligned right on Review; Invoices cards max 720px with order code header. Not browser-checked (user: no e2e until asked).

C:\Users\Administrator\Pictures\Capture.PNG the ui seems no attractie

Response: price summary redesigned like a checkout: per article a block (name + amount right, fabric · pieces muted, sizes grouped by price "S, M, L, XL · 16 × $13.00 … $208.00"), rush lines, big Subtotal; card max 640px aligned right on Review; Invoices cards max 720px with order code header. Not browser-checked (user: no e2e until asked).

C:\Users\Administrator\Pictures\Capture.PNG 67% pr he page to width issue nhi , but ui achi nhi lg rhi he , amke it eye catching advance level , ui ux friendly , jis trha real world me hoti h

Response: Review step as a real checkout: two columns from 1100px (order details left; "Price summary" card right, sticky while scrolling, brand gradient top strip, soft shadow); one column on tablet/phone. Summary: per article name + fabric · pieces, amount right; sizes as chips grouped by price with qty × price and line amount; rush line with ⚡; Subtotal panel (soft gold) with article/piece count and big amount; ⓘ note. Same card in the Invoices tab. Not browser-checked (user's rule).

Shipping and any discounts are added on your invoice. sounds like it will must be added .

Response: note reworded to "Shipping costs or discounts, if any, will be shown on your invoice."

font dec

Response: the "if any" note font 12.5px -> 11.5px.

Mockups 1 kia mtlb is me ?

Response: explained (number of mockups in the order); Review now shows "Mockup: MR-00001 · 2 articles".

After you submit... should i remove this line ? / ok

Response: lock box removed; one small grey line "Once submitted, the order can't be edited." under the Terms checkbox.

terms and condition look too weird , like is not that part of this

Response: terms now one plain sentence with an underlined link (no bold/orange), checkbox aligned, inside the Price summary card at its end, lock note under it.

no , locatiob abck to its stage

Response: terms block moved back under the order (left column, its old place), keeping the one-sentence style.

and in responsive sb se last me ho ye line ,s umamry se pehle nhi

Response: terms block is its own grid item: last on tablets/phones (after the summary); on computers in the left column under the order (summary spans both rows on the right; rows auto/1fr so no gap).

(pasted Review details) make one box , details on top with bottom border

Response: details and every mockup table now in one box (divide-y: line under the details, between mockups); On hold note moved above the box.

why they are showing double ? mockup name and team name ?details uper jayen gi na

Response: details row now "MR-00001 · 43RFREF · 2 articles"; the mockup heading over its table shows only when the order has several mockups.

and now , where is the team nam

Response: details get their own "Team" row (bold), above "Mockup: MR-00001 · 2 articles"; several mockups list every team.

team name , order type ,

Response: details order: Team, Order type, Mockup, Deadline.

Accept the Terms & conditions to submit. jis ka error he whi show ho , ye top pr q a rha he ?

Response: terms error no longer in the top box; shown in red under the checkbox (role=alert, aria-invalid), page scrolls to it, clears when ticked.

(screenshot) tell the mistake in this pic

Response: mistakes: "Terms" capital in the error vs "terms" in the link, and the error repeated the sentence above. Inline error now "Please tick this box to submit." (ORDER_MSG unchanged for server/tests).

whi chahiye he line , bs pucha tha

Response: reverted; the error is again "Accept the Terms & conditions to submit."

Accept the Terms & conditions to submit. ab is ko professional line kro jese real world me hoti he

Response: order terms message is now "Please agree to the Terms & Conditions to place your order." (wizard + server schema). Mockup request message unchanged.

or error uper or text neeche a rha he ise fix kro

Response: lock note first, the red error under it.

red bg? / red bg tha jb ye error top pr show hota tha to / red bg wala use krna idhr

Response: terms error under the checkbox now uses the app ErrorBox (red background), below the lock note.

or hr hr jga (answer: only the order form)

Response: order form field errors (fabric, sizes/sheet, Admin deadline/discount) now use the red ErrorBox too; data-field-error kept for scroll-to-first.
