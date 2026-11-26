# Production tablets: kiosk plan aur step-by-step testing (2026-11-26)

**Maqsad:** har production department ka apna tablet hai, jis par sirf hamari app chale. Staff na koi aur app khol sake, na settings, na home ya back se bahar ja sake. Login Admin karke dega, staff ko password nahi milega.

**Faisla (owner 2026-11-26):** **ManageEngine MDM Free**, aur us me **Single Web App kiosk** (Raasta A). Agar photo upload na chale to Raasta B: Multi-app (Chrome + Camera) aur Web Content Filter.

PHRs: 0807–0825 (`history/prompts/general/`).

---

## 1. Kaunsa tablet kis account ka

| Tablet | Account (username) | Photo upload? | Kiosk |
|---|---|---|---|
| Printing | `printing` | Nahi | ManageEngine |
| Transfer | `transfer` | Nahi | ManageEngine |
| Cutting | `cutting` | Nahi | ManageEngine |
| Receiving | `receiving` | Nahi | ManageEngine |
| Stitching | `stitching` | Nahi | ManageEngine |
| Finishing | `finishing` | Nahi | ManageEngine |
| Packing | `packing` | Nahi | ManageEngine |
| Shipment | `shipment` | **Haan** | ManageEngine |
| Shipment Pictures | `shipment.pictures` | **Haan** | ManageEngine |
| Camera (photographer) | `camera` | **Haan** | ManageEngine |

Designers (mockup / filing) **PC par** kaam karte hain, un par koi kiosk nahi.

Kul 10 tablets hain. ManageEngine Free 25 tak free hai.

---

## 2. App ki taraf se jo ho chuka (code, commit / deploy baaki)

- [x] App install ho sakti hai (PWA): `src/app/manifest.ts`, icons `public/icons/`. Start page `/app`: staff apne role ke page par jata hai, login na ho to staff login.
- [x] Upar aur neeche ki bar par koi rang nahi (`theme_color` hata diya).
- [x] iPhone / iPad: home-screen icon aur full screen (`src/app/layout.tsx`).
- [x] Session **30 din**, aur use hota rahe to roz aage badhta hai (staff + customer): `src/lib/auth/auth.ts`, `src/lib/domain/auth-rules.ts`.
- [x] Camera test page: `public/camera-test.html`, koi data nahi bhejta.
- [ ] **Commit + deploy** (live HTTPS site par hona zaroori hai).
- [ ] Deploy ke baad sab department accounts se **dobara login** (purane 12 ghante wale sessions khatam karne ke liye).

---

## 3. Tayyari (shuru karne se pehle)

- [ ] Tablet **Android 9+** ho, aur **Google certified** (Play Store → Settings → Play Protect certification → "Device is certified").
- [ ] Wi-Fi ka naam aur password.
- [ ] Company ka ek **Gmail** (Managed Google Play ke liye).
- [ ] Live site ka URL: `https://<site>/app`
- [ ] **Pause Kiosk Password** soch kar kahin mehfooz likh lo (sirf owner ke paas).
- [ ] ⚠️ Tablet **factory reset** hoga, us me zaroori data na ho.

---

## 4. ManageEngine setup (console par, ek dafa)

### Step 1: Account
- [ ] https://www.manageengine.com/mobile-device-management/free-mobile-device-management-software.html → **Sign up Cloud**.
- Pehle 30 din ka trial hai (bina limit), phir Free (25 devices tak hamesha, sab features, sirf 1 admin).

### Step 2: Android Enterprise / Managed Google Play
- [ ] Console me Android Enterprise setup karo aur company Gmail jodo.
- Note: exact menu docs me nahi mila. Screen ka screenshot le kar Claude se poochna.

### Step 3: Group
- [ ] **Groups & Devices** me group: **"Production Tablets"**.

### Step 4: Self Service app ko camera permission (photo ke liye)
- [ ] **Device Mgmt → App Repository → "ManageEngine MDM Self Service" → Permissions → Camera** allow karo, aur group ko distribute karo.

### Step 5: Kiosk profile
**Device Mgmt → Profiles → Android → naya profile "Production Kiosk" → Kiosk**
- [ ] Kiosk type: **Single Web App**, URL `https://<site>/app`
- [ ] Browser: **Browser with restricted access**
- [ ] **"Refresh browser if idle" → OFF** (warna cookies mit kar logout ho jayega)
- [ ] **Pause Kiosk Password** set karo
- [ ] Device Restrictions → restrict: **Status Bar, Status Bar expansion, Task Manager, Home Button, Power Button**
- [ ] Custom Settings App → allow sirf: **Wi-Fi, Brightness, Screen Timeout**
- [ ] **Save → Publish**
- [ ] Profile ko **"Production Tablets" group se Associate** karo (sirf Publish kaafi nahi)
- ⚠️ Kiosk ke saath doosre profiles bina zaroorat mat jodo.

### Step 6: QR code
**Enrollment → Android → QR Code Enrollment → New Template**
- [ ] Management type: **Full Device Management**
- [ ] Assign User: **automatic**, Device Group: **Production Tablets**
- [ ] Wi-Fi QR me daal do (optional)

---

## 5. Testing: pehle SIRF EK tablet (Camera wala)

### Step 7: Tablet enroll
- [ ] Factory reset
- [ ] Welcome screen par **6 dafa tap** → QR scan → Wi-Fi
- [ ] Enroll hone do (kuch minute), kiosk khud lagega
- [ ] App me **`camera`** account se login (Admin kare)
- [ ] Console me naam rakho: "Camera Tablet"

### Step 7 (bina reset): ADB / computer se
Purane tablet ka data rakhna ho to reset ki jagah yeh tareeqa
(docs: https://www.manageengine.com/mobile-device-management/help/android_for_work/mdm_device_owner_provisioning_adb.html):
- [ ] Tablet par: Settings → Accounts → **sab accounts remove** (Google, Samsung waghera). **Screen lock / PIN bhi hatao.**
- [ ] About → **Build number par 7 dafa tap** → Developer options → **USB debugging On**.
- [ ] Computer par 3 cheezen ek folder me: **Platform Tools** (developer.android.com/tools/releases/platform-tools), ManageEngine ki **Device Provisioning zip** (ADB docs page ka link), aur **MDMAndroidAgent.apk** (https://mdmdatabase.manageengine.com/latest/MDMAndroidAgent.apk).
- [ ] Zip kholo. `MDMAndroidAgent.apk` aur `makedeviceowner.bat` **platform-tools** folder me daalo.
- [ ] USB lagao, tablet par **Allow** dabao. platform-tools folder me cmd kholo → `makedeviceowner.bat` → success message.
- [ ] Tablet par Play Store update karo → **ManageEngine MDM Self Service** app kholo → **Scan QR** → console ka QR (Step 6).
- [ ] Phir wapas Step 7 ke login aur naam wale steps.
- Masla: "device unauthorized" → `adb kill-server`, `adb start-server`, `adb devices`, phir tablet par Allow.

### Step 8: Test checklist

| # | Test | Kaise | Result |
|---|---|---|---|
| T1 | Sirf hamari app | Home, back, recent, upar se swipe try karo | ☐ |
| T2 | Settings band | Settings kholne ki koshish | ☐ |
| T3 | Doosri site nahi | App ke andar se koi aur link / site | ☐ |
| T4 | **Photo upload** | Camera account se photo le kar upload | ☐ |
| T5 | Camera test page | `https://<site>/camera-test.html`: Test 1 aur Test 2 | ☐ |
| T6 | Restart | Tablet restart: kiosk aur login dono rahein (kiosk lagne me ~1 minute) | ☐ |
| T7 | Internet band | Wi-Fi off: lock rahe | ☐ |
| T8 | Agle din | 24 ghante baad bhi login rahe | ☐ |
| T9 | Pause Kiosk | Home 4 dafa → password → bahar; phir console se Resume Kiosk | ☐ |
| T10 | Ghalat password | Staff bina password bahar na ja sake | ☐ |
| T11 | **Keyboard** | Kisi form me neeche wale field par likho: keyboard field ko na chhupaye (forum par yeh masla report hua hai) | ☐ |

**Sab se pehle T4, T5 aur T11 karo** (photo aur keyboard). Yahi do cheezen risky hain. Fail hon to baaki test kiye baghair
**isi tablet par** kiosk type Raasta B (Chrome + Camera) me badal kar dobara T4, T5, T11 karo. Reset ki zaroorat nahi, sirf profile badalna hai.

**Notes / masle:**
-

### Faisla test ke baad
- **Sab ✓:** neeche Step 9.
- **T4 / T5 ✗ (photo nahi chali):** Raasta B. Kiosk type **Multi-app** me **Chrome + Camera** (+ Gallery), aur ek **Web Content Filter** profile (Allowlist) me sirf apni site. Phir T1–T10 dobara.
- **Kuch aur ✗:** screenshot ke saath Claude se poochna.

---

## 6. Baaki tablets (test pass hone ke baad)

### Step 9: har tablet par Step 7 dohrao, apne account se

| Tablet | Enroll | Login | T1 | T4 (sirf upload wale) | T6 |
|---|---|---|---|---|---|
| Printing | ☐ | ☐ | ☐ | - | ☐ |
| Transfer | ☐ | ☐ | ☐ | - | ☐ |
| Cutting | ☐ | ☐ | ☐ | - | ☐ |
| Receiving | ☐ | ☐ | ☐ | - | ☐ |
| Stitching | ☐ | ☐ | ☐ | - | ☐ |
| Finishing | ☐ | ☐ | ☐ | - | ☐ |
| Packing | ☐ | ☐ | ☐ | - | ☐ |
| Shipment | ☐ | ☐ | ☐ | ☐ | ☐ |
| Shipment Pictures | ☐ | ☐ | ☐ | ☐ | ☐ |
| Camera | ☐ | ☐ | ☐ | ☐ | ☐ |

---

## 7. Roz ke kaam (owner)

- **Kiosk se nikalna:** Home button 4 dafa → Pause Kiosk Password.
- **Password bhool gaye:** console → device → **Device Access Recovery Key → Generate Now → Pause Kiosk**.
- **Wapas lock:** console → device → **Actions → Resume Kiosk**.
- **Tablet kho gaya / chori:** Administration me us department ka account **disable** (5 minute me band). Console se device **lock / remove**.
- **Kiosk hamesha ke liye hatana:** Device Mgmt → Profiles → **disassociate**, ya Enrollment → Devices → Action → **Remove Device**.
- **Logout ho gaya:** owner us account se dobara login kare (30 din use na ho to hota hai).

---

## 8. Logon ka tajurba (research 2026-11-26)

- **Ratings achhi hain:** Capterra ~4.6 (800+ reviews), G2 4.5. Shuru me seekhne me thoda waqt lagta hai.
- **Free 25 devices** ManageEngine khud likhta hai: "free in perpetuity", trial nahi.
- **Forum par report hue masle (kiosk):**
  - Web kiosk me **keyboard text field ko chhupa deta tha** → T11.
  - Back, volume aur power sab band kiye aur Wi-Fi setting allow nahi ki → admin **khud phans gaya** → Wi-Fi setting hamesha allow rakho, Pause Kiosk Password zaroor rakho.
  - Naye group / profile par screen jaldi so jati thi → Screen Timeout setting check karo.
  - Purane versions me kiosk khud band ho jane ke bugs, jo release notes me fix hue → agent app updated rakho.
- **Camera:** docs kehte hain ke kiosk lagne **se pehle** camera permission di ho, warna device dobara provision karna pad sakta hai. Is liye Step 4 (camera permission) **Step 7 (enroll) se pehle** karo. Restricted browser me upload ke kisi user ki success ya failure report nahi mili, is liye T4 sab se pehle.
- **YouTube:** search me ManageEngine Android kiosk ki koi khaas video nahi mili. ManageEngine ki apni written guide aur PDF hain.

## 9. Agar ManageEngine na chale (backup)

| Option | Faida | Nuksan |
|---|---|---|
| **FreeKiosk** (free, open source) + Device Owner | Pakka lock, restart ke baad bhi | **Camera / upload nahi chalta**: sirf non-upload tablets ke liye |
| **App pinning** (Android built-in) | Free, foran | Restart par hat jata hai, PIN share hota hai |
| Fully Kiosk Browser | Camera chalta hai | Kiosk mode paid |

---

## Sources
- ManageEngine Free: https://www.manageengine.com/mobile-device-management/free-mobile-device-management-software.html
- Kiosk for Android: https://www.manageengine.com/mobile-device-management/how-to/kiosk-for-android.html
- Android Kiosk profile: https://www.manageengine.com/mobile-device-management/help/profile_management/android/android_kiosk.html
- QR enrollment: https://www.manageengine.com/mobile-device-management/help/enrollment/mdm_android_qr_code_enrollment.html
- Web shortcuts: https://www.manageengine.com/mobile-device-management/help/profile_management/android/mdm_android_webclips.html
- Web content filter: https://www.manageengine.com/mobile-device-management/help/profile_management/android/mdm_android_url_filter.html
