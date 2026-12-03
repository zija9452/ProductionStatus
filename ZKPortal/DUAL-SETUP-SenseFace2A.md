# New attendance machine: dual setup (our app + office software)

Machine: **ZKTeco SenseFace 2A**. Office software: **ZKBio Time.Net 3.4** (confirm with the dealer).
Decided 2026-12-03. Status: **plan, not yet tested on the real machine.**

## How it works

```
Machine ──(ADMS / Cloud Server push, internet, HTTPS)──→ Our app (Vercel) → Neon + Firestore signal
   ↑
   └──(office LAN, port 4370)── Office PC: ZKBio Time.Net (reads punches, adds/deletes users)
```

| Rule | How this setup meets it |
|---|---|
| Office PC will not always be on | The machine keeps punches in memory; the PC software reads them when it is on. Our app gets them by push, PC or not. |
| Our server never keeps asking | The machine pushes to us. We never poll. |
| Office software keeps full control | ZKBio Time.Net talks to the machine directly over the LAN (users, faces, settings). |

## What is confirmed and what is not

| Point | Status |
|---|---|
| SenseFace 2A has ADMS / Cloud Server and TA push | ✅ ZKTeco product page |
| SenseFace 2A has PC Connection on TCP port 4370 + Comm Key | ✅ SenseFace 2A user manual (COMM. → PC Connection) |
| Both work **at the same time** | ⚠️ Not in ZKTeco documents. Community reports say yes. **Test at installation.** |
| Flyer's "ZKBioTime 3.4" is ZKBio Time.Net 3.4 (desktop, LAN pull) | ⚠️ Likely (ZKTeco lists ZKBio Time.Net 3.4.3.7). **Ask the dealer.** Web ZKBioTime 8/9 cannot pull over 4370. |
| Machine's HTTPS works with Vercel | ⚠️ Test at installation. |

## Replacing the MB20 (decided 2026-12-03)

The SenseFace 2A replaces the MB20 in the same place.
1. Before removing the MB20: download all its punches and the user list (ZKBio Time.Net or USB) and keep a backup.
2. Keep the **same user IDs** on the new machine (our app links people by ID).
3. Re-enrol faces on the new machine (different face technology); re-enrol fingerprints too unless the dealer confirms they transfer.
4. The new machine can take the MB20's IP `192.168.1.81` once the MB20 is off the network.

## Ask the dealer before buying

1. Is the software **ZKBio Time.Net 3.4** (Windows desktop version)?
2. Will the SenseFace 2A work with it **over LAN (port 4370) while Cloud Server / ADMS points to another address**?
3. Please set the machine to **TA push**, not AC push.

## Machine settings on installation day

| Menu | Setting | Value |
|---|---|---|
| Push protocol | AC / TA push | **TA push** |
| COMM. → Ethernet | IP / mask / gateway / DNS | Office values (gateway and DNS must be real, not 0.0.0.0) |
| COMM. → PC Connection | Comm Key | **Set a number** (up to 6 digits); put the same number in ZKBio Time.Net. Do not leave it 0 (see `SECURITY-REPORT.md`). |
| COMM. → Cloud Server Settings | Server address | `jnsproduction.vercel.app` (no `https://`, no path; Enable Domain Name = On). Only after `/iclock` is built and deployed. |
| COMM. → Cloud Server Settings | Port | **443** |
| COMM. → Cloud Server Settings | HTTPS | **On** (Vercel only accepts HTTPS; plain HTTP is redirected) |
| COMM. → Cloud Server Settings | Proxy | Off |

Take a photo of every screen before changing it.

## Test on installation day (in this order)

1. Dealer sets up ZKBio Time.Net over LAN **first**, without the Cloud Server. Check: machine connects, punches download, add a test user, delete it.
2. Then enter our Cloud Server settings.
3. One person punches. Check: the punch reaches **our app** within a minute.
4. In ZKBio Time.Net: download punches again, add a test user, delete it. Check: all still work.
5. Switch the office PC off, punch, switch it on. Check: our app got the punch at once; ZKBio Time.Net gets it after the PC is back.

**If step 3 fails:** check gateway/DNS and HTTPS/port, send photos.
**If step 4 fails:** clear the Cloud Server address (office software works as before) and use the fallback.

## Fallback: relay

If the machine cannot do both at once: the machine pushes only to our app, our app passes every request
unchanged to the office software and passes its reply back (keeps all its features). Needs web ZKBioTime
and a way for our app to reach it (tunnel to the office PC, or a cloud server).

## Our app's side (to build)

- Route `/iclock/cdata` (and `/iclock/getrequest`) on Vercel, speaking the ZKTeco push (iclock) protocol.
- Save only real punches in Neon and write a Firestore signal.
- Answer the machine's ~30-second check-ins **without touching Neon**, so Neon can sleep (free tier).
- Comm Key is never stored in code or the database.
