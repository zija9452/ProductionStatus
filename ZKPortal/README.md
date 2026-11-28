# ZKTeco Attendance Portal (Local)

Local, **read-only** web portal to view users and attendance from the office ZKTeco machine, without the official ZKTeco software.

## Device details

| Item | Value |
|---|---|
| Model | ZKTeco **MB20** (platform ZLM60_TFT) |
| Serial no. | EUF7235200042 |
| Firmware | Ver 6.60 Apr 13 2022 |
| IP address | `192.168.1.81` (office Wi-Fi network `192.168.1.x`) |
| Data port | `4370` (ZKTeco protocol, not a web page) |
| Comm key (password) | `0` (none set) |
| MAC | `00-17-61-11-ef-36` (`00-17-61` = ZKTeco vendor prefix) |
| Users / records at setup | 131 users, 36,802 attendance records (27-11-2026) |

## How the device was found

1. Checked this PC: no ZKTeco software/services installed.
2. Scanned the network `192.168.1.1-254` for port `4370` (ZKTeco's port) → only `192.168.1.81` answered.
3. MAC prefix `00-17-61` confirmed the vendor is ZKTeco.
4. Checked web ports (80, 443, 8080, 8081, ...) on `.81`: **all closed**. Only `23` and `4370` are open.
   → The MB20 has **no web UI**. Its UI is the screen on the machine itself (press **M/OK**).
5. Connected with the Python library `pyzk` on port 4370 and read device info → confirmed MB20.

## Why a custom portal

- The official software (ZKBio Time.Net) download on zkteco.com requires a member login.
- Avoid "free download / cracked ZKTime.Net" sites (pirated, possibly malware).
- The attendance software currently runs on **another office PC** (not this one).
- So a small Python portal on this PC reads the data straight from the machine.

## How to run

Requirements: Python 3 + `pyzk` (one-time install):

```
python -m pip install pyzk
```

Start the portal:

```
python D:\ZKPortal\zk_portal.py
```

Then open **http://127.0.0.1:5577** in the browser. Stop with `Ctrl+C`.
After a PC restart, run the command again.

## What the portal shows

- **Attendance** (`/`): every punch with user ID, name, date and time. Filter by user and date range.
  The page shows the first 2000 rows; the CSV has all.
- **Users** (`/users`): all users (ID, name, card, admin). Click a name to see their attendance.
- **Download Excel (CSV)** button on both pages (`/attendance.csv`, `/users.csv`). Opens in Excel.
- **Refresh from machine** (`/refresh`): pulls the latest punches. Data is loaded once at start, so click this to see new data.

## Safety

- **Read-only**: only reads users and attendance. It never clears logs, deletes users or changes settings.
  (During a read the device is paused for a few seconds and then re-enabled.)
- Listens on `127.0.0.1` only, so only this PC can open it, not others on the network.
- Avoid refreshing at the exact moment the other PC's ZKTeco software is syncing. The machine handles one connection at a time.
- If the other PC's software has "clear logs after download" turned on, old records will disappear from the machine.

## Troubleshooting

| Problem | Fix |
|---|---|
| `PermissionError WinError 10013` on start | Port is blocked by Windows. Change `PORT` at the top of `zk_portal.py` (8765 was blocked, so 5577 is used). |
| "Device error" on the page | Machine off, or IP changed. Check with `ping 192.168.1.81`. If the IP changed, update `DEVICE_IP` in the script. |
| Timeout / connection refused | The other PC may be connected at that moment. Wait and click Refresh again. |
| Password error | If someone sets a comm key on the machine, put it in `COMM_KEY` in the script. |

## Settings (top of `zk_portal.py`)

```python
DEVICE_IP = "192.168.1.81"
DEVICE_PORT = 4370
COMM_KEY = 0
HOST, PORT = "127.0.0.1", 5577
```

## Future idea

Pull this attendance into the ProductionStatus app (scheduled sync into the database) so attendance can be seen next to production data.
