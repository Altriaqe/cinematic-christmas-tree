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
BGM_PATH = OUTPUT_DIR / "galaxy_bgm.wav"

FPS = 30
DURATION = 15.0
TOTAL_FRAMES = int(FPS * DURATION)  # 450 frames
KEYFRAME_TIMES = [1.2, 5.5, 9.8, 13.8]


def generate_bgm(wav_path: Path, duration: float = 15.0, sr: int = 44100):
    """Synthesize a warm, regal stereo celesta & velvet string-pad holiday soundtrack."""
    n = int(duration * sr)
    left = [0.0] * n
    right = [0.0] * n

    # Luxurious G-major / Em9 celesta arpeggio
    notes = [
        392.00, 493.88, 587.33, 739.99, 783.99, 987.77, 783.99, 587.33,
        329.63, 493.88, 587.33, 739.99, 987.77, 739.99, 587.33, 493.88,
        523.25, 659.25, 783.99, 987.77, 1174.66, 987.77, 783.99, 659.25,
        587.33, 739.99, 880.00, 1174.66, 1046.50, 880.00, 739.99, 587.33,
    ]
    step_dt = duration / len(notes)

    def add_celesta(t0, freq, amp, decay, pan):
        i0 = int(t0 * sr)
        i1 = min(n, int((t0 + decay * 4.5) * sr))
        lg = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        rg = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        for i in range(max(0, i0), i1):
            t = (i - i0) / sr
            env = min(1.0, t / 0.014) * math.exp(-t / decay)
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.25 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t / (decay * 0.5))
                + 0.1 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t / (decay * 0.35))
            )
            s = w * env
            left[i] += s * lg
            right[i] += s * rg

    for idx, f in enumerate(notes):
        add_celesta(idx * step_dt, f, 0.12, 0.65, math.sin(idx * 0.7) * 0.52)

    chords = [
        (0.0, 4.0, [196.00, 246.94, 293.66, 369.99]),
        (3.8, 4.0, [164.81, 246.94, 293.66, 369.99]),
        (7.5, 4.0, [130.81, 196.00, 246.94, 329.63]),
        (11.2, 3.8, [146.83, 220.00, 293.66, 369.99]),
    ]
    for cs, cd, freqs in chords:
        i0 = int(cs * sr)
        i1 = min(n, int((cs + cd) * sr))
        for k, f in enumerate(freqs):
            det = (k - 1.5) * 0.16
            for i in range(max(0, i0), i1):
                t = (i - i0) / sr
                env = math.sin(math.pi * min(1.0, t / cd)) ** 1.35
                left[i] += math.sin(2 * math.pi * (f + det) * t) * 0.03 * env
                right[i] += math.sin(2 * math.pi * (f - det) * t) * 0.03 * env

    # Crown chime highlight at t=9.2s (Shot 3 starburst macro)
    for idx, f in enumerate([1174.66, 1479.98, 1567.98, 1975.53]):
        add_celesta(9.1 + idx * 0.11, f, 0.095, 0.9, -0.4 + idx * 0.25)

    peak = max(max(abs(x) for x in left), max(abs(x) for x in right), 1e-6)
    norm = 0.86 / peak
    frames = bytearray()
    for i in range(n):
        t = i / sr
        g = norm * min(1.0, t / 0.45) * min(1.0, (duration - t) / 0.65)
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


def render_variant(browser, port: int, aspect_str: str, width: int, height: int, out_mp4: Path, out_grid: Path, tag: str):
    url = f"http://127.0.0.1:{port}/index.html?render=1&aspect={aspect_str}&theme=emerald-gold&font=font-french"
    print(f"[{tag}] Opening {width}x{height} -> {url}", flush=True)

    page = browser.new_page(viewport={"width": width, "height": height}, device_scale_factor=1)
    page_errors = []
    page.on("pageerror", lambda e: page_errors.append(str(e)))
    page.goto(url, wait_until="domcontentloaded", timeout=30000)
    page.wait_for_function("window.__GALAXY_READY__ === true", timeout=30000)

    # Sanity luminance check
    page.evaluate("window.__GALAXY_API__.renderAt(13.8);")
    page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
    test_png = page.screenshot(type="png")
    luma = sum(ImageStat.Stat(Image.open(io.BytesIO(test_png)).convert("RGB")).mean) / 3.0
    print(f"[{tag}] Sanity t=13.8s mean luminance = {luma:.2f}", flush=True)
    if luma < 3.0:
        raise RuntimeError(f"[{tag}] Black frame detected (luma={luma:.2f})!")

    log_path = OUTPUT_DIR / f"galaxy_ffmpeg_{tag}.log"
    ffmpeg_log = open(log_path, "wb")
    proc = subprocess.Popen(
        [
            "ffmpeg", "-y", "-loglevel", "warning",
            "-f", "image2pipe", "-vcodec", "png", "-r", str(FPS), "-i", "-",
            "-i", str(BGM_PATH),
            "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "18", "-preset", "medium",
            "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", "-shortest",
            str(out_mp4),
        ],
        stdin=subprocess.PIPE, stderr=ffmpeg_log, stdout=subprocess.DEVNULL
    )

    keyframes = []
    kf_idx = {round(t * FPS): t for t in KEYFRAME_TIMES}

    for i in range(TOTAL_FRAMES):
        t = i / FPS
        page.evaluate(f"window.__GALAXY_API__.renderAt({t:.4f});")
        page.evaluate("() => new Promise(r => requestAnimationFrame(r))")
        png = page.screenshot(type="png")
        proc.stdin.write(png)
        if i in kf_idx:
            keyframes.append((kf_idx[i], Image.open(io.BytesIO(png)).convert("RGB")))
        if (i + 1) % 90 == 0 or i == 0:
            print(f"[{tag}] Frame {i + 1}/{TOTAL_FRAMES} (t={t:.2f}s)", flush=True)

    proc.stdin.close()
    ret = proc.wait()
    ffmpeg_log.close()
    page.close()

    if ret != 0:
        raise RuntimeError(f"[{tag}] FFmpeg failed with exit code {ret}")

    if keyframes:
        cw, ch = (640, 360) if width > height else (360, 640)
        grid = Image.new("RGB", (cw * 2, ch * 2), (1, 2, 5))
        for idx, (kt, im) in enumerate(keyframes[:4]):
            grid.paste(im.resize((cw, ch), Image.Resampling.LANCZOS), ((idx % 2) * cw, (idx // 2) * ch))
        grid.save(out_grid)
        print(f"[{tag}] Saved grid: {out_grid}", flush=True)

    mb = out_mp4.stat().st_size / (1024 * 1024)
    print(f"[{tag}] DONE -> {out_mp4} ({mb:.2f} MB) | page_errors={len(page_errors)}", flush=True)


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    generate_bgm(BGM_PATH, DURATION)

    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    threading.Thread(target=httpd.serve_forever, daemon=True).start()

    launch_args = [
        "--use-gl=angle", "--enable-webgl", "--ignore-gpu-blocklist",
        "--disable-dev-shm-usage", "--enable-unsafe-swiftshader",
    ]
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True, channel="chrome", args=launch_args)
        render_variant(
            browser, port, "16:9", 1920, 1080,
            OUTPUT_DIR / "galaxy_christmas_tree_16x9_1080p.mp4",
            OUTPUT_DIR / "galaxy_verification_16x9.png",
            "16x9"
        )
        render_variant(
            browser, port, "9:16", 720, 1280,
            OUTPUT_DIR / "galaxy_christmas_tree_9x16.mp4",
            OUTPUT_DIR / "galaxy_verification_9x16.png",
            "9x16"
        )
        browser.close()
    httpd.shutdown()
    print("[all-done] Both 16:9 1080p and 9:16 Galaxy MP4 videos completed!", flush=True)


if __name__ == "__main__":
    main()
