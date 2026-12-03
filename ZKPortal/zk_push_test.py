"""Option A test: can the MB20 push punches (ADMS) even without the menu?

  python zk_push_test.py read                 # show push-related settings
  python zk_push_test.py backup               # save them to push_backup_<time>.json
  python zk_push_test.py enable <ip> <port>   # turn push on, aim at <ip>:<port>
  python zk_push_test.py restore <file.json>  # put saved settings back
  python zk_push_test.py listen <port>        # log anything the machine sends

The comm key is read from ../.env.local (COMM_KEY) and never printed.
"""
import json, sys, time, pathlib, http.server
from zk import ZK, const

HERE = pathlib.Path(__file__).resolve().parent
ENV = HERE.parent / ".env.local"
DEVICE_IP, DEVICE_PORT = "192.168.1.81", 4370
KEYS = [
    "IclockSvrFun", "ICLOCKSVRURL", "IclockSvrURL", "ICLOCKSVRPort", "IclockSvrPort",
    "WebServerIP", "WebServerPort", "WebServerURL", "ServerIP", "ServerPort",
    "~IsSupportPush", "IsSupportPush", "PushOptionsFlag", "~PushProtVer", "~PushVersion",
    "ADMSFunOn", "PushFun", "EnableProxyServer", "ProxyServerIP", "ProxyServerPort",
    "GATEIPAddress", "DNS", "UseDNS", "~Platform",
]


def comm_key():
    for line in ENV.read_text(encoding="utf-8").splitlines():
        if line.strip().startswith("COMM_KEY="):
            return int(line.split("=", 1)[1].strip().strip('"').strip("'") or 0)
    return 0


def connect():
    return ZK(DEVICE_IP, port=DEVICE_PORT, timeout=10, password=comm_key(), force_udp=False).connect()


def read_opt(conn, key):
    r = conn._ZK__send_command(const.CMD_OPTIONS_RRQ, key.encode() + b"\x00", 1024)
    if not r.get("status"):
        return None
    raw = conn._ZK__data.split(b"\x00")[0].decode(errors="replace")
    if "=" not in raw:
        return None
    return raw.split("=", 1)[1]


def write_opt(conn, key, value):
    r = conn._ZK__send_command(const.CMD_OPTIONS_WRQ, f"{key}={value}".encode() + b"\x00", 1024)
    return bool(r.get("status"))


def read_all(conn):
    return {k: read_opt(conn, k) for k in KEYS}


def apply(conn, values):
    for k, v in values.items():
        print(f"  {k} = {v!r}: {'ok' if write_opt(conn, k, v) else 'REFUSED'}")
    conn._ZK__send_command(const.CMD_REFRESHOPTION)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "read"
    if cmd == "listen":
        return listen(int(sys.argv[2]))
    conn = connect()
    try:
        conn.disable_device()
        if cmd == "read":
            for k, v in read_all(conn).items():
                print(f"{k:20} {v if v is not None else '(not on this machine)'}")
        elif cmd == "backup":
            path = HERE / f"push_backup_{time.strftime('%Y%m%d-%H%M%S')}.json"
            data = {k: v for k, v in read_all(conn).items() if v is not None}
            path.write_text(json.dumps(data, indent=2))
            print("saved", path)
        elif cmd == "enable":
            ip, port = sys.argv[2], sys.argv[3]
            apply(conn, {"IclockSvrFun": "1", "ICLOCKSVRURL": ip, "IclockSvrPort": port})
            print("now:", {k: v for k, v in read_all(conn).items() if v is not None})
        elif cmd == "restore":
            data = json.loads(pathlib.Path(sys.argv[2]).read_text())
            apply(conn, {k: v for k, v in data.items() if not k.startswith("~")})
        elif cmd == "restart":
            conn.enable_device()
            conn.restart()
            print("restart sent")
            return
        conn.enable_device()
    finally:
        try:
            conn.disconnect()
        except Exception:
            pass


def listen(port):
    class H(http.server.BaseHTTPRequestHandler):
        def _log(self):
            n = int(self.headers.get("Content-Length") or 0)
            body = self.rfile.read(n).decode(errors="replace") if n else ""
            print(time.strftime("%H:%M:%S"), self.command, self.path, body[:500], flush=True)

        def _ok(self, text="OK"):
            b = text.encode()
            self.send_response(200)
            self.send_header("Content-Type", "text/plain")
            self.send_header("Content-Length", str(len(b)))
            self.end_headers()
            self.wfile.write(b)

        def do_GET(self):
            self._log()
            if self.path.startswith("/iclock/cdata"):
                sn = self.path.split("SN=")[-1].split("&")[0]
                self._ok(f"GET OPTION FROM: {sn}\nATTLOGStamp=0\nOPERLOGStamp=9999\n"
                         "ErrorDelay=30\nDelay=10\nTransTimes=00:00;14:05\n"
                         "TransInterval=1\nTransFlag=1000000000\nRealtime=1\nEncrypt=0\n")
            else:
                self._ok()

        def do_POST(self):
            self._log()
            self._ok()

        def log_message(self, *a):
            pass

    print(f"listening on 0.0.0.0:{port}, Ctrl+C to stop", flush=True)
    http.server.ThreadingHTTPServer(("0.0.0.0", port), H).serve_forever()


if __name__ == "__main__":
    main()
