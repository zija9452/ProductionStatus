# Production tablets kiosk: fresh start guide (2026-11-30)

The old ManageEngine account was deleted. This is the full setup again, in order, with the lessons from 2026-11-30 included.
Screenshots and extra detail for each step: `TABLET_KIOSK_PLAN.md` (sections 5 and 6.2).

**Live link for the kiosk:** `https://jnsproduction.vercel.app/app`

---

## Part A: ManageEngine console (laptop, about 45 minutes)

### A1. New account
1. Open https://www.manageengine.com/mobile-device-management/free-mobile-device-management-software.html
2. **Sign up** → when asked **Enterprise** or **Managed Service Providers (MSPs)**, choose **Enterprise** (we manage our own tablets; MSP is for IT companies that manage other companies' devices) → choose **Cloud**.
3. Use the company Gmail. Company: **J&S Sportswear**. Verify the email.
4. You land in the console: `mdm.manageengine.com`.

### A2. Managed Google Play
1. **Device Mgmt → App Repository → Managed Google Play** → Configure / Sign in.
2. Sign in with the company Gmail.
3. Google says "looks like a personal email address" → **Sign up for Android Enterprise only**. Do NOT press "Use a different email".
4. Company name **J&S Sportswear** → accept → back to ManageEngine.
5. Done when you see **Domain Name** and **Admin account**.
6. If Google says the Gmail is already registered (old account): play.google.com/work → Admin settings → delete the old organization, or use another Gmail.

### A3. Group
1. **Device Mgmt → Groups & Devices → Create Group**.
2. Name **Production Tablets**, Type **Static**, add no device → **Create Group**.

### A4. Apps (add 3 apps, send them to the group)
**Add:** App Repository → Managed Google Play → **+ Add Apps → Play Store App** → search → **Select / Approve** → "Keep approved" → close the window → **Sync Apps**.

| App | Search for | Note |
|---|---|---|
| ManageEngine MDM Self Service | `ManageEngine MDM` | developer ManageEngine |
| Google Chrome | `Google Chrome` | Google LLC |
| Android System WebView | `com.google.android.webview` | Google LLC. NOT Dev, Beta or Canary |

**Send to group (each app):** App → **Distribute** → click **Production Tablets** → Next → **Silent installation**, **Download Immediately**, ✓ Restrict uninstall, Notify empty → **Distribute Apps**.

**Camera (MDM Self Service only):** app page → **Permissions** → Camera **Allow**, Photos and Videos **Allow** → Save. Do this BEFORE any tablet is enrolled.

### A5. Kiosk profile
1. **Device Mgmt → Profiles → Create Profile → Android**. Name **Production Kiosk**, Type **MDM Profile** → Continue.
2. The **Passcode** page opens first: do NOT press Save there. Click **Kiosk** in the left list.
3. **General Settings:**
   - Configure: **Single App Mode**.
   - **+ Add web shortcut(s)**: name and display name **J&S Production**, URL `https://jnsproduction.vercel.app/app`, Open in **MDM Secure Browser**, Refresh **Refresh button**, Site Permission **Yes**, Copy/Paste Yes, Full Screen **Yes**, Desktop Site No, Clear Cookies **Restrict**, Clear Cache Restrict, Orientation User Controlled.
   - Allowed app(s)/web shortcut(s) → **Web Shortcuts** tab → **J&S Production**. Do NOT pick MDM Self Service in the Apps tab.
   - Auto-Refresh after Idle: **No**.
   - **Pause Kiosk Password:** new, 6–8 characters, on paper only.
4. **Device Restrictions:** Status Bar **Restrict**, Status Bar expansion **Restrict**, Power Button **Allow**, Back Allow, Home **Allow**, Heads-up **Restrict**, Task Manager **Restrict**, Multi Window **Restrict**, others default.
5. **Settings:** Show Kiosk Settings **ON** → Wi-Fi **Yes**, Add Wi-Fi Network **Yes**, Brightness **Yes**, Orientation and Screen Timeout User Controlled, everything else **No**.
6. **Save → Publish**.
7. **Link to the group** (not from the profile page): **Groups & Devices → Groups** → Production Tablets → **⋯ → Associate Profile** → Production Kiosk → Select.
8. Check: Profiles → Production Kiosk → **Associated Groups (1)**.

### A6. QR template
1. **Enrollment → Android → QR Code Enrollment → + Create New Template**. Do NOT use "QR Manual Template".
2. Name **Production Tablets QR**, Assign User Automatically, **Full Device Management**, **To Single User** (the admin email, Local User), group **Production Tablets**, device name empty → **Save**.
3. Correct QR shows: template Production Tablets QR, group Production Tablets, Full Device Management, tab **9.0 and later**.

---

## Part B: tablet by ADB, WITHOUT reset (about 20 minutes per tablet)

No reset, so the tablet keeps its updated Chrome and WebView (a reset brings back the old 2020 engine 87, and our app then shows no design).

1. **Updated?** Play Store → Update all. Settings → Developer options → **WebView implementation**: version must be **111 or higher**.
2. **Backup** any needed data (USB → File transfer).
3. **Remove all accounts:** Settings → Accounts and backup → Manage accounts → remove Google, Samsung, every one.
4. **Remove screen lock:** Settings → Lock screen → Screen lock type → **None**.
5. **USB debugging:** About tablet → Software information → tap Build number 7 times → Developer options → **USB debugging On**.
6. **Wi-Fi on** (Samsung needs internet for ELM license activation).
7. **Cable to laptop** → on tablet "Allow USB debugging?" → ✓ Always allow → Allow.
8. **Laptop:** open `D:\ProductionStatus\kiosk-adb\platform-tools` → type `cmd` in the address bar → Enter →
   - `adb devices` → must show the serial and **device**.
   - `makedeviceowner.bat` → "Success", then "**Success: Device owner set to package ...**".
   - Error "already some accounts" → step 3 again.
9. On the tablet, open **ManageEngine MDM Self Service** → **Scan QR** → scan **Production Tablets QR** on the laptop.
10. Accept / Allow everything. Kiosk locks and our app opens.
11. Log in with the department account (e.g. `camera`). Console → rename the device (e.g. **Camera Tablet**).

---

## Part C: tests (first tablet)
1. **Design shows** in the kiosk (colours, layout).
2. **Photo upload** with the camera account.
3. **Keyboard** does not hide the field.
4. Home, back, recent: cannot leave the app.
5. Restart: kiosk and login stay.
6. Home 4 times + password: kiosk pauses. Console → device → Actions → **Resume Kiosk** locks again.

All good → repeat Part B for the other tablets.

---

## Remember
- Never scan "QR Manual Template". If it happens: Enrollment → QR Code Enrollment → **Staged Devices** → assign Local User + group.
- A changed profile reaches tablets only after **Associated Groups → Action → Upgrade**.
- Do not factory reset a kiosk tablet unless needed. After a reset, update Chrome + WebView before the kiosk is useful.
- Unlock for a while: Home 4 times + password. Forgot it: device → **Device Access Recovery Key**.
