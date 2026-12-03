# Attendance machine (MB20): connect it to the app (Cloud / ADMS)

For the machine's **Admin**. One visit to the machine. About 10 minutes.
**Do not start until the software team says the app is ready** and has filled in the server address below.

## Numbers you need (already checked on the office network)

| Setting | Value |
|---|---|
| IP address | `192.168.1.81` (do not change) |
| Subnet mask | `255.255.255.0` |
| Gateway | `192.168.1.1` |
| DNS | `192.168.1.1` |
| Server address | `______________________` (the software team fills this in) |
| Server port | `80` |
| HTTPS / SSL | Off (if the option exists) |
| Proxy | Off |

Take your phone. Take a **photo of every screen before you change it**, so it can be put back.

---

## Step 1: Check that the Cloud option exists

1. Press **M/OK**. The Admin scans their finger or face, or enters the password.
2. Open **COMM.**
3. Look for **Cloud Server Setting** (it may be called **ADMS**).

- **It is not there:** take a photo of the COMM. list. **Stop here.** Change nothing. Send the photo to the software team.
- **It is there:** go on to Step 2.

## Step 2: Give the machine the way to the internet (Ethernet or Wi-Fi)

1. In **COMM.**, open **Ethernet**. (If the machine uses Wi-Fi, open **Wireless Network**, then the connected network, then **Advanced**.)
2. Take a photo.
3. **IP address:** leave `192.168.1.81`.
4. **Subnet mask:** `255.255.255.0`
5. **Gateway:** `192.168.1.1`
6. **DNS:** `192.168.1.1`
7. Press **OK** to save, then **Back**.

## Step 3: Enter the app's address

1. In **COMM.**, open **Cloud Server Setting**.
2. Take a photo.
3. **Enable Domain Name** (if this option exists): **On**.
4. **Server Address:** the address from the table above.
5. **Server Port:** `80`
6. **Enable Proxy Server:** **Off**.
7. **HTTPS** (if this option exists): **Off**.
8. Press **OK** to save, then **Back** to the main screen.

## Step 4: Check that it works

1. Wait 1 minute. On the main screen, look for a **small cloud or server icon** at the top.
   It should not have a red cross.
2. Ask one person to **punch in**.
3. Tell the software team the **time of the punch**. They will check that it reached the app.

---

## If something goes wrong

| Problem | Fix |
|---|---|
| Icon has a red cross or is missing | Check Step 2 (Gateway and DNS) and Step 3 (address and port). Send photos of both screens. |
| Staff can no longer punch | They can. Punching does not depend on the internet; punches are kept and sent later. |
| Want to undo everything | In Cloud Server Setting, delete the Server Address. In Ethernet, put Gateway and DNS back to `0.0.0.0`. |
| Other PC's ZKTeco software stops working | It should not. If it does, tell the software team. |
