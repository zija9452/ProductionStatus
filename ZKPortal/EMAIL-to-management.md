# Email to Management — Attendance Machine Security Issue

> Draft. Please review and edit the names before sending. Attach or paste
> `SECURITY-REPORT.md` for the technical details.

---

**To:** [Manager / Sir], [IT In-charge]
**Subject:** Urgent: Attendance machine is unsecured on our network — needs fixing

Dear Sir,

While working on pulling our own attendance data onto a PC, I found a serious
security problem with our attendance machine (ZKTeco MB20, IP 192.168.1.81) that
I want to bring to your attention.

**The issue:** The machine has no connection password set, and an old remote-access
channel (Telnet) is left open on it. Because of this, anyone connected to our office
network can read all attendance records and employee data from the machine — and,
more seriously, could also **change or delete** attendance records, alter employee
details, or tamper with the machine's settings, without any password and without
leaving any trace.

**Why it matters:** Our attendance records are the basis for payroll and HR decisions,
and the machine also holds employees' fingerprint/face data. If these records can be
changed silently, we cannot fully trust the data.

**What I did:** Only read our own attendance data to verify the problem. I did not
change, delete, or clear anything.

**What I recommend we do (with our ZKTeco vendor and IT):**

1. Set a connection password (Comm Key) on the machine.
2. Ask the vendor to disable Telnet (port 23) and update the firmware (current firmware is from April 2022).
3. Set an admin lock on the machine's menu.
4. Put the machine on a separate/restricted part of the network, reachable only by the attendance PC.
5. Keep regular backups of attendance data.

**On your question about Telnet:** Telnet is an old remote-login channel open on the
attendance machine itself (not on our PCs). It gives full access to the machine's own
system and its data (including employees' fingerprint/face data). It does **not** directly
reveal our PCs' login passwords — those are stored on the PCs, not on the machine. However,
a machine under someone's control can be used as a base to attack other computers on our
network, so it still needs to be closed.

I have prepared a short technical report with the full details, which I can share or
forward to the vendor. Please let me know how you would like to proceed. I think this
should be fixed soon.

Thank you,
Zija Yaseen
