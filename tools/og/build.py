#!/usr/bin/env python3
"""Build share images (assets/og/*.jpg, 1200x630) for the home page, Blog page and every post.

Run from anywhere:  python3 tools/og/build.py
Needs Google Chrome (headless) and macOS `sips` for JPEG conversion.
After adding a post, rerun it and point the post's og:image at /assets/og/<slug>.jpg.
"""
import functools, glob, html, http.server, os, re, socketserver, subprocess, tempfile, threading, urllib.parse

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = os.path.join(ROOT, "assets", "og")
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


def meta(s, prop):
    m = re.search(rf'<meta property="{prop}" content="([^"]*)"', s)
    return html.unescape(m.group(1)) if m else ""


def pages():
    yield "home", {"kicker": "Engineering execution, architecture, and AI.", "title": "I'm Abhijit Borade", "dot": "1",
                   "sub": "Engineer at heart, leader by role."}
    yield "blog", {"kicker": "Blog", "title": "Blog", "sub": "Articles and notes by Abhijit Borade."}
    for path in sorted(glob.glob(os.path.join(ROOT, "blog", "*", "index.html"))):
        s = open(path, encoding="utf-8").read()
        slug = path.split(os.sep)[-2]
        date = re.search(r'<p class="post-meta"><time[^>]*>([^<]+)</time>', s).group(1)
        tags = re.findall(r'property="article:tag" content="([^"]*)"', s)
        yield slug, {"kicker": f"Blog · {date}", "title": meta(s, "og:title"), "sub": " · ".join(html.unescape(t) for t in tags)}


def main():
    os.makedirs(OUT, exist_ok=True)
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass

    handler = functools.partial(Quiet, directory=ROOT)
    with socketserver.TCPServer(("127.0.0.1", 0), handler) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        port = srv.server_address[1]
        with tempfile.TemporaryDirectory() as tmp:
            for name, params in pages():
                url = f"http://127.0.0.1:{port}/tools/og/template.html?" + urllib.parse.urlencode(params)
                png = os.path.join(tmp, f"{name}.png")
                subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                                "--window-size=1200,630", "--virtual-time-budget=6000", f"--user-data-dir={tmp}/profile",
                                f"--screenshot={png}", url], check=True, capture_output=True)
                jpg = os.path.join(OUT, f"{name}.jpg")
                subprocess.run(["sips", "-s", "format", "jpeg", "-s", "formatOptions", "85", png, "--out", jpg],
                               check=True, capture_output=True)
                print(f"assets/og/{name}.jpg  ({os.path.getsize(jpg) // 1024} KB)  {params['title']}")
        srv.shutdown()


if __name__ == "__main__":
    main()
