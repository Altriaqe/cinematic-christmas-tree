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
    launch_args = ["--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader"]

    with sync_playwright() as p:
        b = p.chromium.launch(headless=True, channel="chrome", args=launch_args)

        # 1) 16:9 widescreen preview grid (4 keyframes)
        pg = b.new_page(viewport={"width": 1280, "height": 720}, device_scale_factor=1)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{port}/index.html?render=1&aspect=16:9&theme=emerald-gold&font=font-french", wait_until="domcontentloaded")
        pg.wait_for_function("window.__GALAXY_READY__ === true", timeout=30000)

        g = Image.new("RGB", (1280, 720), (1, 2, 5))
        for i, t in enumerate([1.2, 5.5, 9.8, 13.8]):
            pg.evaluate(f"window.__GALAXY_API__.renderAt({t});")
            pg.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
            im = Image.open(io.BytesIO(pg.screenshot(type="png"))).convert("RGB")
            g.paste(im.resize((640, 360), Image.Resampling.LANCZOS), ((i % 2) * 640, (i // 2) * 360))
        g.save(ROOT / "output" / "galaxy_preview_16x9.png")
        luma_16 = sum(ImageStat.Stat(g).mean) / 3.0
        pg.close()

        # 2) 9:16 portrait preview frame
        pg2 = b.new_page(viewport={"width": 720, "height": 1280}, device_scale_factor=1)
        pg2.on("pageerror", lambda e: errs.append(str(e)))
        pg2.goto(f"http://127.0.0.1:{port}/index.html?render=1&aspect=9:16&theme=emerald-gold&font=font-french", wait_until="domcontentloaded")
        pg2.wait_for_function("window.__GALAXY_READY__ === true", timeout=30000)
        pg2.evaluate("window.__GALAXY_API__.renderAt(13.8);")
        pg2.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        im9 = Image.open(io.BytesIO(pg2.screenshot(type="png"))).convert("RGB")
        im9.save(ROOT / "output" / "galaxy_preview_9x16.png")
        luma_9 = sum(ImageStat.Stat(im9).mean) / 3.0
        pg2.close()

        b.close()
    httpd.shutdown()
    print(f"OK | errs={errs} | luma_16x9={luma_16:.2f} | luma_9x16={luma_9:.2f}")


if __name__ == "__main__":
    main()
