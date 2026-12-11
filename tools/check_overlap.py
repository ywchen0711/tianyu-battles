"""Check a recorded film for actors standing on each other: python tools/check_overlap.py <ep> [tolerance px]

Reads video/raw/epNN.pos.json (written by tools/record.mjs: every frame, every actor's key, x, feet y, alpha,
dead flag and depth) and gives each actor a body box: as wide as its widest idle/walk frame, as tall as its
figure, both at its display scale. Two visible actors (alpha >= 0.95, neither fading in or out) overlap when
their boxes cross by more than the tolerance (default 6 px) both across and up-down. Prints each overlap as a
time span with the worst crossing; exits 1 if there are any.
"""
import json
import re
import sys
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
CS = 2.25


def body_scales():
    src = (ROOT / "js/engine.js").read_text(encoding="utf-8")
    block = re.search(r"const BODY = \{(.*?)\};", src, re.S).group(1)
    return {k: float(v) for k, v in re.findall(r"(\w+): ([\d.]+)", block)}


def sizes(keys):
    man = json.loads((ROOT / "assets/manifest.json").read_text(encoding="utf-8"))["chars"]
    body = body_scales()
    out = {}
    for k in keys:
        m = man[k]
        sheet = Image.open(ROOT / "assets/chars" / f"{k}.png")
        cell, w = m["cell"], 0
        for a in ("idle", "walk"):
            if a not in m["anims"]:
                continue
            r = m["anims"][a]["row"]
            for i in range(m["anims"][a]["frames"]):
                box = sheet.crop((i * cell, r * cell, (i + 1) * cell, (r + 1) * cell)).getbbox()
                if box:
                    w = max(w, box[2] - box[0])
        s = CS * body.get(k, 1)
        out[k] = (w * s, m["height"] * s)
    return out


def main():
    ep = int(sys.argv[1])
    tol = float(sys.argv[2]) if len(sys.argv) > 2 else 6
    data = json.loads((ROOT / "video/raw" / f"ep{ep:02d}.pos.json").read_text(encoding="utf-8"))
    start, frames = data["start"], data["pos"]
    keys = {a[0] for _, row in frames for a in row}
    size = sizes(keys)
    spans = {}   # (a, b) -> [first t, last t, worst]
    for t, row in frames:
        vis = [a for a in row if a[3] >= 0.95]
        for i in range(len(vis)):
            for j in range(i + 1, len(vis)):
                ka, xa, ya = vis[i][:3]
                kb, xb, yb = vis[j][:3]
                (wa, ha), (wb, hb) = size[ka], size[kb]
                dx = (wa + wb) / 2 - abs(xa - xb)              # how far the boxes cross left-right
                dy = min(ya, yb) - max(ya - ha, yb - hb)       # and up-down
                if dx > tol and dy > tol:
                    k = (ka, kb)
                    sec = (t - start) / 1000
                    if k in spans and sec - spans[k][1] < 0.5:
                        spans[k][1] = sec
                        spans[k][2] = max(spans[k][2], dx)
                    else:
                        if k in spans:
                            print_span(k, spans[k])
                        spans[k] = [sec, sec, dx]
    for k, v in spans.items():
        print_span(k, v)
    print(f"{len(frames)} frames checked, {len(keys)} actors, tolerance {tol} px:", "overlaps above" if spans else "no overlaps")
    sys.exit(1 if spans else 0)


def print_span(k, v):
    print(f"  {k[0]} / {k[1]}: {v[0]:.2f}-{v[1]:.2f} s, crossing up to {v[2]:.0f} px")


if __name__ == "__main__":
    main()
