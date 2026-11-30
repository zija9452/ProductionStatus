# Attendance Machine — Security Finding & Report

**Date:** 27 November 2026
**Device:** ZKTeco MB20 attendance terminal
**Reported by:** Zija Yaseen

---

## 1. What was found

While trying to pull our own attendance data onto a PC, it became clear the
attendance machine is wide open on the office network. Anyone connected to the
same network can read — and potentially change — all attendance and employee data,
with **no password required**.

### Device details

| Item | Value |
|---|---|
| Model | ZKTeco **MB20** (platform ZLM60_TFT) |
| Serial no. | EUF7235200042 |
| Firmware | Ver 6.60, Apr 13 2022 |
| IP address | `192.168.1.81` (office network `192.168.1.x`) |
| Open ports | `4370` (attendance data) |
| Comm Key (connection password) | **`0` — none set** |
| Stored data | 131 users, 36,802 attendance records |

## 2. How it was found (steps taken)

1. Checked that no ZKTeco software was installed on this PC.
2. Scanned the office network for ZKTeco's port `4370` → only `192.168.1.81` answered.
3. Confirmed the vendor from the hardware (MAC) address → ZKTeco.
4. Checked the device's ports: only `4370` is open; it has no web page.
5. Connected using a free, public library (read-only) and the device returned its full
   details and data **without asking for any password**, confirming the Comm Key is not set.

> Note: only **reading** was done. No records were changed, deleted, or cleared.

## 3. Why this is a serious risk

- **No password (Comm Key = 0):** anyone on the network can connect to the machine.
- **Public protocol + free tools:** no special software or skill is needed.
- **Not just viewing — changing too.** With this access someone could:
  - alter or delete attendance records (mark or remove someone's attendance)
  - add, change, or delete employees and their fingerprint/face data
  - change the machine's time, settings, or password
  - disable or reset the machine
  - use the machine as a foothold to reach other computers on the network
- **No trace:** the machine keeps no alert or log of this, so tampering would go unnoticed.

**Impact:** attendance records drive payroll and HR decisions. If they can be changed
silently, the data cannot be fully trusted, and employees' biometric data is exposed.

## 4. Recommended fixes (for IT / vendor)

| # | Action | Who | Priority |
|---|---|---|---|
| 1 | Set a **Comm Key** on the machine (M/OK → Comm → PC Connection → Comm Key) | IT / us | High |
| 2 | **Update the firmware** (current is Apr 2022) | ZKTeco vendor | High |
| 3 | Set an **admin** on the machine so its menu needs a password/fingerprint | IT / us | Medium |
| 4 | Put the machine on a **separate/restricted network (VLAN)**, reachable only by the attendance PC | IT | Medium |
| 5 | Keep **regular exports/backups** of attendance data | us | Medium |

Note: the Comm Key is helpful but not a strong password. Isolating the machine on the
network (step 5) is what protects it best.

## 5. Is our method of reading the data valid / safe?

Yes. Reading over port 4370 via the ZKTeco SDK / the `pyzk` library is the **official,
supported** way — ZKTeco's own software (ZKTime.Net, ZKBio) uses the same protocol internally.

- The **method** (read-only access with permission) is not the problem.
- The **risk is the machine's configuration** — no Comm Key — which existed
  before and was only discovered, not created, by this work.
- When IT sets a Comm Key, the same key goes into our tool/sync and everything keeps working,
  just securely.
- For app integration: **never store the Comm Key in the database or in code** — keep it in a
  `.env` file.

### Other valid methods

| Method | How | When it's better |
|---|---|---|
| **1. Port 4370 / SDK** (current) | `pyzk` / ZKTeco SDK reads straight from the machine | Small LAN setup — simplest. **Right for us.** |
| **2. ZKBio software + export** | Official software exports CSV/Excel, then import into the app | When a manual export is acceptable |
| **3. Push mode / ADMS** | The machine pushes data to a server over HTTP | When the machine is remote or behind a firewall |
| **4. ZKBio API / DB** | Read from an existing ZKBio Time server's API/DB | When a ZKBio server already runs |

Method 1 (current) is the right choice for our setup.

## 6. Email drafted for management

See `EMAIL-to-management.md` in this folder. Draft only — review before sending.

---

*Prepared as part of locating and safely reading our own attendance data. All checks were
read-only.*
