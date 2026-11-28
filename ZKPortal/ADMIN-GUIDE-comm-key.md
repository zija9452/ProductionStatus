# Attendance machine (MB20): set a password and check the Cloud option

This guide is for the machine's **Admin**. Only the Admin's finger, face or password can open the machine's menu.
Time needed: about 5 minutes.

## Why we are doing this

**1. Password (Comm Key):** right now the machine has no password. Anyone on the office network can connect to it
from a computer and delete all attendance records, change the machine's clock, or add and remove staff.
A password stops this. Staff punch in and out exactly as before.

**2. Cloud check:** we want attendance to reach our online production app **by itself**, as soon as someone punches,
without keeping any office PC switched on. Some machines can send their data to an online server on their own
(this is the **Cloud Server / ADMS** option). We only need to see if this machine has that option.
**Nothing is changed in this step.** We only take photos.

## Before you start
- Choose a **number of up to 6 digits** (for example 482916). This will be the machine's network password (**Comm Key**).
- **Write it on paper and keep it safe.** Do not send it on WhatsApp or in a chat.
- Make sure the ZKTeco software on the other PC is **not syncing** at this moment.

---

## Part 1: Set the Comm Key (password)

1. Press **M/OK** on the machine.
2. The Admin places their **finger or face, or enters their password**. The Main Menu opens.
3. Select **COMM.** and press **M/OK**.
4. Select **PC Connection** and press **M/OK**.
5. Select **Comm Key** and press **M/OK**.
6. Type the **number** you chose and press **OK**.
7. Press **Back (ESC)** until you are on the main screen.

✅ Done. No computer can now connect to the machine without this number.

## Part 2: Put the same number in the other PC's software (important)

If you skip this, that PC will **stop getting attendance**.

1. Open the ZKTeco software on the other PC.
2. In the **Device** list, select this machine (IP **192.168.1.81**) and click **Edit**.
3. In the **Comm Key / Password** box, type the **same number** and click **Save**.
4. Click **Connect** or **Download logs** and check that attendance still comes in.

## Part 3: Check the Cloud option (look only, do not change anything)

1. Press **M/OK**, the Admin places their finger, then open **COMM.**
2. Look for an option called **Cloud Server Setting** or **ADMS**.
3. **If it is there:** open it and take a **photo** of the screen. Do not change anything.
4. Go back, open **Ethernet** (or **Wi-Fi**) and take a **photo** of that screen too. It shows IP, Gateway and DNS.
5. **If there is no Cloud option:** take a photo of the COMM. menu list.
6. Send the photos to the software team (Zija).

---

## If something goes wrong
| Problem | Fix |
|---|---|
| "Connection failed" on the other PC | Check that the Comm Key in the software is the same number (Part 2) |
| Forgot the number | In the Admin menu go to COMM., then PC Connection, then Comm Key, enter a new number, then do Part 2 again |
| Menu does not open | Only the Admin's finger or password works. A normal user cannot open the menu |

## Security issue: please take action

Two things were found on the machine and checked. **Please act on them.**

**1. The machine has no connection password (Comm Key = 0).** This means anyone on the office network can connect to it from a computer and read every staff name and all attendance, with no password asked. They could also change or delete records and staff. This can be shown live. **Fix:** set the Comm Key (Part 1 above).

**2. Telnet (port 23) is open.** Telnet is a way into the machine's internal system, separate from attendance. When we connect to it the machine shows a system login screen ("Welcome to Linux (ZLM60) … login:"). This was only looked at; nothing was entered.

Why open Telnet matters (from security companies and government bodies, not our opinion):
- Security research on ZKTeco-based biometric machines has found Telnet left open with shared or built-in system passwords. (Kaspersky research on ZKTeco terminals; a public 2016 report on ZKTeco-based FingerTec devices.)
- Telnet sends the password across the network **in plain text**, so it can be read by others on the network.
- **CISA and the FBI** (US cyber-security bodies) advise switching Telnet off on network devices.

What to do about Telnet:
1. **Separate network (IT — most important):** put the machine on its own network (VLAN), or behind a small router with a firewall, so **only the attendance PC** can reach it. Keep it off the shared and guest Wi-Fi. Then no one else can reach Telnet at all.
2. **Ask the dealer / ZKTeco in writing:** Is Telnet on in this firmware? Is its login a shared factory default, or unique to this machine? Can Telnet be turned off? Can you supply firmware with Telnet off (and with the Cloud / ADMS option)? Give them: model MB20, serial EUF7235200042, firmware Ver 6.60 (Apr 13 2022).
3. **Do not try to log in to Telnet** yourself. Breaking into the device is not our job and can damage it or wipe its data; let the dealer handle it.
