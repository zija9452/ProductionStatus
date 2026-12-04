---
id: 1363
title: R2 subscription page explained
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["cloudflare","r2","billing","setup"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1363-r2-subscription-page-explained.general.prompt.md
tests:
 - none
---

## Prompt

Get started with R2

R2
Includes free monthly usage
R2 provides you with S3-compatible object storage with zero egress fees.


Storage

 10GB / month free

+ $0.015 per additional GB / month


Class A operations

 1M operations / month free

+ $4.50 per additional million operations


Class B operations

 10M operations / month free

+ $0.36 per additional million operations

*Above pricing applies to the Standard storage class only. Usage of other storage classes does not count towards free tier limits and will be billed separately. To learn more about storage tier pricing see our 
pricing documentation

Total Due Now

$0.00

Due Monthly
$0.00 + additional usage
*Plus applicable taxes and fees

You will only be charged if you exceed the monthly limits.
By clicking "Add R2 subscription to my account", you are completing this transaction and agreeing to our Terms and Privacy Policy. Your subscription automatically renews and will be billed to your payment method on file, until canceled. You may cancel anytime in Billing Subscriptions at least a day before each renewal date. For Services subject to usage based billing, you will be charged based on your use of the Services during the period specified by Cloudflare. Cloudflare may preauthorize your payment method during the period to validate funds.

## Response snapshot

Explained page: $0 now and $0 monthly unless free limits exceeded; matches earlier pricing. "Preauthorize" = small temporary hold to check the card, returned. Only Standard class is free, so choose Standard on the bucket. Safe to click "Add R2 subscription to my account"; then Create bucket. Can cancel in Billing → Subscriptions. Set billing alert.

## Outcome

- ✅ Impact: User cleared to enable R2 free plan.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: bucket creation
- 🧠 Reflection: Confirms card/payment method is needed even for $0 plan.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
