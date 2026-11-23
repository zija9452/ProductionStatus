# Quickstart: try article-wise approval (013)

1. `npm run db:migrate` (adds 0025), `npm run dev`.
2. Customer: New mockup request with 3 articles (Jersey · Home, Jersey · Away, Shorts · Home) → Submit.
3. Admin: Send to Mockup Incharge → Incharge: Assign → Designer: Submit Rev 1 shows **3 upload boxes**
   (Article 1–3); try Submit with one empty → "Shorts · Home: add at least one picture".
4. Incharge: Approve → Admin: Send mockup to customer.
5. Customer: approve Article 1 and 2, Request changes on 3 with a note → request returns to Admin
   ("Customer approved 2 · changes on 1").
6. Customer: New order → only Jersey · Home and Jersey · Away of MR-… are offered; order one; Filing sees its
   approved picture.
7. Admin → Incharge → Designer: Rev 2 shows **1 upload box** (Shorts · Home); Articles 1–2 locked "Approved in Rev 1".
8. Send → customer approves Article 3 → mockup **Approved**.
9. A request submitted before 013 still shows one "Submit Rev" and one Approve / Request changes.

Unit tests: `npm test` (`tests/unit/articles.test.ts`). E2E: `tests/e2e/article-approval.spec.ts`.
