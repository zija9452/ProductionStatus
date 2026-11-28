---
id: 1036
title: Review pasted firewall advice
stage: general
date: 2026-11-28
surface: agent
model: claude-opus-5-5
feature: none
branch: main
user: Zija Yaseen
command: none
labels: ["zkteco", "security", "network", "telnet"]
links:
  spec: null
  ticket: null
  adr: null
  pr: null
files:
 - none
tests:
 - none
---

## Prompt

If the MB20’s IP address is not fixed (meaning DHCP is turned on and the IP can change), an IP-based firewall rule will break as soon as the router assigns a new IP to the machine.
You can solve this in three ways, depending on your router's features:

1. Use a DHCP Reservation (Best for Standard Routers)

Instead of setting a static IP on the attendance machine itself, bind the MB20's MAC address (hardware ID) to a specific IP inside your router.
• Find the MAC Address: On the MB20, press M/OK > System Info > Device Info (or Comm. > Ethernet) to see its 12-character MAC address (e.g., 00:17:61:XX:XX:XX).
• Bind It on the Router: Log into your router, go to DHCP > Address Reservation (or Static Lease), and assign that MAC address to a fixed IP (e.g., 192.168.1.201).
• Now the IP will never change, even if the MB20 reboots or resets.

2. Block Port 23 Across Your Entire Local Network (Easiest)

Because Telnet is an obsolete, insecure protocol that no modern office device needs, you do not have to target a single IP address at all.
• Create a single firewall rule that blocks TCP Port 23 from Any Source to Any Destination (or your entire LAN subnet, e.g., 192.168.1.0/24).
• This protects the MB20 regardless of what IP address it receives, and also protects any other smart devices, printers, or cameras on your network.

3. Filter by MAC Address (Enterprise Firewalls)

If you use a business firewall (such as FortiGate, Sophos, or MikroTik), you can create a firewall rule based directly on the MB20's MAC address instead of its IP address:
• MikroTik: In IP > Firewall > Filter Rules, open the Advanced tab and enter the MB20's MAC address in Src. MAC Address (or use a Bridge Filter for destination MAC).
• FortiGate / Sophos: Add a new MAC Address object under Addresses / Hosts, enter the MB20's MAC, and select that object as the destination in your Port 23 block rule.
If you'd like, tell me:
• Which router or firewall brand you are using so I can point you to the exact DHCP Reservation or subnet block menu
• Whether you want steps to turn off Telnet permanently inside the MB20's Linux system (for advanced admins)

## Response snapshot

Reviewed the pasted advice against what was read from the machine. The IP is already fixed (192.168.1.81, DHCP = 0), so a DHCP reservation is not needed. IT should only keep .81 out of the router's DHCP pool. The MAC is already known (00-17-61-11-ef-36). Option 2 will not work on our flat network: same-subnet traffic is switched and never passes the router's firewall, so office PCs could still reach port 23. Option 3 has the same limit, except a MikroTik bridge filter. The real fix is to put the machine on its own segment (VLAN, or a small router in front that forwards only TCP/UDP 4370, not 23; the small router's WAN can take .81 so the other PC's software needs no change). In both cases the machine needs a gateway (now 0.0.0.0), or it cannot answer the attendance PC. Advised not to change Telnet inside the machine's Linux (needs root, can brick it; the dealer's job). Also told the owner the earlier detailed Telnet-harms rewrite was not done, and that the Word file is open with unsaved changes and was not touched.

## Outcome

- ✅ Impact: owner can tell IT which advice works and which gives false safety
- 🧪 Tests: none (facts from earlier device reads)
- 📁 Files: none
- 🔁 Next prompts: router/firewall model for exact steps; save Word file
- 🧠 Reflection: same-LAN traffic bypasses the router firewall; the key correction
