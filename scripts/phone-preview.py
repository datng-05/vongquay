"""Serve the test build only to this laptop and the specified phone for an hour."""
import subprocess
import sys
import time
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from ipaddress import IPv4Address
from pathlib import Path

root = Path(__file__).resolve().parents[1]
folder = root / "dist-phone"
host, phone = (str(IPv4Address(arg)) for arg in sys.argv[1:])
port = 4174
address = f"{host}:{port}"


class Preview(ThreadingHTTPServer):
    def verify_request(self, request, addr):
        return addr[0] in {host, phone}


class Files(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(folder), **kwargs)

    def list_directory(self, path):
        self.send_error(403)

    def send_head(self):
        if self.headers.get("Host") != address or not Path(
            self.translate_path(self.path)
        ).resolve().is_relative_to(folder):
            return self.send_error(403)
        return super().send_head()

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()


subprocess.run(
    ["node", "node_modules/vite/bin/vite.js", "build",
     "--outDir", "dist-phone"],
    cwd=root, check=True,
)
with Preview((host, port), Files) as server:
    server.timeout = 1
    end = time.monotonic() + 3600
    print(f"http://{address}/ (60 minutes)", flush=True)
    while time.monotonic() < end:
        server.handle_request()
