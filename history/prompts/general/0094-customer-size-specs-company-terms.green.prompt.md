---
id: "0094"
title: "Customer size specs and company terms"
stage: green
date: 2026-10-27
surface: agent
model: claude-opus-5-5
feature: none
branch: 012-test-print
user: Zija Yaseen
command: none
labels: ["admin", "size-charts", "terms", "wizard-errors"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
  - drizzle/0024_company_terms.sql
  - src/lib/db/schema/catalog.ts
  - src/lib/db/schema/request.ts
  - src/lib/admin/queries.ts
  - src/lib/admin/schemas.ts
  - src/app/(staff)/app/administration/actions.ts
  - src/app/(staff)/app/administration/[section]/page.tsx
  - src/app/(staff)/app/administration/[section]/[customerId]/[tab]/page.tsx
  - src/components/admin/CustomerSizeSpecs.tsx
  - src/components/admin/TermsAdmin.tsx
  - src/lib/domain/nav.ts
  - src/app/(portal)/portal/[tab]/actions.ts
  - src/app/(portal)/portal/[tab]/new/page.tsx
  - src/components/requests/MockupWizard.tsx
  - tests/unit/access.test.ts
  - deleted: src/components/admin/DocsAdmin.tsx
tests:
  - npm test (247 passed), tsc, eslint
---

## Prompt

Add your team or request name. ye error neeche q aya he customers k mockup req k page me , ise top pr team name pr ana chahiye or page bhi whi le jaty ta k custo er ko pta hota k kahn kia dalna he
customer k tab me bhi wesa hi kro jesa overall he , Articles, Style, or (Size chart, mockup pattern , pattern remove kr do )
articles and styles same rehte hen , mockup pattern bhi same rehte hen , bs size spcs dalne hoty hen hr customer k , to sirf kia specs hi dal den ?? pura whi ajaye style waghera sb ? ya kia flow hona chahiye he ?
ok
Company chart ye col hta do , wrna confusion rhy gi
Company chart used in ki jga hyphen ka use kr lo
company ki overall term and condition bh bna do yr
or hr customer ki terms and condition me usi ka session se dikhani hen use , admin pr to rediorect nhi ho jaye ga na wo

## Response snapshot

Wizard errors show at their field (team name, articles, terms, card) with scroll/focus. Customer admin tabs are now
Details · Size specs · Price list · Terms: Size specs lists every company style with the customer's own chart
(upload on Save / remove). New company Terms (Administration → Terms, table company_terms, migration 0024); a
customer sees own terms else the company's; requests record version + termsCompany. Customer Terms page reads the
logged-in customer's session (requireCustomer); portal paths are customer-only, so no redirect to admin.

## Outcome

- Impact: per-customer only size charts; company-wide terms.
- Tests: unit 247 pass; not tried in the browser; e2e not run.
- Next prompts: order wizard field errors; commit.
