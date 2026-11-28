"""Local read-only portal for the ZKTeco MB20 attendance machine.

Run:  python D:\\ZKPortal\\zk_portal.py   then open http://127.0.0.1:5577
Only READS from the device (users + attendance). Never clears or writes.
Bound to 127.0.0.1 so only this PC can open it.
"""
import csv
import html
import io
import threading
from datetime import datetime
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, urlparse

from zk import ZK

DEVICE_IP = "192.168.1.81"
DEVICE_PORT = 4370
COMM_KEY = 0
HOST, PORT = "127.0.0.1", 5577

_cache = {"users": [], "att": [], "loaded": None, "error": None}
_lock = threading.Lock()


def load_from_device():
    zk = ZK(DEVICE_IP, port=DEVICE_PORT, timeout=20, password=COMM_KEY, ommit_ping=True)
    conn = zk.connect()
    try:
        conn.disable_device()  # pause punching briefly so the read is consistent
        users = conn.get_users()
        att = conn.get_attendance()
    finally:
        try:
            conn.enable_device()
        finally:
            conn.disconnect()
    names = {u.user_id: u.name for u in users}
    users_rows = sorted(
        [{"user_id": u.user_id, "name": u.name, "card": u.card, "admin": u.privilege == 14} for u in users],
        key=lambda r: (len(r["user_id"]), r["user_id"]),
    )
    att_rows = sorted(
        [{"user_id": a.user_id, "name": names.get(a.user_id, ""), "time": a.timestamp, "punch": a.punch} for a in att],
        key=lambda r: r["time"],
        reverse=True,
    )
    with _lock:
        _cache.update(users=users_rows, att=att_rows, loaded=datetime.now(), error=None)


def refresh():
    try:
        load_from_device()
    except Exception as e:  # show the error on the page instead of crashing
        with _lock:
            _cache["error"] = f"{type(e).__name__}: {e}"


def filtered(q):
    uid = q.get("user", [""])[0].strip()
    d_from = q.get("from", [""])[0]
    d_to = q.get("to", [""])[0]
    rows = _cache["att"]
    if uid:
        rows = [r for r in rows if r["user_id"] == uid]
    if d_from:
        f = datetime.fromisoformat(d_from)
        rows = [r for r in rows if r["time"] >= f]
    if d_to:
        t = datetime.fromisoformat(d_to).replace(hour=23, minute=59, second=59)
        rows = [r for r in rows if r["time"] <= t]
    return rows, uid, d_from, d_to


CSS = """
body{font-family:Segoe UI,Arial,sans-serif;margin:0;background:#f5f6f8;color:#1f2328}
header{background:#1f3a5f;color:#fff;padding:14px 24px;display:flex;gap:24px;align-items:center}
header a{color:#cfe0ff;text-decoration:none;font-weight:600}header a:hover{color:#fff}
main{padding:20px 24px}.card{background:#fff;border:1px solid #dde1e6;border-radius:8px;padding:16px;margin-bottom:16px}
table{border-collapse:collapse;width:100%;font-size:14px}th,td{padding:7px 10px;border-bottom:1px solid #eceef1;text-align:left}
th{background:#f0f2f5;position:sticky;top:0}input,select,button{padding:6px 8px;font-size:14px;margin-right:8px}
button,.btn{background:#1f3a5f;color:#fff;border:0;border-radius:5px;padding:7px 12px;cursor:pointer;text-decoration:none;font-size:14px}
.muted{color:#6a737d;font-size:13px}.err{color:#b00020}
"""


def page(title, body):
    loaded = _cache["loaded"].strftime("%d-%m-%Y %H:%M") if _cache["loaded"] else "never"
    err = f'<p class="err">Device error: {html.escape(_cache["error"])}</p>' if _cache["error"] else ""
    return f"""<!doctype html><html><head><meta charset="utf-8"><title>{title}</title><style>{CSS}</style></head>
<body><header><b>ZKTeco MB20 Portal</b><a href="/">Attendance</a><a href="/users">Users</a>
<a href="/refresh">Refresh from machine</a><span class="muted" style="color:#cfe0ff">Last loaded: {loaded}</span></header>
<main>{err}{body}</main></body></html>"""


class Handler(BaseHTTPRequestHandler):
    def _send(self, body, ctype="text/html; charset=utf-8", extra=None):
        data = body.encode("utf-8-sig" if ctype.startswith("text/csv") else "utf-8")
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        for k, v in (extra or {}).items():
            self.send_header(k, v)
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        url = urlparse(self.path)
        q = parse_qs(url.query)
        if url.path == "/refresh":
            refresh()
            self.send_response(302)
            self.send_header("Location", "/")
            self.end_headers()
            return
        if url.path == "/users":
            return self._send(self.users_page())
        if url.path == "/users.csv":
            return self.csv_out("users.csv", ["user_id", "name", "card", "admin"], _cache["users"])
        if url.path == "/attendance.csv":
            rows, *_ = filtered(q)
            out = [{**r, "time": r["time"].strftime("%Y-%m-%d %H:%M:%S")} for r in rows]
            return self.csv_out("attendance.csv", ["user_id", "name", "time", "punch"], out)
        if url.path == "/":
            return self._send(self.att_page(q))
        self.send_error(404)

    def csv_out(self, name, cols, rows):
        buf = io.StringIO()
        w = csv.DictWriter(buf, fieldnames=cols, extrasaction="ignore")
        w.writeheader()
        w.writerows(rows)
        self._send(buf.getvalue(), "text/csv; charset=utf-8", {"Content-Disposition": f'attachment; filename="{name}"'})

    def users_page(self):
        rows = "".join(
            f"<tr><td>{html.escape(u['user_id'])}</td><td><a href='/?user={html.escape(u['user_id'])}'>{html.escape(u['name'])}</a></td>"
            f"<td>{u['card'] or ''}</td><td>{'Yes' if u['admin'] else ''}</td></tr>"
            for u in _cache["users"]
        )
        return page("Users", f"""<div class="card"><b>{len(_cache['users'])} users</b>
<a class="btn" style="float:right" href="/users.csv">Download Excel (CSV)</a></div>
<div class="card"><table><tr><th>User ID</th><th>Name</th><th>Card</th><th>Admin</th></tr>{rows}</table></div>""")

    def att_page(self, q):
        rows, uid, d_from, d_to = filtered(q)
        opts = "".join(
            f"<option value='{html.escape(u['user_id'])}' {'selected' if u['user_id'] == uid else ''}>"
            f"{html.escape(u['user_id'])} - {html.escape(u['name'])}</option>"
            for u in _cache["users"]
        )
        shown = rows[:2000]
        trs = "".join(
            f"<tr><td>{html.escape(r['user_id'])}</td><td>{html.escape(r['name'])}</td>"
            f"<td>{r['time'].strftime('%d-%m-%Y')}</td><td>{r['time'].strftime('%H:%M:%S')}</td></tr>"
            for r in shown
        )
        qs = urlparse(self.path).query
        more = f"<p class='muted'>Showing first 2000 of {len(rows)}. Download CSV for all.</p>" if len(rows) > 2000 else ""
        return page("Attendance", f"""<div class="card"><form method="get">
<select name="user"><option value="">All users</option>{opts}</select>
From <input type="date" name="from" value="{html.escape(d_from)}"> To <input type="date" name="to" value="{html.escape(d_to)}">
<button>Filter</button><a class="btn" href="/attendance.csv?{html.escape(qs)}">Download Excel (CSV)</a></form>
<p class="muted">{len(rows)} records</p></div>
<div class="card">{more}<table><tr><th>User ID</th><th>Name</th><th>Date</th><th>Time</th></tr>{trs}</table></div>""")

    def log_message(self, *a):
        pass


if __name__ == "__main__":
    print(f"Loading data from {DEVICE_IP} ...")
    refresh()
    print(_cache["error"] or f"Loaded {len(_cache['users'])} users, {len(_cache['att'])} records.")
    print(f"Open http://{HOST}:{PORT}  (Ctrl+C to stop)")
    ThreadingHTTPServer((HOST, PORT), Handler).serve_forever()

