---
id: 1280
title: Which attendance machine to buy
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "attendance", "hardware", "purchase"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

"C:\Users\Administrator\Downloads\WhatsApp Image 2026-12-02 at 7.56.06 PM.jpeg" ,"C:\Users\Administrator\Downloads\WhatsApp Image 2026-12-02 at 7.56.06 PM (1).jpeg" , which one is best for our project , and why ? which machine should we buy and why ?

## Response snapshot

Compared two dealer flyers: Model A (SenseFace 2A: 1,500 face / 3,000 finger / 3,000 card / 3,000 users, TCP/IP + USB + Wi-Fi) vs SenseFace M2F-LR (500 / 1,000 / 1,000 / 1,000, TCP/IP + USB + backup battery). Both list ZKBioTime 3.4 + ZKBio Zlink, same package. Recommended Model A (more capacity, Wi-Fi, newer slim face terminal), with a small UPS to cover the missing battery. Key condition for our project: device must push punches to our own server (ADMS/cloud server address settable to our URL, no office PC) — the problem with the current MB20. Gave a list of questions to put to the dealer in writing before paying (push to custom URL, firmware, price, real model name, warranty).

## Outcome

- ✅ Impact: purchase recommendation with checks to ask the dealer
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: dealer answers / prices
- 🧠 Reflection: flyer specs are seller claims; confirm push-to-custom-server before buying
