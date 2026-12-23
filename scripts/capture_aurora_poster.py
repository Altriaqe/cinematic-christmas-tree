import http.server
import socketserver
import sys
import threading
from pathlib import Path
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
OUT_PATH = ROOT / "public" / "posters" / "poster_aurora_ice.png"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def log_message(self, format, *args):
        pass


def main():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{port}/?render=1&aspect=9:16&theme=aurora-ice&hud=0"

    launch_args = [
        "--use-gl=angle",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--disable-dev-shm-usage",
        "--enable-unsafe-swiftshader",
    ]
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        browser = None
        for channel in ("chrome", "msedge", None):
            try:
                kw = {"headless": True, "args": launch_args}
                if channel:
                    kw["channel"] = channel
                browser = p.chromium.launch(**kw)
                print(f"[browser] Using channel={channel or 'bundled'}")
                break
            except Exception as e:
                print(f"[browser] channel={channel} failed: {e}")
        if browser is None:
            print("ERROR: no browser available", file=sys.stderr)
            sys.exit(1)

        page = browser.new_page(viewport={"width": 756, "height": 1344}, device_scale_factor=1)
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        page.goto(url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_function("window.__CINEMA_READY__ === true", timeout=30000)
        page.evaluate("const el = document.getElementById('hero-overlay'); if (el) el.style.display = 'none';")
        page.evaluate("window.__CINEMA_API__.setPolaroidsVisible(false); window.__CINEMA_API__.renderAt(14.6);")
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")

        OUT_PATH.parent.mkdir(parents=True, exist_ok=True)
        page.screenshot(path=str(OUT_PATH), type="png")
        browser.close()

    httpd.shutdown()
    img = Image.open(OUT_PATH).convert("RGB")
    luma = sum(ImageStat.Stat(img).mean) / 3.0
    print(f"[done] Saved {OUT_PATH} ({img.size}, mean luminance={luma:.2f})")
    if console_errors:
        print("Console errors:", console_errors[:5])
    if page_errors:
        print("Page errors:", page_errors[:5])
    if luma < 3.0:
        sys.exit(2)


if __name__ == "__main__":
    main()
