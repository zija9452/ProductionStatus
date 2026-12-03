---
id: 1301
title: Setup complete URL and ports
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "dual-setup", "plan"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - ZKPortal/DUAL-SETUP-SenseFace2A.md
tests:
 - none
---

## Prompt

(pasted text)
Haan, aap ke developer/assistant ka yeh review bilkul sahi aur bohot behtareen hai—khaas taur par HTTPS (Port 443) aur Comm Key wali corrections aap ke Vercel setup aur security ke liye 100% zaroori hain.
Aap ke assistant ne manual aur aap ke project ke asli status ko check kar ke jo 3 ahem points nikale hain, woh bilkul accurate hain:

1. HTTPS ON aur Port 443 (Vercel ke Liye Lazmi)

• Wajah: Vercel sirf HTTPS requests accept karta hai; agar machine plain HTTP (Port 80) bhejegi to Vercel redirect karega aur ZKTeco machine redirect follow nahi karti (data fail ho jayega).
• Sahi Setting: Machine ke COMM. -> Cloud Server Settings mein HTTPS = ON aur Server Port = 443 rakhein (manual ke mutabiq SenseFace 2A mein HTTPs / SSH Backend Access built-in hai). [1] (https://www.zkteco.com/en/SenseFaceSeries/SenseFace_2A#:~:text=ADMS%2C%20DST%2C%20Up%20to%2014%2Ddigit,HTTPs%20/%20SSH%20Backend%20Access)

2. Comm Key (Password) Set Karna

• Wajah: Comm Key = 0 rakhne se office Wi-Fi/LAN par koi bhi banda free software se machine connect kar ke logs delete kar sakta hai.
• Sahi Setting: Machine ke COMM. -> PC Connection mein koi bhi 1–6 digit ka Comm Key set karein, aur bilkul wahi number un ke PC software (ZKBio Time.Net) mein device add karte waqt daal dein. Is se local connection block nahi hota balke mehfooz ho jata hai. [1] (https://www.nzteco.co.nz/wp-content/uploads/2024/06/ZK_SenseFace-2A_UM_EN-v1.0_20240327.pdf#page=38)

3. Installation Day Par Practical Test (Fallback Plan ke Sath)

• Kyunke ZKTeco ke manual mein ADMS Push aur Port 4370 ke ek hi waqt chalne ki alag se line nahi likhi hoti, is liye aap ke assistant ka 5-step installation test aur Relay fallback plan rakhna sab se samajhdari wala faisla hai. [1] (https://www.nzteco.co.nz/wp-content/uploads/2024/06/ZK_SenseFace-2A_UM_EN-v1.0_20240327.pdf#page=37), [2] (https://www.nzteco.co.nz/wp-content/uploads/2024/06/ZK_SenseFace-2A_UM_EN-v1.0_20240327.pdf#page=38)

Agla Qadam (Next Step)

Ab aap ko kisi mazeed research ki zaroorat nahi hai. Jab aap ka developer Vercel par /iclock/cdata wala endpoint bana le, to installation ke din bas yehi 2 settings (HTTPS = ON, Port = 443 aur Comm Key) laga kar test kar lein.
Kya aap chahte hain ke main:
• Vercel (Next.js App Router ya Pages Router) ke liye ZKTeco ADMS /iclock/cdata endpoint ka ready-to-use code likh dun?
• Ya installation ke din technician ko dikhane ke liye ek choti si Urdu/English checklist bana dun?

 setup complete he ? kia url dena he ?? or port server ka l, or local ka , ? short ,e plan bta do

## Response snapshot

Not complete: plan written, /iclock endpoint not built. Cloud: server jnsproduction.vercel.app (no https://, no path), port 443, HTTPS on, TA push. Local: machine's own office IP (free, not .81), port 4370, Comm Key, same in ZKBio Time.Net. Short plan: dealer questions -> buy -> build+deploy /iclock -> install local first -> add cloud settings -> 5-step test -> fallback relay if needed. Added URL to DUAL-SETUP doc.

## Outcome

- ✅ Impact: concrete values + short plan
- 🧪 Tests: none
- 📁 Files: ZKPortal/DUAL-SETUP-SenseFace2A.md
- 🔁 Next prompts: build /iclock route
- 🧠 Reflection: domain from PROGRESS.md; confirm it is production
