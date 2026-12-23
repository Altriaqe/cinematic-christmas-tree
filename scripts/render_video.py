import http.server
import io
import math
import os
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
BGM_PATH = OUTPUT_DIR / "bgm.wav"
MP4_PATH = OUTPUT_DIR / "christmas_tree_douyin_9x16.mp4"
GRID_PATH = OUTPUT_DIR / "verification_grid.png"

WIDTH = 720
HEIGHT = 1280
FPS = 30
DURATION = 18.0
TOTAL_FRAMES = int(FPS * DURATION)  # 540 frames
KEYFRAME_TIMES = [2.2, 5.8, 10.6, 13.8]


def generate_bgm(wav_path: Path, duration: float = 18.0, sr: int = 44100):
    """Synthesize a dreamy stereo music-box & holiday pad soundtrack in F major."""
    n_samples = int(duration * sr)
    left = [0.0] * n_samples
    right = [0.0] * n_samples

    # Gentle F-major music-box arpeggio (20 steps -> ~0.40s per note)
    arpeggio = [
        # Bar 1: Fmaj7
        523.25, 659.25, 698.46, 880.00, 1046.50, 880.00, 698.46, 659.25,
        # Bar 2: Dm7
        587.33, 698.46, 880.00, 1174.66, 1046.50, 880.00, 698.46, 587.33,
        # Bar 3: Bbmaj7
        466.16, 587.33, 698.46, 932.33, 1046.50, 932.33, 698.46, 587.33,
        # Bar 4: C9 (sparkle climb into Shot 4 star ignition ~10.2s)
        523.25, 659.25, 783.99, 1046.50, 1174.66, 1318.51, 1567.98, 1396.91,
        # Bar 5: Fmaj9 grand shimmer (Shot 5 hero reveal)
        1396.91, 1046.50, 880.00, 1046.50, 1318.51, 1046.50, 880.00, 698.46,
        # Bar 6: Gentle descending loop tail
        659.25, 587.33, 523.25, 659.25, 698.46, 523.25, 659.25, 523.25,
    ]
    step_dt = duration / len(arpeggio)

    def add_bell(t_start: float, freq: float, amp: float, decay: float, pan: float):
        i0 = int(t_start * sr)
        i1 = min(n_samples, int((t_start + decay * 4.5) * sr))
        lg = amp * math.cos((pan + 1.0) * math.pi * 0.25)
        rg = amp * math.sin((pan + 1.0) * math.pi * 0.25)
        for i in range(max(0, i0), i1):
            t = (i - i0) / sr
            attack = min(1.0, t / 0.012)
            env = attack * math.exp(-t / decay)
            w = (
                math.sin(2 * math.pi * freq * t)
                + 0.28 * math.sin(2 * math.pi * freq * 2.0 * t) * math.exp(-t / (decay * 0.55))
                + 0.12 * math.sin(2 * math.pi * freq * 3.0 * t) * math.exp(-t / (decay * 0.35))
            )
            s = w * env
            left[i] += s * lg
            right[i] += s * rg

    for idx, freq in enumerate(arpeggio):
        t0 = idx * step_dt
        pan = math.sin(idx * 0.65) * 0.52
        # Extra brightness during Shot 4-5 (10.0s - 15.2s)
        boost = 1.28 if 9.8 <= t0 <= 15.2 else 1.0
        add_bell(t0, freq, 0.13 * boost, 0.55, pan)

    # Warm stereo pad chords across the 18s timeline
    chords = [
        (0.0, 3.6, [174.61, 220.00, 261.63, 329.63]),
        (3.4, 3.8, [146.83, 220.00, 261.63, 349.23]),
        (7.0, 3.4, [116.54, 174.61, 233.08, 293.66]),
        (10.0, 4.4, [130.81, 196.00, 261.63, 329.63, 392.00]),
        (13.8, 4.2, [174.61, 220.00, 261.63, 349.23]),
    ]
    for c_start, c_dur, freqs in chords:
        i0 = int(c_start * sr)
        i1 = min(n_samples, int((c_start + c_dur) * sr))
        for k, f in enumerate(freqs):
            detune = (k - len(freqs) * 0.5) * 0.18
            for i in range(max(0, i0), i1):
                t = (i - i0) / sr
                env = math.sin(math.pi * min(1.0, t / c_dur)) ** 1.35
                wl = math.sin(2 * math.pi * (f + detune) * t)
                wr = math.sin(2 * math.pi * (f - detune) * t)
                val = 0.032 * env
                left[i] += wl * val
                right[i] += wr * val

    # Shimmering celestial chime crescendo synced to Shot 4 star ignition (10.2s)
    sparkle_freqs = [1046.5, 1318.51, 1567.98, 1760.0, 2093.0, 2637.02]
    for idx, f in enumerate(sparkle_freqs):
        add_bell(10.15 + idx * 0.09, f, 0.11, 0.95, -0.5 + idx * 0.2)

    # Gentle shimmer swell for Shot 6 nebula bloom (15.3s)
    for idx, f in enumerate([1396.91, 1760.0, 2093.0, 2349.32]):
        add_bell(15.35 + idx * 0.12, f, 0.08, 0.85, 0.4 - idx * 0.26)

    # Master soft limit & fade-in / fade-out
    peak = max(max(abs(x) for x in left), max(abs(x) for x in right), 1e-6)
    norm = 0.86 / peak
    frames = bytearray()
    for i in range(n_samples):
        t = i / sr
        fade_in = min(1.0, t / 0.45)
        fade_out = min(1.0, (duration - t) / 0.65)
        gain = norm * fade_in * fade_out
        sl = max(-1.0, min(1.0, left[i] * gain))
        sr_val = max(-1.0, min(1.0, right[i] * gain))
        frames.extend(struct.pack("<hh", int(sl * 32767), int(sr_val * 32767)))

    wav_path.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(2)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        wf.writeframes(bytes(frames))
    print(f"[audio] Synthesized stereo soundtrack: {wav_path} ({duration:.1f}s)", flush=True)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(DIST_DIR), **kwargs)

    def log_message(self, format, *args):
        pass


def start_static_server():
    httpd = socketserver.TCPServer(("127.0.0.1", 0), QuietHandler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def make_verification_grid(images_with_t, out_path: Path):
    cell_w, cell_h = 360, 640
    grid = Image.new("RGB", (cell_w * 2, cell_h * 2), (6, 7, 14))
    for idx, (t, img) in enumerate(images_with_t[:4]):
        resized = img.resize((cell_w, cell_h), Image.Resampling.LANCZOS)
        x = (idx % 2) * cell_w
        y = (idx // 2) * cell_h
        grid.paste(resized, (x, y))
    grid.save(out_path)
    print(f"[verify] Saved 2x2 verification grid: {out_path}")


def main():
    if not DIST_DIR.exists():
        print(f"ERROR: dist directory not found: {DIST_DIR}", file=sys.stderr)
        sys.exit(1)

    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    generate_bgm(BGM_PATH, DURATION)

    httpd, port = start_static_server()
    url = f"http://127.0.0.1:{port}/?render=1&aspect=9:16&theme=black-gold&hud=0"
    print(f"[server] Serving dist/ on {url}")

    console_errors = []
    page_errors = []

    launch_args = [
        "--use-gl=angle",
        "--enable-webgl",
        "--ignore-gpu-blocklist",
        "--disable-dev-shm-usage",
        "--enable-unsafe-swiftshader",
    ]

    with sync_playwright() as p:
        browser = None
        for channel in ("chrome", "msedge", None):
            try:
                kwargs = {"headless": True, "args": launch_args}
                if channel:
                    kwargs["channel"] = channel
                browser = p.chromium.launch(**kwargs)
                print(f"[browser] Launched Chromium (channel={channel or 'bundled'})")
                break
            except Exception as e:
                print(f"[browser] channel={channel} failed: {e}")
        if browser is None:
            print("ERROR: Could not launch any Chromium browser.", file=sys.stderr)
            sys.exit(1)

        page = browser.new_page(viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1)
        page.on("console", lambda msg: console_errors.append(msg.text) if msg.type == "error" else None)
        page.on("pageerror", lambda err: page_errors.append(str(err)))

        page.goto(url, wait_until="domcontentloaded", timeout=30000)
        page.wait_for_function("window.__CINEMA_READY__ === true", timeout=30000)
        print("[browser] Cinema scene ready.")

        # Sanity luminance check at t=13.5s before encoding all frames
        page.evaluate("window.__CINEMA_API__.renderAt(13.5);")
        page.evaluate("() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))")
        test_png = page.screenshot(type="png")
        test_img = Image.open(io.BytesIO(test_png)).convert("RGB")
        mean_luma = sum(ImageStat.Stat(test_img).mean) / 3.0
        print(f"[check] Sanity frame t=13.5s mean luminance = {mean_luma:.2f}", flush=True)
        if mean_luma < 3.0:
            print("ERROR: WebGL frame appears black (luminance < 3.0). Aborting render.", file=sys.stderr, flush=True)
            if console_errors:
                print("Console errors:", console_errors, file=sys.stderr)
            if page_errors:
                print("Page errors:", page_errors, file=sys.stderr)
            browser.close()
            httpd.shutdown()
            sys.exit(2)

        ffmpeg_log_path = OUTPUT_DIR / "ffmpeg.log"
        ffmpeg_log = open(ffmpeg_log_path, "wb")
        ffmpeg_cmd = [
            "ffmpeg",
            "-y",
            "-loglevel", "warning",
            "-f", "image2pipe",
            "-vcodec", "png",
            "-r", str(FPS),
            "-i", "-",
            "-i", str(BGM_PATH),
            "-c:v", "libx264",
            "-pix_fmt", "yuv420p",
            "-crf", "18",
            "-preset", "medium",
            "-c:a", "aac",
            "-b:a", "192k",
            "-movflags", "+faststart",
            "-shortest",
            str(MP4_PATH),
        ]
        proc = subprocess.Popen(ffmpeg_cmd, stdin=subprocess.PIPE, stderr=ffmpeg_log, stdout=subprocess.DEVNULL)

        keyframes = []
        kf_indices = {round(t * FPS): t for t in KEYFRAME_TIMES}

        for frame_idx in range(TOTAL_FRAMES):
            t = frame_idx / FPS
            page.evaluate(f"window.__CINEMA_API__.renderAt({t:.4f});")
            page.evaluate("() => new Promise(r => requestAnimationFrame(r))")
            png_bytes = page.screenshot(type="png")
            proc.stdin.write(png_bytes)

            if frame_idx in kf_indices:
                keyframes.append((kf_indices[frame_idx], Image.open(io.BytesIO(png_bytes)).convert("RGB")))

            if (frame_idx + 1) % 45 == 0 or frame_idx == 0:
                print(f"[render] Frame {frame_idx + 1}/{TOTAL_FRAMES} (t={t:.2f}s)", flush=True)

        proc.stdin.close()
        ret = proc.wait()
        ffmpeg_log.close()
        browser.close()
        httpd.shutdown()

        if ret != 0:
            err_text = ffmpeg_log_path.read_text(encoding="utf-8", errors="replace") if ffmpeg_log_path.exists() else ""
            print(f"ERROR: FFmpeg exited with {ret}\n{err_text}", file=sys.stderr, flush=True)
            sys.exit(ret)

        if keyframes:
            make_verification_grid(keyframes, GRID_PATH)

    if console_errors or page_errors:
        print(f"[warn] Console errors: {len(console_errors)}, Page errors: {len(page_errors)}")
        for e in console_errors[:5]:
            print("  console:", e)
        for e in page_errors[:5]:
            print("  page:", e)

    size_mb = MP4_PATH.stat().st_size / (1024 * 1024)
    print(f"[done] Rendered {MP4_PATH} ({size_mb:.2f} MB)")


if __name__ == "__main__":
    main()
