#!/usr/bin/env python3
"""Local preview with clean URLs and byte ranges (Safari needs ranges for video).  python3 serve.py [port]"""
import re, sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

PUBLIC = Path(__file__).parent / "public"

class Server(ThreadingHTTPServer):
    request_queue_size = 128
    daemon_threads = True

class H(SimpleHTTPRequestHandler):
    def translate_path(self, path):
        p = Path(super().translate_path(path))
        html = p.with_suffix(".html")
        return str(html) if p != PUBLIC and not p.is_file() and html.exists() else str(p)

    def do_GET(self):
        m = re.match(r"bytes=(\d+)-(\d*)$", self.headers.get("Range", ""))
        f = Path(self.translate_path(self.path))
        if not m or not f.is_file():
            return super().do_GET()
        size = f.stat().st_size
        a, b = int(m[1]), min(int(m[2] or size - 1), size - 1)
        if a >= size:
            return self.send_error(416)
        self.send_response(206)
        for k, v in {"Content-Type": self.guess_type(str(f)), "Accept-Ranges": "bytes", "Content-Range": f"bytes {a}-{b}/{size}", "Content-Length": b - a + 1}.items():
            self.send_header(k, str(v))
        self.end_headers()
        with f.open("rb") as fh:
            fh.seek(a)
            try:
                self.wfile.write(fh.read(b - a + 1))
            except (BrokenPipeError, ConnectionResetError):
                pass

    def log_message(self, *a):
        pass

port = int(sys.argv[1]) if len(sys.argv) > 1 else 4321
print(f"http://localhost:{port}/")
Server(("127.0.0.1", port), partial(H, directory=str(PUBLIC))).serve_forever()
