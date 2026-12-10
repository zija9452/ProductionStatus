---
id: 1420
title: View PDF button border and hover
stage: general
date: 2026-12-09
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["price-list", "ui", "button"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - src/components/ui/PriceSheetButton.tsx
tests:
 - npx tsc --noEmit (clean)
 - temporary Playwright screenshot, normal and hover
---

## Prompt

make the view pdf button border same as the other border, and use theme bg for hover

## Response

View PDF button border is now the same dark grey (#8a8f94) as the sheet borders; on hover it turns the theme orange-to-gold (like "+ Price") with an orange border. Checked by screenshot in both states.

## Outcome

- ✅ Impact: button matches the sheet; clear hover
- 🧪 Tests: tsc clean, screenshots
- 📁 Files: PriceSheetButton.tsx; not committed
- 🔁 Next prompts: none
- 🧠 Reflection: none

## Follow-up prompts (same session)

put the iew pdf button on top right of price list
i meant outsode the price list
use artwork page heading style for this
no , artwork order sheet
and now remove border that cover whole price list

## Follow-up response

View PDF moved outside the sheet, top right of the button row (right of the chips on phones; above the sheet in the portal). Sheet title replaced with the order sheet's (JobSheet) title bar: black-lined box, J&S logo cell left, customer name big + "Price List" centre, "ITEMS" count cell right; same in the PDF. The border round the whole price list was removed (Admin and portal).

Make the logo small , and we don't need items qty , and make SS sports and Price in a line

Response: logo smaller (44px screen, 32pt PDF), items count removed, "SS SPORTS PRICE LIST" on one line centred in the title bar, screen and PDF.

well remove bottom border gap between heading and price list , and logo right border also
change the border color , and make it as other border color
write our company nam with logo
remove unnecessary code , as i krwai ? krwana ko ka kehty hen english me ? mene changes krwai
write Jands And Sportwear , and make sure padding min in left side

Response: title bar joined to the table (no gap, no bottom line), no line after the logo, border the same grey (#8a8f94, 1px) as the table; "J AND S SPORTSWEAR" beside the logo (screen + PDF), minimal left padding; unused code removed (AdminList `actions` prop, PDF `INK`, exported COMPANY made local). Explained "krwana" = "have something done / get something done".

Write J&S Sportwear

Response: company name changed to "J&S Sportswear" (spelled as on the logo) on screen and in the PDF.

make the left side padding of logo and remove left side padding of text

Response: logo gets normal left padding (10px screen, 6pt PDF); the gap between logo and "J&S SPORTSWEAR" removed (2px screen, 1pt PDF).

remove text , and more left side logo paddiing

Response: "J&S SPORTSWEAR" text removed (logo alt keeps the name); logo left padding increased (16px screen, 12pt PDF); PDF side columns narrowed so the title stays on one line.
