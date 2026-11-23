---
id: 0606
title: Reports generate dialog with PDF viewer
stage: general
date: 2026-11-21
surface: agent
model: claude-opus-5-5
feature: none
branch: 014-sub-orders
user: Zija Yaseen
command: none
labels: ["reports", "shipment", "pdf", "pdfmake", "excel"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - package.json (pdfmake 0.3.15, @types/pdfmake)
 - next.config.ts (serverExternalPackages pdfmake)
 - src/lib/domain/report-range.ts
 - src/lib/domain/order-type-label.ts
 - src/lib/reports/shipment-report.ts
 - src/lib/reports/shipment-excel.ts
 - src/lib/reports/shipment-pdf.ts
 - src/app/api/reports/shipments/route.ts
 - src/app/(staff)/app/reports/actions.ts
 - src/app/(staff)/app/reports/page.tsx
 - src/components/reports/ReportGenerator.tsx
 - src/components/ui/PdfViewer.tsx
 - src/lib/domain/nav.ts, src/components/ui/nav-icons.ts
 - removed: src/components/reports/ShipmentReport.tsx, src/app/(staff)/app/reports/shipments/
 - tests/unit/report-range.test.ts, tests/unit/shipment-report-files.test.ts, tests/unit/nav.test.ts
tests:
 - vitest tests/unit: 664 passed
 - tsc clean; eslint clean on new files
 - sample PDF generated and checked visually (2 pages, headers, page numbers)
---

## Prompt

pdf wala icon se ati he na report wo chahiye he mjhe , dekho europeansports me use kia he mene , pdf ati hen na, wo chahiye he , jese k generate report pr click kren to wo hm se puche k date range , us k bd customer , us k bd box nmb acha us date me jitne customer ka ship hua ho wo customer ayen then isi trha us specific customer k us date range me jine boxes gye hon wo ajaye , or hm multiple bpxes bhi select kr sken ya all box us k , ya specifc koi ek , to us ka pdf bne jese mene btaya he wo koi pdf iview hota he , dekh europeansports me use hua he , or option puch le pdf preview or excel download us hisab se ajaye , btao plan kia kro ge , or shipment report nhi blke mjhe pending orders report bhi bnani he , to us k acc bhi bnana he , wo bhi isi page me hogi , ab btao kia kroge ?
(answers) 1. ok , 2. date range le lo na From date ... to date , 3. sirf custo9mer k nam ayen , 4. ok 5. ok  hn hm shipment nmb us k agy box nmb dikhayen ge box select krte me , ta k easy rhe ga samjhna , ok
(mid-turn) pdf make se to nhi thi shayad wo reports tm ne europeansports k folder se dekha he , wo to iview tha na

## Response snapshot

Explained EuropeanSports: weasyprint (Python) makes the PDF, an iframe shows it; here pdfmake makes it server-side, same iframe viewer. Replaced the long report page with Admin → Reports: Generate report dialog (Report → From/To → customers shipped in range, names only → boxes "SH-10001 · Box # 4", all picked by default → PDF preview / Excel download). PDF: A4 landscape, logo, summary, per box 3 heading lines + table, repeating header, page numbers; opened in a full-screen PdfViewer (Print, Download). No PDF over 31 days. Pending orders report: chip present, waiting for owner's details.
