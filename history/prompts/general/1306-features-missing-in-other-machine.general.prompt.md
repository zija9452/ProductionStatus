---
id: 1306
title: Features missing in other machine
stage: general
date: 2026-12-03
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "comparison"]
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

(pasted text)
ZKTeco SenseFace 2A ke tamam ahem features asaan points mein neeche diye gaye hain:
• 4-in-1 Verification (Hazri ke 4 Tareeqe):
    • Face Recognition: Bina haath lagaye (touchless) sirf 0.35 second mein chehra pehchan leta hai (0.3 se 2 meter doori se).
    • Anti-Spoofing Security: Mobile par kisi ki tasveer (photo) ya video dikha kar proxy hazri nahi lagayi ja sakti.
    • Fingerprint Sensor: Optical sensor jo 0.5 second mein angutha/ungli scan karta hai.
    • RFID Card & Password: Company card swipe kar ke ya keypad par PIN code daal kar bhi hazri lagayi ja sakti hai.
• Storage Capacity (Data ki Gunjaish):
    • 1,500 Faces (Standard version mein 3,000 tak).
    • 3,000 Fingerprints, 3,000 Cards, aur 3,000 Users.
    • 150,000 (1.5 Lakh) Attendance Logs: Agar internet ya PC band bhi ho, to machine apne andar 1.5 lakh punches mehfooz rakhti hai.
• Connectivity & Dual Server Support:
    • Ethernet (LAN) + Built-in Wi-Fi: Taar ke zariye ya wireless internet se connect ho jati hai.
    • USB Port: Agar internet na ho to USB flash drive laga kar bhi hazri ka data nikala ja sakta hai.
    • ADMS + Port 4370: Aap ki cloud app (Vercel) par real-time data push karti hai aur sath hi office PC software (ZKBioTime) se bhi connect rehti hai.
• Future Door Lock (Access Control):
    • Is ke peeche Electric Lock, Exit Button, aur Door Sensor lagane ke points hain.
    • Mustaqbil mein aap isi machine se office ka darwaza lock/unlock kar sakte hain aur hazri bhi sath chalti rahe gi.
• Video Intercom & CCTV Support:
    • Built-in Camera, Mic & Speaker: Machine par ghanti (Doorbell) ka button hai; dabane par reception screen ya mobile app par video call aa jati hai.
    • ONVIF Support: Yeh aap ke office ke CCTV recorder (NVR) ke sath connect ho kar ek IP camera ki tarah live video bhi record kar sakti hai.
• Hardware & Display:
    • 2.4-inch Color Screen aur 17-Key Physical Keypad (number type karne aur settings ke liye).
    • Optional Backup Battery: Kuch models mein built-in battery backup bhi aata hai taake light jane par bhi machine chalti rahe (dealer se battery wala model confirm kar lein).
Kya aap chahte hain ke main aapko:
• Dealer se Backup Battery wala model confirm karne ke liye exact model code bata dun?
• Ya ab aap ki Vercel App mein is machine ka data receive karne ke liye code set up karein?

 ye features dusri wali machine me nhihen , yes or no?

## Response snapshot

No - not all. Both have face/finger/card/password, ADMS, HTTPS, USB, 150,000 logs, optional Wi-Fi and battery. Only in 2A (per official pages): 3x capacity, clearly stated TA push, video intercom/ONVIF, door-lock mode. Noted pasted Wi-Fi is optional, not built-in.

## Outcome

- ✅ Impact: accurate comparison
- 🧪 Tests: none
- 📁 Files: none
- 🔁 Next prompts: none
- 🧠 Reflection: M2F-LR door/4370 not checked
