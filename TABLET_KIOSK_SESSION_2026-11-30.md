# Tablet kiosk: session log, 2026-11-30 (sham)

Naya ManageEngine account se le kar pehla tablet (SM-T510) **ADB, bina reset** jodne tak ka poora record.
Bara guide: `TABLET_KIOSK_FRESH_START.md` aur `TABLET_KIOSK_PLAN.md`. Management ke liye folder: `Kiosk-Setup-For-Management\`.

---

## 1. Faislay (is session me)

| Faisla | Wajah |
|---|---|
| Naya account **Cloud**, **Enterprise** (MSP nahi) | Hum apne tablets khud sambhalte hain; "Free download" on-premises server hai |
| **Android System WebView** console se add **nahi** hui | Managed Google Play me stable WebView milti hi nahi |
| Is liye tablet **kabhi reset nahi** | Reset se purana WebView 87 wapas aata hai, hamari Tailwind v4 site ka design nahi dikhta. Bina reset tablet ka WebView **157** raha |
| **Chrome** lazmi nahi (optional) | Kiosk MDM Secure Browser (WebView) me chalta hai; Chrome sirf backup (Raasta B) |
| Enroll **ADB se** (section 6.2), QR scan Self Service app se | Reset ke baghair yahi raasta hai |

---

## 2. Console setup (laptop) — order jo follow hua

1. **Account:** free MDM page → Sign up Cloud → Enterprise → company Gmail, J&S Sportswear → Gmail me confirm link → `mdm.manageengine.com` (Zoho profile page console nahi hai).
2. **Managed Google Play:** Device Mgmt → App Repository → Managed Google Play → company Gmail → "Sign up for Android Enterprise only" (NOT "Use a different email") → Domain Name + Admin account dikhe.
3. **Apps:** + Add Apps → Play Store App → Select/Approve → Keep approved → Sync Apps. MDM Self Service (zaroori), Chrome (optional). WebView nahi mili (upar dekho).
4. **Group:** Groups & Devices → Create Group → Production Tablets, Static.
5. **Distribute:** har app → Distribute → Production Tablets → Silent, Download Immediately, Restrict uninstall.
6. **Camera permission:** Self Service → Permissions → Camera + Photos Allow → Save.
7. **Kiosk profile** Production Kiosk: Single App Mode, web shortcut J&S Production (`https://jnsproduction.vercel.app/app`, MDM Secure Browser, Site Permission Yes, Full Screen Yes, Clear Cookies Restrict), Web Shortcuts tab me select, restrictions + settings, Save → Publish → group se Associate (group ki taraf se).
8. **QR:** Enrollment → Android → QR Code Enrollment → + Create New Template → Production Tablets QR (Full Device Management, To Single User, group Production Tablets). "QR Manual Template" kabhi nahi.

---

## 3. Tablet (SM-T510) — ADB, bina reset

### Tayyari (tablet par)
Play Store update all → Build number 7 tap → WebView check → backup → **sab accounts remove** → screen lock None → USB debugging On → Wi-Fi On → cable → "Allow USB debugging" (Always allow).

### Laptop se checks (Claude ne chalaye) — sab pass
| Check | Nateeja |
|---|---|
| `adb devices` | pehle `unauthorized` (Allow dabane se pehle), phir `device` |
| Model / Android | SM-T510, **Android 11** |
| WebView | **157.0.8103.50** |
| Chrome | 158.0.8127.42 |
| Accounts | koi nahi |
| Users | sirf Owner |
| Screen lock | band |
| Device owner | koi nahi (sirf Samsung KG system admin, normal) |

### Commands (owner ki ijazat ke baad) — `kiosk-adb\platform-tools\makedeviceowner.bat`
```
adb install -r MDMAndroidAgent.apk
  → Success
adb shell dpm set-device-owner com.manageengine.mdm.android/com.manageengine.mdm.framework.deviceadmin.DeviceAdminMonitor
  → Success: Device owner set to package ...
```
- Pehli command: ManageEngine MDM app (agent) install. Console me isi ka naam **"ManageEngine MDM Self Service"** hai; tablet par sirf ek ManageEngine app hoti hai (`com.manageengine.mdm.android`, v26.10.03).
- Doosri command: ManageEngine ko **Device Owner** banati hai (kiosk ke liye zaroori). Wapas sirf console se Deprovision/Wipe.

### Enrollment (tablet par)
1. MDM / Self Service app kholi → app ne kaha **pehle USB debugging band karo** (normal, security).
2. Scan QR → Production Tablets QR.
3. Console: **Awaiting Device Activation**.
4. Tablet: **ELM License Activation 15% par atka**.
5. Permissions screen → console: **Yet To Enroll**.
6. Permissions pass → enrollment aage.

---

## 4. Masle aur hal (sabaq)

| Masla | Wajah / check | Hal |
|---|---|---|
| `adb devices` → **unauthorized** | Tablet ne laptop ko ijazat nahi di | Tablet unlock → "Allow USB debugging?" → Always allow → Allow. Na aaye to cable dobara / Revoke USB debugging authorizations |
| App: "turn off USB debugging first" / **USB debugging Detected** | ManageEngine security | Developer options → USB debugging Off (ADB kaam khatam hone ke baad) |
| **ELM License Activation 15% par ruka** | Script ki wajah se **nahi**. Laptop se check: internet OK, Samsung ELM servers (`*.secb2b.com`) aur `mdm.manageengine.com` DNS OK, time automatic, Device Owner OK. Samsung `klmsagent` process chal hi nahi raha tha. `am force-stop` kaam nahi karta (device owner app) | **Tablet restart** (`adb reboot` ya Power → Restart). Restart ke baad ELM guzar gaya |
| "Grant the required permissions" → **saari apps ki list** | Android ka special-access page har app dikhata hai | Sirf **Self Service** line: S tak scroll → tap → tick/switch On → **Back**. Baaki apps ko chhoona nahi |
| Setup ke dauran **Home button nahi** | App setup me Home chhupa deti hai | Back, neeche se swipe, ya Power → Restart |
| Console status ka matlab | Awaiting Device Activation → Yet To Enroll → Enrolled/Managed | Setup poora hone par khud badalta hai; entry delete nahi karni |

---

## 5. Management folder

`D:\ProductionStatus\Kiosk-Setup-For-Management\` (gitignored, ~53 MB; zip karke bhejo)
- `1 - ManageEngine Console Setup.txt`
- `2 - Tablet Setup (ADB, no reset).txt` (ELM restart + Self Service tick wale sabaq Step C5 me shamil)
- `platform-tools\` (adb, MDMAndroidAgent.apk, makedeviceowner.bat)

Koi password / QR token files me nahi.

---

## 6. Ab kya baaki hai

- [ ] Status **Enrolled / Managed** confirm (Enrollment → Devices).
- [ ] Kiosk lage aur site khule; **design** dikhe (WebView 157).
- [ ] Department account se login (pehla tablet: `camera`), device ka naam **Camera Tablet**.
- [ ] Tests: photo upload, keyboard, Home/Back/Recent band, restart ke baad kiosk + login, Pause Kiosk (Home 4 dafa + password) aur Resume.
- [ ] App changes ka **commit + deploy** (30 din login, camera-test page) — `TABLET_KIOSK_PLAN.md` pending list.
- [ ] Test pass → baaki tablets isi tarah (ADB, bina reset).
