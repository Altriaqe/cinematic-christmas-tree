import http.server
import io
import socketserver
import threading
from pathlib import Path
from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST = ROOT / "dist"


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST), **kwargs)

    def log_message(self, format, *args):
        pass


def main():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

    with sync_playwright() as p:
        b = p.chromium.launch(
            headless=True,
            channel="chrome",
            args=["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"],
        )
        pg = b.new_page(viewport={"width": 720, "height": 1280})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{port}/butterfly.html?render=1&mode=parallax&palette=ice-dream&to=To%20You", wait_until="domcontentloaded")
        pg.wait_for_function("window.__BUTTERFLY_READY__ === true", timeout=30000)

        g = Image.new("RGB", (720, 1280), (3, 7, 18))
        for i, t in enumerate([0.6, 5.2, 8.2, 11.8]):
            pg.evaluate(f"window.__BUTTERFLY_API__.renderAt({t});")
            pg.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            im = Image.open(io.BytesIO(pg.screenshot(type="png"))).convert("RGB")
            g.paste(im.resize((360, 640), Image.Resampling.LANCZOS), ((i % 2) * 360, (i // 2) * 640))
        g.save(ROOT / "output" / "butterfly_preview_parallax.png")
        luma_p = sum(ImageStat.Stat(g).mean) / 3.0

        # Also preview 叮叮猫 6-wing hinged aurora-pink mode!
        pg.evaluate("window.__BUTTERFLY_API__.setMode('hinged'); window.__BUTTERFLY_API__.setPalette('aurora-pink'); window.__BUTTERFLY_API__.renderAt(1.8);")
        pg.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        im_h = Image.open(io.BytesIO(pg.screenshot(type="png"))).convert("RGB")
        im_h.save(ROOT / "output" / "butterfly_preview_hinged.png")
        luma_h = sum(ImageStat.Stat(im_h).mean) / 3.0

        b.close()
    httpd.shutdown()
    print(f"OK | errs={errs} | parallax_luma={luma_p:.2f} | hinged_luma={luma_h:.2f}")


if __name__ == "__main__":
    main()
