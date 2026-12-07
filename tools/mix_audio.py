"""Build the soundtrack of a recorded film and the final video.

video/raw/epNN.mkv + epNN.events.json (from tools/record.mjs) -> video/天宇名戰錄_NN_<title>.mp4

The page records no audio: in record mode it logs each sound effect (time, key, volume) and samples every
music track's volume once per frame. Here those are mixed back from assets/audio at the same times and
levels, so the soundtrack is sample-exact to the picture. Output: 1920x1080 H.264 + AAC 192k.
Run from the repo root: python tools/mix_audio.py 2 [3 ...]   (no arguments: every recorded film)
"""
import json
import re
import subprocess
import sys
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "video" / "raw"
SR = 48000


def decode(path):
    """Any audio file -> float32 stereo array at SR."""
    pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", str(path), "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(pcm, dtype=np.float32).reshape(-1, 2)


def titles():
    src = (ROOT / "js" / "films.js").read_text(encoding="utf-8")
    return re.findall(r"title: '([^']*)', era:", src)


def mix(ep):
    name = f"ep{ep:02d}"
    log = json.loads((RAW / f"{name}.events.json").read_text(encoding="utf-8"))
    fps, frames, start = log["fps"], log["frames"], log["start"]
    n = int(frames / fps * SR) + SR
    out = np.zeros((n, 2), np.float32)
    cache = {}

    def clip(key):
        if key not in cache:
            p = ROOT / "assets" / "audio" / f"{key}.mp3"
            cache[key] = decode(p if p.exists() else p.with_suffix(".wav"))
        return cache[key]

    # sound effects
    for e in log["events"]:
        if e["type"] != "sfx":
            continue
        at = int((e["t"] - start) / 1000 * SR)
        if at < 0 or at >= n:
            continue
        c = clip(e["key"])[: n - at]
        out[at: at + len(c)] += c * e["vol"]
    # music: each track instance loops from its first sample; its volume follows the per-frame log
    tracks = {}
    for e in log["events"]:
        if e["type"] == "music":
            tracks.setdefault(e["id"], {"key": e["key"], "pts": []})["pts"].append(((e["t"] - start) / 1000, e["vol"]))
    for tr in tracks.values():
        pts = tr["pts"]
        t0, t1 = max(0.0, pts[0][0]), pts[-1][0] + 1 / fps
        a, b = int(t0 * SR), min(n, int(t1 * SR))
        if b <= a:
            continue
        c = clip(tr["key"])
        reps = (b - a) // len(c) + 1
        seg = np.tile(c, (reps, 1))[: b - a]
        tt = (np.arange(a, b) / SR)
        vol = np.interp(tt, [p[0] for p in pts], [p[1] for p in pts]).astype(np.float32)
        out[a:b] += seg * vol[:, None]
    # gentle limiter
    peak = np.abs(out).max()
    if peak > 0.98:
        out = np.tanh(out * 1.1) / np.tanh(1.1 * peak) * 0.98
    wav = RAW / f"{name}.f32"
    wav.write_bytes(out.astype(np.float32).tobytes())

    title = titles()[ep - 1]
    dst = ROOT / "video" / f"天宇名戰錄_{ep:02d}_{title}.mp4"
    subprocess.run([
        "ffmpeg", "-y", "-v", "error",
        "-i", str(RAW / f"{name}.mkv"),
        "-f", "f32le", "-ar", str(SR), "-ac", "2", "-i", str(wav),
        "-vf", "scale=1920:1072:flags=lanczos,pad=1920:1080:0:4:black,format=yuv420p",
        "-c:v", "libx264", "-preset", "slow", "-crf", "17", "-r", str(fps),
        "-af", "loudnorm=I=-15:TP=-1.5:LRA=11", "-ar", "48000",
        "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart",
        "-metadata", f"title=天宇名戰錄 {ep:02d} {title}（非官方同人作品）",
        str(dst)], check=True)
    wav.unlink()
    print(f"{dst.name}: {frames / fps:.1f} s")


if __name__ == "__main__":
    eps = [int(a) for a in sys.argv[1:]] or sorted(int(p.stem[2:4]) for p in RAW.glob("ep*.events.json"))
    for ep in eps:
        mix(ep)
