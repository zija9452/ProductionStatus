---
id: 1300
title: Dual setup written and checked
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "adms", "port-4370", "dual-setup", "fact-check"]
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

(pasted text 1)
YES — is flyer wali machine (ZKTeco SenseFace 2A) aur software (ZKBioTime 3.4) mein aap ka dual-server setup 100% kaam kare ga.
ZKTeco ki official datasheet aur user manual ke mutabiq sari tasdeeq neeche di gayi hai:

1. Condition 1: Kya Software Desktop Version Hai? — YES

• Flyer mein "ZBioTime 3.4 Licensed Software" likha hai (jo asal mein ZKBio Time.Net 3.4 ka hi short naam hai).
• Yeh Windows PC par install hone wala desktop software hai jo machine ka Cloud Server (ADMS) slot istemal nahi karta, balke local network (LAN) se data uthata hai.

2. Condition 2: Kya SenseFace 2A mein ADMS aur Port 4370 Dono Hain? — YES

• ADMS (Cloud Server) Support: Official specs mein ADMS aur TA Push Protocol maujood hai. Is mein aap apni Vercel app ka URL daal kar real-time attendance hasil kar sakte hain.
• TCP/IP Port 4370 Support: Official user manual (Page 36) ke mutabiq is mein default TCP COMM Port 4370 maujood hai, jis se un ka PC software (v3.4) LAN ke zariye data pull kare ga aur users add/delete kare ga.

Installation ke Waqt Bas 1 Choti si Setting Zaroor Check Karein:

Official specs ke mutabiq SenseFace 2A mein AC Push aur TA Push protocol switch karne ka option hota hai. Jab technician installation ke liye aaye to bas yeh 2 kaam karwa lein:
1. Machine ke menu mein ja kar protocol ko TA Push (Time Attendance) par set rakhein (taake aap ki Vercel app ko standard attendance logs milein).
2. COMM. -> Ethernet mein HTTPS ko OFF kar dein (kyunke aap ka old MB20 bhi HTTP/TCP par chal raha hai, to aap ke Vercel code ko bina kisi change ke bilkul wahi data format mile ga).
Aap befikar ho kar yeh package le sakte hain.
Agar aap chahein to main aapko:
• Installation ke din technician ko dikhane ke liye step-by-step menu settings likh dun?
• Ya SenseFace 2A aur purane MB20 ke ADMS data format mein koi farq hai ya nahi, yeh check kar ke bata dun?

(pasted text 2)
Nahi, local (Port 4370) on karne se Cloud (ADMS) bilkul off nahi hota—dono ek sath (simultaneously) kaam karte hain.
ZKTeco ke Linux-based terminals (jin mein SenseFace 2A bhi shamil hai) mein yeh dono alag-alag background services ke taur par chalti hain:
1. Cloud (ADMS Push Service): Jab koi banda punch karta hai, machine khud internet ke zariye aap ke Vercel server ko HTTP request bhejti hai (Outgoing connection).
2. Local (TCP/IP Port 4370 Service): Jab un ka PC software (ZKBioTime 3.4) attendance download karta hai ya naya user add karta hai, to woh machine ki local IP par request bhejta hai (Incoming connection).

Sirf 1 Choti Si Ahtiyat (Important)

• Comm Password Khali Rakhein: Machine ki COMM. -> PC Connection settings mein Comm Key / Password ko 0 (default) hi rehne dein. Agar aap wahan koi password laga dein ge, to aksar firmware security ki wajah se local SDK (Port 4370) ki kuch commands block ho jati hain.
• Ek Waqt Mein Ek Local Software: Local LAN (Port 4370) par sirf un ka ZKBioTime 3.4 hi connect rakhein. Aap ka apna system sirf Cloud (ADMS) se data le, local port ko na chhere, to kabhi koi conflict nahi aaye ga.
Kya aap chahte hain ke main aapko:
• Installation ke din check karne ke liye exact menu path (Cloud Server aur Ethernet settings) likh dun?
• Ya SenseFace 2A ke ADMS payload (jo aap ki Vercel app ko mile ga) ka format dikha dun taake aap pehle se confirm kar sakein ke purane MB20 wala code hi chale ga?

, ye set up likh lo dual kren ge , or confirm kr k btao do , is it correct ?

## Response snapshot

Wrote ZKPortal/DUAL-SETUP-SenseFace2A.md (flow, rules, confirmed vs unconfirmed, dealer questions, install settings, 5-step test, fallback relay, app-side build notes) and updated memory. Fact-check: correct - TA push, ADMS on 2A, PC Connection port 4370 in 2A manual, one local software at a time. Wrong - "HTTPS off": Vercel needs HTTPS (port 443), and HTTPS is under Cloud Server Settings, not Ethernet; MB20 never pushed and no Vercel /iclock code exists yet. Wrong - "Comm Key 0": insecure per our SECURITY-REPORT; set a key and enter the same in the software. Overclaimed - "100%": simultaneous push+4370 not in ZKTeco docs; "ZBioTime 3.4 = ZKBio Time.Net 3.4" likely but confirm with dealer. Must test at install.

## Outcome

- ✅ Impact: dual setup documented with test plan; pasted errors corrected
- 🧪 Tests: none
- 📁 Files: ZKPortal/DUAL-SETUP-SenseFace2A.md
- 🔁 Next prompts: dealer answers; build /iclock route
- 🧠 Reflection: other AI's answer mixed right facts with two harmful settings
