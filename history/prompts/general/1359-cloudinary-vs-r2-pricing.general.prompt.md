---
id: 1359
title: Cloudinary vs R2 pricing
stage: general
date: 2026-12-04
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["storage","cloudinary","r2","pricing"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - history/prompts/general/1359-cloudinary-vs-r2-pricing.general.prompt.md
tests:
 - none
---

## Prompt

prices of cloudinary : 

Small PAYG
Create engaging visual experiences with Cloudinary features.
$29
Per month
$0.55 per additional credit
Includes:
Management
3 users
1 product environment
60 monthly credits
2000 admin API limit
Show more
Most popular
Plus
Extend your team's digital media capabilities for websites & apps.
$99
Per month
Includes:
Management
3 users
2 product environments
225 monthly credits
2000 admin API limit
Show more
Plus PAYG
Extend your team's digital media capabilities for websites & apps.
$99
Per month
$0.55 per additional credit
Includes:
Management
3 users
2 product environments
225 monthly credits
2000 admin API limit
Show more
Advanced
Create engaging visual experiences with advanced features.
$249
Per month
Includes:
Management
5 users
3 product environments
600 monthly credits
2000 admin API limit
Show more
Advanced Extra
Create engaging visual experiences with additional advanced features.
$549
Per month
Includes:
Management
5 users
5 product environments
1350 monthly credits
5000 admin API limit
Show more
Pro+ Volume
Your rate drops as you grow.
$1,099
Per month
Max $0.45 per additional credit
See all rates
Includes:
Management
5 users
5 product environments
2750 monthly credits
5000 admin API limit
Show more
Enterprise
Get the power, scale, and control your team needs — with Enterprise-grade performance and support.
Let's chat!Enterprise circles icon
Includes:
Multi-CDN and enterprise-grade infrastructure
Enterprise SLAs and support
Designated customer success manager
User management (SSO, provisioning API)

 , and what is the cloudflare pricing ?

## Response snapshot

R2 pricing (official docs): Standard storage $0.015/GB-month, Class A $4.50/million, Class B $0.36/million, egress free; free tier 10 GB, 1M A, 10M B per month; no monthly plan fee. Cloudinary credit ~ 1 GB storage or 1 GB bandwidth or 1,000 transformations. Example 20 GB stored + 100 GB viewed: Cloudinary ~120 credits = ~$62 (Small PAYG) or $99 (Plus); R2 ~ $0.15/month. Recommend R2 once over free tier. Grammar fix given.

## Outcome

- ✅ Impact: Pricing compared; no code changes.
- 🧪 Tests: none
- 📁 Files: PHR only
- 🔁 Next prompts: decide to build R2 adapter
- 🧠 Reflection: Example numbers are illustrative; actual usage from Cloudinary dashboard needed.

## Evaluation notes (flywheel)

- Failure modes observed: none
- Graders run and results (PASS/FAIL): none
- Prompt variant (if applicable): none
- Next experiment (smallest change to try): none
