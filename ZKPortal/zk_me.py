import sys
from zk import ZK
# 169
USER_ID = sys.argv[1] if len(sys.argv) > 1 else "170"

conn = ZK("192.168.1.81", port=4370, timeout=20, password=0, ommit_ping=True).connect()
try:
    users = conn.get_users()      # all employees
    fps = conn.get_templates()    # all fingerprints
finally:
    conn.disconnect()

u = next((x for x in users if x.user_id == USER_ID), None)
if not u:
    print(f"No user with ID {USER_ID}")
else:
    print(f"{u.user_id}: {u.name} | role: {'Super Admin' if u.privilege == 14 else 'Normal user'}"
          f" | password: {"set" if u.password else '(none)'} | card: {u.card or '(none)'}"
          f" | fingers: {sum(1 for f in fps if f.uid == u.uid)}")
print("users with a password:", sum(1 for x in users if x.password))    # python zk_me.py