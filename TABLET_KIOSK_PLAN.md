# Production tablets: kiosk setup guide (step by step, screenshots ke saath)

**Maqsad:** har production department ka apna tablet hai, jis par sirf hamari app chale. Staff na koi aur app khol sake, na settings, na home ya back se bahar ja sake. Login Admin karke dega, staff ko password nahi milega.

**Faisla (owner 2026-11-26):** **ManageEngine MDM** (cloud, Free 25 devices tak), aur us me **Single App kiosk + web shortcut** (hamari site). Agar photo upload na chale to Raasta B: Multi-app (Chrome + Camera) aur Web Content Filter.

**Screenshots:** `docs/kiosk-setup/screenshots/`. Yeh folder **git me nahi jata** (`.gitignore`), kyunke in me QR ka enrollment token aur admin email hai. Sirf is computer par hain.

PHRs: 0807–0916 (`history/prompts/general/`).

---

## 🛑 2026-11-30: ROKA GAYA
- SM-T510 enroll hua, lekin kiosk browser (MDM Secure Browser) ka **WebView 87** tha, hamari Tailwind v4 CSS nahi chali. Chrome update ho gaya (kaam karta hai), lekin stable **Android System WebView** Managed Google Play me nahi mila.
- Owner ke kehne par tablet **Deprovision → Complete Wipe → Retire** kiya (tablet normal).
- ManageEngine account: delete karne ka faisla baaki (mashwara: rakho, free hai, setup bacha rahega).
- **Final (2026-11-30 raat): purana account DELETE ho chuka** (sign in par "email not registered"). Ab **naya account** banana hai: Steps 1–6 + 4.2b, phir ADB (6.2) bina reset.
- ~~Update: delete ka irada chhor diya, purana account hi chalayenge.~~ Delete button dabaya gaya tha, is liye pehle confirm karna ke deletion queue me na ho (email / Support), warna baad me account gayab ho sakta hai.
- ~~Owner ka faisla (2026-11-30 sham):~~ purana ManageEngine account **poora delete** (pehle device entry + Managed Google Play unbind), phir **naya account** aur section 5 ke Steps 1–6 dobara + Step 4.2b (Chrome + WebView). Tablet ab normal aur **updated** hai, is liye enroll **ADB se (6.2, bina reset)** taake naya WebView rahe.
- Dobara shuru karna ho to do raaste: (1) web shortcut ko **Chrome** me kholo + Web Content Filter, ya (2) site ko **Tailwind v3** par le jao (~1 din).

## ⏸ Abhi kahan hain: PENDING (2026-11-27 sham) → kal (2026-11-28) yahan se

### ✅ Ho chuka
- [x] Step 1: ManageEngine account (cloud, `mdm.manageengine.com`, trial 28 din, phir Free)
- [x] Step 2: Managed Google Play juda (Domain "Jns Sportswear")
- [x] Step 3: Group "Production Tablets" (Static)
- [x] Step 4: MDM Self Service app: Camera + Photos Allow, group ko silent distribute
- [x] Step 5: Kiosk profile "Production Kiosk" publish (J&S Production web shortcut, restrictions, settings)
- [x] Step 6: QR template "Production Tablets QR" (To Single User + group Production Tablets, Wi-Fi skip)
- [x] ADB kit tayyar: `D:\kiosk-adb\platform-tools\` (adb, MDMAndroidAgent.apk, makedeviceowner.bat)
- [x] Faisla: pehla tablet (SM-T510) **reset** se (ijazat mil gayi); **baaki tablets ADB (bina reset)** se
- [x] SM-T510 par: Developer mode on; data backup ki zaroorat nahi (kuch nahi tha)

### ⛔ Ruka hua (blocker)
- [x] **(HAL 2026-11-30: Samsung account remove ho gaya.)** ~~SM-T510 ka Samsung account remove nahi ho raha.~~ Remove karte waqt code **manager ki Gmail** par jata hai, password kisi ko yaad nahi. **Manager kal (2026-11-28) denge.**
  - Find My Mobile **On**, "Allow this tablet to be found" On, Offline finding On. Is liye **buttons (recovery mode) se reset MAT karna**, warna tablet Samsung account maang kar lock ho sakta hai.
  - Manager ke raaste: (1) apne phone par **accounts.google.com → Forgot password** (code un ke number par) → Gmail khol kar Samsung ka code do; (2) Samsung screen par "Try another way" (SMS); (3) aakhri: Samsung service center + khareed ki raseed.
  - Google account is tablet se hata diya gaya hai (confirm kar lena: Settings → Accounts me koi Google na ho).

### 📋 Kal ki list (isi tarteeb se)
1. [ ] Console: **Profiles → Production Kiosk → Associated Groups (1)** check. (0) ho to: Groups & Devices → Groups → Production Tablets → ⋯ → Associate Profile → Production Kiosk.
2. [ ] Console: **Pause Kiosk Password** badlo (purana 4 akshar ka tha aur screenshot me aa gaya tha): Profiles → Production Kiosk → Modify → naya 6–8 akshar → Save → Publish → Associated Groups → Action → Upgrade. Sirf kaghaz par likho.
3. [ ] Claude ko bolo: **app commit + deploy** (30 din login, camera-test page).
4. [x] Manager se code → SM-T510 se **Samsung account remove** → Accounts list khaali. (ho gaya 2026-11-30)
5. [ ] SM-T510 **factory reset** (Settings → General management → Reset → Factory data reset) → Welcome par **6 tap** → Wi-Fi → **Production Tablets QR** scan (section 6.1).
6. [ ] `camera` se login → console me naam "Camera Tablet".
7. [ ] Test **T4, T5, T11** (section 7), phir baaki tests.
8. [ ] Manager ka masla lamba chale to: **koi aur tablet** (jis ka account pata ho ya koi account na ho) se pehla test ADB se (section 6.2).
9. [ ] Test pass → baaki tablets ADB se (section 6.2, har tablet: accounts + screen lock hatao → USB debugging → Claude command chalaye → Scan QR → login).

---

## 1. Kaunsa tablet kis account ka

| Tablet | Account (username) | Photo upload? |
|---|---|---|
| Printing | `printing` | Nahi |
| Transfer | `transfer` | Nahi |
| Cutting | `cutting` | Nahi |
| Receiving | `receiving` | Nahi |
| Stitching | `stitching` | Nahi |
| Finishing | `finishing` | Nahi |
| Packing | `packing` | Nahi |
| Shipment | `shipment` | **Haan** |
| Shipment Pictures | `shipment.pictures` | **Haan** |
| Camera (photographer) | `camera` | **Haan** |

Designers (mockup / filing) **PC par** kaam karte hain, un par koi kiosk nahi. Kul 10 tablets hain. ManageEngine Free 25 tak free hai.

---

## 2. App ki taraf se (code)

- [x] App install ho sakti hai (PWA): `src/app/manifest.ts`, icons `public/icons/`. Start page `/app`.
- [x] Session **30 din**, roz istemal par aage badhta hai: `src/lib/auth/auth.ts`, `src/lib/domain/auth-rules.ts`.
- [x] Camera test page: `public/camera-test.html` (koi data nahi bhejta).
- [ ] **Commit + deploy.** Tab tak live site par login **12 ghante** ka hai.
- [ ] Deploy ke baad sab department accounts se **dobara login**.

**Live link (kiosk me yahi hai):** `https://jnsproduction.vercel.app/app`

---

## 3. Pehle samajh lo (jin baaton par confusion hui thi)

**Hamari app tablet par kaise aati hai? Install karni padegi?**
Nahi. Hamari app ek **website** hai. Kiosk profile me is ka link hai. Tablet enroll hote hi site **khud full screen** khulti hai, upar address bar nahi hota. Kuch install nahi karna.

**Manifest / PWA wali app ka kya?**
Woh aam phone, iPad ya PC ke liye hai ("Add to Home screen"). Kiosk tablet par is ki zaroorat nahi. Wahan Android ki home screen hoti hi nahi, tablet on karo to seedha hamari app khulti hai.

**Password kaun sa?**
Admin department ka username aur password daalta hai (jaise `camera`). Yeh wahi password hai jo hamari app ke **Administration** page me rakha hai. Gmail ka password nahi. Staff ko password nahi batana.

**Reset ke baad tablet ManageEngine se kaise judta hai?**
Reset ke baad "Welcome" screen par **6 tap** karne se Android ka apna QR scanner khulta hai. QR me ManageEngine ka pata aur hamare account ki chaabi (token) hai. Wi-Fi milte hi tablet khud jud jata hai, aur agent, kiosk aur app sab khud aate hain.

**Tablet me Gmail hoga?**
Koi personal Gmail nahi. ManageEngine khud ek chhupa hua **company account** bana deta hai (Managed Google Play), jo sirf approved apps install karta hai. Is ka password yaad rakhne ki zaroorat nahi.

**Laptop ya phone lock ho jayega?**
Nahi. Profile aur QR **sirf Android** ke liye hain, aur sirf us tablet par lagte hain jo reset ke baad yeh QR scan kare. Laptop par sirf website chal rahi hai.

**QR template me "User" kya hai?**
Sirf ManageEngine ke andar ka record ke tablets kis ke naam par hain. Dropdown me jo admin email aa rahi hai wahi chuno. Naya user banane ki zaroorat nahi. Hamari app ke login se is ka koi taluq nahi.

**Bina reset ke?**
Ho sakta hai (ADB, computer + cable, section 6.2), lekin lamba aur mushkil raasta hai. Naye tablet ke liye **reset** behtar hai.

**Naya tablet ho ya kisi ka purana?**
Dono chalenge, agar:
- us me zaroori data na ho,
- pichhle malik ka **Google aur Samsung account reset se pehle remove** ho (warna reset ke baad usi ka Gmail password maangega, jise FRP lock kehte hain),
- screen lock hata diya ho,
- kisi aur company ke MDM / Knox me na ho,
- Android 9+ ho aur certified ho.

---

## 4. Tayyari (shuru karne se pehle)

> **Har tablet se pehle (2026-11-27 ka sabaq):** tablet ke **sab accounts ka password** pehle se pata karo. Har Android me **Google account** ka lock hota hai. Is ke ilawa company ka apna account bhi hota hai: Samsung = Samsung account, Xiaomi/Redmi = Mi account (sab se sakht lock), Huawei = Huawei ID, Oppo/Realme/OnePlus = OPPO/HeyTap ID, Vivo = Vivo account. Password ya code na mile to tablet ruk jata hai (SM-T510 ke saath yahi hua).

- [x] Tablet **Android 9+** (SM-T510: Android 9, update 11 tak) aur **certified** (Play Store → Settings → About → Play Protect certification).
- [x] Company Gmail (Managed Google Play ke liye).
- [x] Live URL: `https://jnsproduction.vercel.app/app`
- [ ] Wi-Fi ka naam aur password. Abhi ka Wi-Fi: SSID `PTCL FF-5G`, security **WPA2-Personal**.
- [ ] **Pause Kiosk Password** (6–8 akshar) kaghaz par likh kar mehfooz rakho.
- [ ] Tablet ka zaroori data nikaal lo, kyunke reset hoga.

---

## 5. ManageEngine console setup (ek dafa, laptop par)

### Step 1: Account
- https://www.manageengine.com/mobile-device-management/free-mobile-device-management-software.html → **Sign up Cloud**.
- 30 din trial (bina limit), phir Free: 25 devices hamesha, 1 admin.
- Console: `mdm.manageengine.com`

### Step 2: Managed Google Play (Android Enterprise) jorna
1. Console → **Device Mgmt → App Repository → Managed Google Play** (purana naam **AFW**).
2. Company Gmail se sign in karo.
3. Google bolega *"looks like a personal email address"*. Wahan **"Sign up for Android Enterprise only"** dabao.
   ⚠️ **"Use a different email" mat dabana.** Woh company domain wali email (@company.com) maangta hai.
4. Company naam: **J&S Sportswear**, terms accept, wapas ManageEngine.
5. ✅ Ho gaya to yeh screen aati hai: Domain Name aur Admin account nazar aate hain.

![Managed Google Play juda hua](docs/kiosk-setup/screenshots/02-managed-google-play-connected.png)

> **Confusion:** Managed Google Play kholne par Google sign-in ya "Configure" maange to iska matlab Step 2 abhi poora nahi hua.

### Step 3: Group "Production Tablets"
1. **Device Mgmt → Groups & Devices** → Create Group.
2. Group Name: **Production Tablets**, Type: **Static**.
3. **Add Device mat karo** (tablet abhi enroll nahi hua, QR baad me khud daal dega) → **Create Group**.

![Group banana](docs/kiosk-setup/screenshots/03b-create-group.png)

> **Confusion:** hum samjhe the ke group ban gaya hai, lekin app distribute karte waqt **"No Groups Available"** aaya. Yaani group bana hi nahi tha. Agar yeh dikhe to isi window ke **"Add Group"** link se bana lo.
>
> ![No Groups Available](docs/kiosk-setup/screenshots/03a-distribute-no-groups-available.png)

### Step 4: MDM Self Service app + camera permission
⚠️ Yeh step **tablet enroll karne se pehle** karo. Docs ke mutabiq kiosk lagne ke baad camera permission dene se device dobara provision karna pad sakta hai.

**4.1 App add karo**
1. **App Repository → Managed Google Play** → **"+ Add Apps ▾" → Play Store App**. "Google Hosted Apps" nahi chunna.

   ![Add Apps → Play Store App](docs/kiosk-setup/screenshots/04a-add-apps-play-store-app.png)

2. Search: **ManageEngine MDM** → **ManageEngine MDM Self Service** (developer ManageEngine) → **Select / Approve** → permissions **Approve** → agar pooche to **"Keep approved"**.
3. Window band karo → **Sync Apps**. "Total apps synced" **1 out of 1** hona chahiye.

> **Confusion:** "Select dabane se kuch nahi ho raha". Asal me app chupke se add ho chuki thi. Window band karo aur **Sync Apps** dabao. Phir bhi na ho to: Chrome me site ke liye pop-ups aur third-party cookies Allow karo, aur Chrome me wahi Gmail khuli ho jo Managed Google Play ka admin hai.

**4.2 Group ko distribute**
1. **Apps** tab → **ManageEngine MDM Self Service** → **Distribute**.
2. **Production Tablets** par click karo (select ho jaye) → **Next**.

   ![Group select](docs/kiosk-setup/screenshots/04b-distribute-select-group.png)

3. Install Type: **Silent installation**, Download: **Immediately**, ✓ **Restrict users from uninstall the app**, Notify: khaali → **Distribute Apps**.

   ![App Install Settings](docs/kiosk-setup/screenshots/04c-app-install-settings.png)

4. ✅ "Distributed Groups: 1", Failed 0. Devices (0) theek hai, kyunke tablet abhi enroll nahi hua.

   ![App distributed](docs/kiosk-setup/screenshots/04d-app-distributed.png)

**4.2b Chrome + Android System WebView (2026-11-30 ka sabaq, zaroori)**
Reset ke baad tablet ka Chrome purana (SM-T510: **87**) hota hai, aur hamari app ko **111+** chahiye (Tailwind v4). Isi tarah (4.1 + 4.2) **Google Chrome** aur **Android System WebView** add karo aur Production Tablets ko Silent distribute karo. Phir tablet par Chrome → ⋮ → Settings → About Chrome me version 111+ check. **Note:** Chrome pehle se tablet me hota hai, is liye console "Installed" dikhata hai lekin **khud update nahi karta** (Play auto-update tab hota hai jab tablet charge + Wi-Fi + idle ho, ghanton lag sakte hain). Jaldi chahiye to tablet par (kiosk pause) **Play Store → Chrome → Update**, ya console me **App Update Policy** banao (Production Tablets).

**4.3 Camera permission**
1. Isi app ke page par baayen **Permissions**.
2. **Camera: Allow**, **Photos and Videos: Allow** (gallery se photo ke liye). Baaki sab **User control** rehne do. "Advanced Permissions" ko mat chhedo.
3. **Save**.

![Camera permission](docs/kiosk-setup/screenshots/04e-camera-permission.png)

### Step 5: Kiosk profile "Production Kiosk"

**5.1 Profile banao**
1. **Device Mgmt → Profiles → Create Profile → Android**.
2. Profile Name: **Production Kiosk**, Type: **MDM Profile** (OEMConfig nahi) → **Continue**.

   ![Create Android Profile](docs/kiosk-setup/screenshots/05a-create-android-profile.png)

3. Pehle **Passcode** ka page khud khulta hai. ⚠️ **Is par Save mat dabana**, warna tablet par screen lock lag jayega. Baayen list me **Kiosk** par jao (discard pooche to Yes).

   ![Passcode page: Save mat dabao](docs/kiosk-setup/screenshots/05b-passcode-page-dont-save.png)

> **Confusion:** Kiosk ke andar **apna chhota menu** hai (General Settings, Device Restrictions, Settings…). Sab se baayen wala lamba menu (Passcode, **Restrictions**, Wi-Fi…) alag profiles hain, us ka "Restrictions" **nahi** kholna.

**5.2 Kiosk → General Settings**

![Kiosk General Settings](docs/kiosk-setup/screenshots/05c-kiosk-general-settings.png)

- Configure: **Single App Mode**. Is version me "Single Web App" ka alag option nahi hai: Single App + web shortcut hi woh hai.
- **"+ Add web shortcut(s)"** dabao (dabbe ke daayen neela link) aur yeh bharo:

| Field | Value | Kyun |
|---|---|---|
| Web Shortcut name | **J&S Production** | |
| Display name | **J&S Production** | |
| URL to be linked | `https://jnsproduction.vercel.app/app` | |
| Icon | khaali | |
| Open web shortcut in | **MDM Secure Browser** | yahi restricted browser hai |
| Refresh pages using | **Refresh button** | "Pull to refresh" me list kheenchte waqt page reload ho kar form mit sakta hai |
| Site Permission | **Yes** | site ko camera maangne ki ijazat (T4/T5 me pakka hoga) |
| Allow Copy and Paste | Yes | |
| Open in Full Screen Mode | **Yes** | |
| Open in Desktop Site | No | |
| Clear Browser Cookies | **Restrict** ⚠️ | "On Every Refresh" se login baar baar khatam hoga |
| Clear Browser Cache | Restrict | |
| Screen Orientation | User Controlled | |

![Web shortcut 1](docs/kiosk-setup/screenshots/05e-web-shortcut-top.png)
![Web shortcut 2](docs/kiosk-setup/screenshots/05f-web-shortcut-bottom.png)

- Save ke baad **Allowed app(s)/web shortcut(s)** dabba → **Web Shortcuts** tab → **J&S Production**.
  ⚠️ "Apps" tab me **ManageEngine MDM Self Service mat chunna**, warna tablet hamari site ki jagah us app me band ho jayega.

  ![Allowed apps dropdown](docs/kiosk-setup/screenshots/05d-allowed-apps-dont-pick-agent.png)

- **Auto-Refresh Web Shortcuts after Idle Timeout: No**. Idle par refresh se cookies mit kar logout ho sakta hai aur aadha bhara form bhi mit jata hai.
- **Pause Kiosk Password:** 6–8 akshar ka, kaghaz par likh lo, sirf owner ke paas.
- **Hidden app(s)** aur **Allow clearing App Data**: **khaali** chhor do (zaroori nahi).

**5.3 Kiosk → Device Restrictions**

Screenshot me **default** values hain. Neeche table ke hisaab se badlo:

![Device Restrictions](docs/kiosk-setup/screenshots/05g-device-restrictions-defaults.png)

| Setting | Value | Kyun |
|---|---|---|
| Status Bar | **Restrict** | |
| Status Bar expansion | **Restrict** | |
| Power Button | **Allow** ⚠️ | Note ke mutabiq Samsung par Restrict karne se screen band hone ke baad **restart ke baghair on nahi hoti**. Allow me staff tablet band/restart kar sakta hai, lekin restart ke baad kiosk khud wapas lagta hai |
| Back | Allow | site ke andar pichhla page. Is se kiosk se bahar nahi ja sakte |
| Home button | **Allow** (pehla tablet) | Pause Kiosk = Home 4 dafa. Restrict kiya to shayad nikal na sako. T1 me check karo, Home se bahar na jaye to theek |
| Heads-up notifications | **Restrict** | |
| Task Manager | **Restrict** | |
| SIM Unlock | default | Wi-Fi tablet hai |
| Unlock device without passcode | default (Restrict) | |
| Display app crash dialogs | default (Restrict) | |
| Multi Window | **Restrict** | |
| Stay awake while charging | No | marzi, screen apne time par band ho |

**5.4 Kiosk → Settings**
1. **Show Kiosk Settings** ka button **ON** karo, tab list khulegi.

   ![Show Kiosk Settings off](docs/kiosk-setup/screenshots/05h-settings-toggle-off.png)

2. Values:

| Setting | Value |
|---|---|
| Wi-Fi | **Yes** (zaroor. Forum par admin Wi-Fi band kar ke khud phans gaya tha) |
| Add Wi-Fi Network | **Yes** (router ya password badle to tablet par hi naya Wi-Fi jod sako) |
| Flashlight, Location, Restart | No |
| Brightness | **Yes** |
| Screen Orientation | User Controlled |
| Screen Timeout | User Controlled (yeh checkbox nahi, sab se neeche dropdown hai) |
| "Device Settings app" (Bluetooth, Mobile Networks, Hotspot, Airplane…) | sab **No** |

![Settings list](docs/kiosk-setup/screenshots/05i-settings-list.png)

**5.5 Save → Publish**
- Neeche **Save**, phir **Publish**. Group me 0 tablets hain to koi khatra nahi.

  ![Profile published](docs/kiosk-setup/screenshots/05j-profile-published.png)

**5.6 Profile ko group se associate (zaroori, sirf Publish kaafi nahi)**

> **Confusion:** Profile ke andar **Associated Groups → Action** me sirf "Upgrade" aur "Disassociate" hain. Wahan se naya group **nahi** judta. Profiles list me bhi seedha button nahi hai.
>
> ![Associated Groups khaali](docs/kiosk-setup/screenshots/05k-associated-groups-empty.png)
> ![Action menu: Associate nahi](docs/kiosk-setup/screenshots/05l-action-menu-no-associate.png)

**Sahi raasta** (ManageEngine help "Associate Profiles to Groups"):
1. **Device Mgmt → Groups & Devices → Groups** tab.
2. **Production Tablets** ki line me **Action** column ka **"⋯"** → **Associate Profile**.
3. **Available Profiles** me **Production Kiosk** ✓ → **Select**.
4. ✅ Check: Profiles → Production Kiosk → **Associated Groups (1)**.

**Baad me yaad rakhna:**
- Profile **Modify** kar ke naya version publish karo (jaise password badla) to woh tablets par **khud nahi lagta**: **Profiles → Production Kiosk → Associated Groups → Action → Upgrade**.
- Ek group par **sirf ek** kiosk profile. Do hon to jo baad me laga wahi chalega.
- Tablet ko ek group se doosre me daalo to purane group ke profile aur apps hat jate hain.

### Step 6: QR code template
1. Upar **Enrollment**. Pehle "Getting Started" page aata hai: **Enroll devices → Corporate Owned → QR**. ⚠️ "Personal Owned → Android" nahi.

   ![Getting Started](docs/kiosk-setup/screenshots/06a-enrollment-getting-started.png)

2. **Start Now**.

   ![Start Now](docs/kiosk-setup/screenshots/06b-qr-start-now.png)

3. ⚠️ Default **"QR Manual Template"** khulta hai: *"manually assign users from Staged tab"*. Is se enroll hua tablet **Staged** me ruk jata hai aur user assign kiye baghair **kiosk nahi lagta**. Is liye naya template banao: **"+ Create New Template"**.

   ![Manual template](docs/kiosk-setup/screenshots/06c-qr-manual-template-dont-use.png)

4. Form:

| Field | Value |
|---|---|
| Template Name | **Production Tablets QR** |
| Assign User | Automatically |
| Management Type | **Full Device Management** (Workspace nahi) |
| Assign Devices | **To Single User** |
| Select User | dropdown me jo **admin email** hai, wahi (naya user mat banao) |
| Add to Device Group | **Production Tablets** |
| Set Device Name as | **khaali**. Ek hi template 10 tablets ka hai, naam baad me console me har tablet ka alag rakhna |

![Create New Template](docs/kiosk-setup/screenshots/06d-create-new-template.png)

5. **Save**. ✅ Sahi QR woh hai jis par likha ho: template **Production Tablets QR**, group **Production Tablets**, **Full Device Management**, tab **"9.0 and later"** ("6.0 to 9.0" nahi).

   ![Sahi QR](docs/kiosk-setup/screenshots/06e-production-tablets-qr.png)

**Configure Wi-Fi (optional):**
- QR me Wi-Fi daalo to tablet setup ke waqt password nahi poochta. Yeh Wi-Fi **sirf setup ke waqt ek dafa** kaam aata hai, phir tablet me save rehta hai.
- Console me baad me Wi-Fi badlo to asar **sirf naye** tablets par hota hai. Pehle se lage tablets par nahi.
- Wi-Fi badlo to **QR bhi badal jata hai**.
- Testing me skip kiya. Tablet setup ke waqt khud Wi-Fi poochta hai.
- Laptop ka Wi-Fi: SSID `PTCL FF-5G`, **WPA2-Personal** (ManageEngine me WPA/WPA2 PSK).

---

## 6. Tablet enroll (pehle SIRF EK: Camera wala)

### 6.1 Reset ke saath (asaan raasta)
1. Tablet par **Settings → Accounts and backup → Manage accounts**: Google aur Samsung, dono **remove** karo.
2. **Screen lock** (PIN / pattern) hatao.
3. **Settings → General management → Reset → Factory data reset → Reset**.
4. "Welcome / Start" screen par **6 dafa jaldi tap**, QR scanner khulega.
5. Wi-Fi jodo. `PTCL FF-5G` na dikhe to router ka 2.4 GHz network.
6. Laptop par khula **Production Tablets QR** scan karo.
7. Accept / Next karte jao (5–10 minute). Agent aur kiosk khud lagenge, hamari site khulegi.
8. **`camera`** account se login (Admin).
9. Console: **Enrollment → Devices** → naam **Camera Tablet**.

**Masle:**
- "Getting ready for work setup" ke baad "Can't set up device": Wi-Fi / hotspot / firewall check karo (ManageEngine KB "Can't Setup Device").
- Console me purani entry ho (Managed / Staged / Retired) to dobara enroll **block** hota hai. Pehle purani entry hatao.
- **(2026-11-30) Ghalti se "QR Manual Template" scan ho gaya** → tablet **Staged** me, kiosk nahi laga. Hal: Enrollment → QR Code Enrollment → **Staged Devices** → tablet → Assign User (**Local User** JnS, email wala) + group Production Tablets. Reset ki zaroorat nahi.
- **(2026-11-30) App khuli lekin CSS (design) nahi dikha** → reset ke baad tablet ka **purana WebView** (Android 9) hamari Tailwind v4 CSS nahi samajhta (Chrome 111+ chahiye). Hal: console → App Repository → Managed Google Play se **Android System WebView** aur **Google Chrome** add karo → group Production Tablets ko silent install/update. Phir tablet restart.

### 6.2 Bina reset (ADB, computer se) ← owner ka faisla 2026-11-27

**Files tayyar hain (ek dafa, sab tablets ke liye):** `D:\kiosk-adb\platform-tools\` me `adb.exe`, `MDMAndroidAgent.apk`, `makedeviceowner.bat` (andar sirf 2 command: agent install + `dpm set-device-owner`). Agent APK aur platform-tools **har 2 mahine** naye download karo (docs).

> ⚠️ **Data ke baare me (2026-11-27, manager ne kaha tablet me zaroori data hai):** bina reset bhi data **pehle laptop par backup** karo. Kiosk lagne ke baad tablet par sirf hamari app khulegi, purana data wahan se nahi khulega. Aur baad me console se **Remove Device** kiya to tablet **factory reset** ho jayega. Docs me data ke baare me koi warning nahi likhi.
>
> Samsung: ADB ke waqt tablet par **internet** hona chahiye (Knox / ELM license activation), warna enrollment wahin ruk jata hai.

(docs: https://www.manageengine.com/mobile-device-management/help/android_for_work/mdm_device_owner_provisioning_adb.html)

**Har tablet par (detail):**

**A. Backup:** zaroori data ho to USB → notification "USB for file transfer" → **File transfer** → laptop par This PC → Galaxy Tab A → Tablet → DCIM, Pictures, Download, Documents copy karo `D:\Tablet-Backup\<tablet>` me. (Camera tablet me kuch nahi tha.)

**B. Accounts hatao:** Settings → **Accounts and backup → Accounts** → har account (Google, Samsung, WhatsApp…) → **Remove account**. Samsung account apna password maangega. List me sirf "+ Add account" bache.

**C. Screen lock hatao:** Settings → **Lock screen → Screen lock type** → purana PIN/pattern → **None** → Remove. Check: screen bina PIN khule.

**D. USB debugging on:**
1. Settings → **About tablet → Software information** → **Build number** par **7 dafa** tap → "Developer mode has been turned on" (PIN maange to daalo).
2. Settings me sab se neeche naya **Developer options** → upar ka button **On** → neeche **USB debugging On** → OK.

**E. Internet + Play:** Wi-Fi on (Samsung Knox ko is waqt internet chahiye). Play Store → profile icon → Manage apps → **Update all**. Settings → About → Software information → Google Play system update bhi ho to kar lo.

**F. Laptop se jodo:**
1. USB cable laptop me lagao, tablet unlock rakho.
2. Tablet par popup **"Allow USB debugging?"** → ✓ **Always allow from this computer** → **Allow**.
3. Popup na aaye: notification → USB setting → **File transfer** chuno, ya cable dobara lagao. Phir bhi na ho to Samsung Android USB Driver install karo.

**G. Command (laptop):**
1. `D:\kiosk-adb\platform-tools` folder kholo → upar address bar me `cmd` likh kar Enter.
2. `adb devices` → serial number ke saath **device** likha aaye. "unauthorized" aaye to tablet par Allow; phir `adb kill-server`, `adb start-server`, `adb devices`.
3. `makedeviceowner.bat` → pehle "Success" (agent install), phir "**Success: Device owner set to package ...**" aana chahiye.
4. Error "**there are already some accounts on the device**" → Step B dobara (koi account reh gaya). "already several users" → Settings → Users me extra user hatao.

**H. Enroll:**
1. Tablet par **ManageEngine MDM Self Service** app khud aa jati hai → kholo → **Scan QR**.
2. Laptop par console: **Enrollment → Android → QR Code Enrollment** → template **Production Tablets QR** → QR scan.
3. Kuch minute: agent permissions / terms → Accept. Kiosk lag kar hamari site khulti hai.
4. Department account se login (Admin). Console: **Enrollment → Devices** → naam rakho (jaise Camera Tablet).
5. USB nikaal do. (Optional: Developer options band karna, kiosk me waise bhi nahi khulte.)

---

## 7. Test checklist (pehla tablet)

| # | Test | Kaise | Result |
|---|---|---|---|
| T1 | Sirf hamari app | Home, back, recent, upar se swipe try karo | ☐ |
| T2 | Settings band | Settings kholne ki koshish | ☐ |
| T3 | Doosri site nahi | App ke andar se koi aur link / site | ☐ |
| T4 | **Photo upload** | Camera account se photo le kar upload | ☐ |
| T5 | Camera test page | `https://jnsproduction.vercel.app/camera-test.html`: Test 1 aur Test 2 (deploy ke baad) | ☐ |
| T6 | Restart | Tablet restart: kiosk aur login dono rahein (~1 minute) | ☐ |
| T7 | Internet band | Wi-Fi off: lock rahe | ☐ |
| T8 | Agle din | 24 ghante baad bhi login rahe (deploy ke baad) | ☐ |
| T9 | Pause Kiosk | Home 4 dafa → password → bahar. Phir console se Resume Kiosk | ☐ |
| T10 | Ghalat password | Staff bina password bahar na ja sake | ☐ |
| T11 | **Keyboard** | Form ke neeche wale field par likho: keyboard field na chhupaye | ☐ |
| T12 | Power button | Ek dafa dabao: screen band ho aur dobara on ho | ☐ |
| T13 | Wi-Fi settings icon | Kiosk ke settings icon se Wi-Fi list khule | ☐ |

**Sab se pehle T4, T5, T11.** Fail hon to **isi tablet par** profile ko Raasta B (Multi App: Chrome + Camera + Web Content Filter) me badlo. Reset ki zaroorat nahi.

**Notes / masle:**
-

### Faisla test ke baad
- **Sab ✓:** section 8.
- **T4 / T5 ✗:** Raasta B. Kiosk **Multi App Mode** me **Chrome + Camera** (+ Gallery), aur **Web Content Filter** profile (Allowlist) me sirf apni site. Phir T1–T13 dobara.
- **Kuch aur ✗:** screenshot ke saath Claude se poochna.

---

## 8. Baaki tablets (test pass hone ke baad)

Har tablet par section 6.1 dohrao, apne account se login, console me naam rakho.

| Tablet | Enroll | Login | Naam rakha | T1 | T4 (upload wale) | T6 |
|---|---|---|---|---|---|---|
| Printing | ☐ | ☐ | ☐ | ☐ | - | ☐ |
| Transfer | ☐ | ☐ | ☐ | ☐ | - | ☐ |
| Cutting | ☐ | ☐ | ☐ | ☐ | - | ☐ |
| Receiving | ☐ | ☐ | ☐ | ☐ | - | ☐ |
| Stitching | ☐ | ☐ | ☐ | ☐ | - | ☐ |
| Finishing | ☐ | ☐ | ☐ | ☐ | - | ☐ |
| Packing | ☐ | ☐ | ☐ | ☐ | - | ☐ |
| Shipment | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Shipment Pictures | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |
| Camera | ☐ | ☐ | ☐ | ☐ | ☐ | ☐ |

---

## 9. Roz ke kaam aur wapas normal karna (owner)

**Thodi der ke liye bahar nikalna**
- Tablet par **Home 4 dafa** → Pause Kiosk Password.
- Wapas lock: console → device → **Actions → Resume Kiosk**.
- Password bhool gaye: console → device → **Device Access Recovery Key → Generate Now**.

**Kiosk hatana, tablet ManageEngine me rehne do**
- **Profiles → Production Kiosk → Associated Groups → Action → Disassociate**. Is se **group ke sab** tablets ka kiosk hat jata hai.
- Sirf ek tablet ka hatana ho to us tablet ko group se nikal do.

**Bilkul normal tablet**
- **Enrollment → Devices → tablet → Action → Remove Device**. Tablet **factory reset** hota hai, phir naye jaisa.

**Wi-Fi badla**
- Lage hue tablets: kiosk ka settings icon → Wi-Fi → naya network → password.
- Ya console se Wi-Fi profile bhejo, **purana Wi-Fi band hone se pehle**.
- Naye tablets ke liye QR ka Wi-Fi bhi badlo (QR badal jayega).

**Link badla** (apna domain liya)
- Profiles → Production Kiosk → **Modify** → URL → Save → **Publish** → Associated Groups → Action → **Upgrade**.

**Tablet kho gaya / chori**
- Administration me us department ka account **disable** (5 minute me band). Console se device **lock / remove**.

**Logout ho gaya**
- Owner us account se dobara login kare (30 din istemal na ho to hota hai).

**Staff khud in me se kuch nahi kar sakta.** Pehle kaam ke liye password chahiye, baaki ke liye console.

---

## 10. Logon ka tajurba (research 2026-11-26)

- **Ratings:** Capterra ~4.6 (800+ reviews), G2 4.5. Shuru me seekhne me waqt lagta hai.
- **Free 25 devices:** ManageEngine khud likhta hai "free in perpetuity".
- **Forum par masle (kiosk):**
  - Web kiosk me keyboard text field chhupa deta tha → T11.
  - Admin ne Wi-Fi setting band ki aur khud phans gaya → Wi-Fi hamesha allow.
  - Naye profile par screen jaldi so jati thi → Screen Timeout check karo.
  - Profile badalne ke baad change 15 ghante tak nahi pahuncha (ek report) → **Upgrade** zaroor dabao.
  - Purane versions me kiosk khud band hone ke bugs → agent updated rakho.
- **Camera:** permission **enroll se pehle** do (Step 4).

## 11. Agar ManageEngine na chale (backup)

| Option | Faida | Nuksan |
|---|---|---|
| **FreeKiosk** + Device Owner | Pakka lock | **Camera / upload nahi chalta** |
| **App pinning** (Android) | Free, foran | Restart par hat jata hai |
| Fully Kiosk Browser | Camera chalta hai | Kiosk mode paid |

---

## Sources
- ManageEngine Free: https://www.manageengine.com/mobile-device-management/free-mobile-device-management-software.html
- Android Kiosk profile: https://www.manageengine.com/mobile-device-management/help/profile_management/android/android_kiosk.html
- Associate Profiles to Groups: https://www.manageengine.com/mobile-device-management/help/profile_management/mdm_associating_profiles_to_groups.html
- Profile Management Overview: https://www.manageengine.com/mobile-device-management/help/profile_management/mdm_profile_management.html
- QR enrollment: https://www.manageengine.com/mobile-device-management/help/enrollment/mdm_android_qr_code_enrollment.html
- ADB provisioning: https://www.manageengine.com/mobile-device-management/help/android_for_work/mdm_device_owner_provisioning_adb.html
- Web shortcuts: https://www.manageengine.com/mobile-device-management/help/profile_management/android/mdm_android_webclips.html
- Web content filter: https://www.manageengine.com/mobile-device-management/help/profile_management/android/mdm_android_url_filter.html
