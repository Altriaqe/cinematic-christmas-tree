import http.server
import io
import math
import socketserver
import struct
import subprocess
import sys
import threading
import wave
from pathlib import Path

from PIL import Image, ImageStat
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DIST_DIR = ROOT / "dist"
OUTPUT_DIR = ROOT / "output"
BGM_PATH = OUTPUT_DIR / "butterfly_bgm.wav"
MP4_PATH = OUTPUT_DIR / "butterfly_parallax_tree_9x16.mp4"
GRID_PATH = OUTPUT_DIR / "butterfly_verification_grid.png"

WIDTH = 720
HEIGHT = 1280
FPS = 30
DURATION = 16.0
TOTAL_FRAMES = int(FPS * DURATION)  # 480 frames
KEYFRAME_TIMES = [0.6, 5.2, 8.2, 11.8]  # Frontal, push-in, signature 50° parallax, foreground butterfly + To You


def generate_dreamy_bgm(wav_path: Path, duration: float = 16.0, sr: int = 44100):
    """Synthesize ethereal icy wind-chimes & music-box soundtrack in D-flat/C-sharp crystalline feel (C major airy)."""
    n = int(duration * sr)
    left = [0.0] * n
    right = [0.0] * n

    notes = [
        659.25, 783.99, 987.77, 1318.51, 1174.66, 987.77, 783.99, 659.25,
        523.25, 659.25, 783.99, 1046.50, 987.77, 783.99, 659.25, 587.33,
        587.33, 698.46, 880.00, 1174.66, 1046.50, 880.00, 698.46, 587.33,
        659.25, 783.99, 1046.50, 1318.51, 1567.98, 1318.51, 1046.50, 783.99,
    ]
    step_dt = duration / len(notes)

    def add_chime(t0, freq, amp, decay, pan):
        i0 = int(t0 * sr)
        i1 = min(n, int((t0 + decay * 4.5) * sr))
        lg = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        rg = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        for i in range(max(0, i0), i1):
            t = (i - i0) / sr
            env = min(1.0, t / 0.015) * math.exp(-t / decay)
            w = math.sin(2 * math.pi * freq * t) + 0.3 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t / (decay * 0.5))
            s = w * env
            left[i] += s * lg
            right[i] += s * rg

    for idx, f in enumerate(notes):
        add_chime(idx * step_dt, f, 0.12, 0.68, math.sin(idx * 0.72) * 0.55)

    chords = [
        (0.0, 4.2, [220.0, 261.63, 329.63, 392.0]),
        (4.0, 4.2, [174.61, 220.0, 261.63, 329.63]),
        (8.0, 4.2, [146.83, 220.0, 261.63, 349.23]),
        (12.0, 4.0, [196.0, 246.94, 293.66, 392.0]),
    ]
    for cs, cd, freqs in chords:
        i0 = int(cs * sr)
        i1 = min(n, int((cs + cd) * sr))
        for k, f in enumerate(freqs):
            det = (k - 1.5) * 0.16
            for i in range(max(0, i0), i1):
                t = (i - i0) / sr
                env = math.sin(math.pi * min(1.0, t / cd)) ** 1.3
                left[i] += math.sin(2 * math.pi * (f + det) * t) * 0.028 * env
                right[i] += math.sin(2 * math.pi * (f - det) * t) * 0.028 * env

    peak = max(max(abs(x) for x in left), max(abs(x) for x in right), 1e-6)
    norm = 0.85 / peak
    frames = bytearray()
    for i in range(n):
        t = i / sr
        g = norm * min(1.0, t / 0.4) * min(1.0, (duration - t) / 0.6)
        frames.extend(struct.pack("<hh", int(max(-1, min(1, left[i] * g)) * 32767), int(max(-1, min(1, right[i] * g)) * 32767)))

    wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(frames))
    print(f"[audio] Synthesized: {wav_path}", flush=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def log_message(self, format, *args):
        pass


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    generate_dreamy_bgm(BGM_PATH, DURATION)

    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()
    url = f"http://127.0.0.1:{port}/butterfly.html?render=1&mode=parallax&palette=ice-dream&to=To%20You"
    print(f"[server] Serving {url}", flush=True)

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
        browser = p.chromium.launch(headless=True, channel="chrome", args=launch_args)
        page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
        page.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))
        page.goto(url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_function("window.__BUTTERFLY_READY__ === true", timeout=30000)
        print("[browser] Butterfly parallax scene ready.", flush=True)

        # Sanity luminance check at signature Bookmark 3 (t=8.2s)
        page.evaluate("window.__BUTTERFLY_API__.renderAt(8.2);")
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        test_png = page.screenshot(type="png")
        luma = sum(ImageStat.Stat(Image.open(io.BytesIO(test_png)).convert("RGB")).mean) / 3.0
        print(f"[check] Sanity t=8.2s mean luminance = {luma:.2f}", flush=True)
        if luma < 3.0:
            print("ERROR: Frame appears black!", file=sys.stderr, flush=True)
            sys.exit(2)

        ffmpeg_log = open(OUTPUT_DIR / "butterfly_ffmpeg.log", "wb")
        proc = subprocess.Popen(
            [
                "ffmpeg", "-y", "-loglevel", "warning",
                "-f", "image2pipe", "-vcodec", "png", "-r", str(FPS), "-i", "-",
                "-i", str(BGM_PATH),
                "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
                "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest",
                str(MP4_PATH),
            ],
            stdin=subprocess.PIPE, stderr=ffmpeg_log, stdout=subprocess.DEVNULL
        )

        keyframes = []
        kf_idx = {round(t * FPS): t for t in KEYFRAME_TIMES}

        for i in range(TOTAL_FRAMES):
            t = i / FPS
            page.evaluate(f"window.__BUTTERFLY_API__.renderAt({t:.4f});")
            page.evaluate("() => new Promise(r => requestAnimationFrame(r))")
            png = page.screenshot(type="png")
            proc.stdin.write(png)
            if i in kf_idx:
                keyframes.append((kf_idx[i], Image.open(io.BytesIO(png)).convert("RGB")))
            if (i + 1) % 60 == 0 or i == 0:
                print(f"[render] Frame {i + 1}/{TOTAL_FRAMES} (t={t:.2f}s)", flush=True)

        proc.stdin.close()
        ret = proc.wait()
        ffmpeg_log.close()
        browser.close()
        httpd.shutdown()

        if ret != 0:
            print(f"ERROR: FFmpeg exit {ret}", file=sys.stderr, flush=True)
            sys.exit(ret)

        if keyframes:
            grid = Image.new("RGB", (720, 1280), (3, 7, 18))
            for idx, (kt, im) in enumerate(keyframes[:4]):
                grid.paste(im.resize((360, 640), Image.Resampling.LANCZOS), ((idx % 2) * 360, (idx // 2) * 640))
            grid.save(GRID_PATH)
            print(f"[verify] Saved grid: {GRID_PATH}", flush=True)

    print(f"[done] {MP4_PATH} ({MP4_PATH.stat().st_size / (1024*1024):.2f} MB) | console_err={len(console_errors)} page_err={len(page_errors)}", flush=True)


if __name__ == "__main__":
    main()
