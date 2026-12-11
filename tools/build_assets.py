"""Pack the PixelLab exports in raw/ into the sheets the films load from assets/.

raw/chars/<key>/<state>/animations/<anim>/<dir>/frame_NNN.png   from tools/fetch_cast.py
raw/bg/<name>.png                                                backdrops (688x384)

Every sheet faces WEST (left); the player flips a sprite to face right. Normal maps are made here
from each frame (a dome from the silhouette plus detail from the brightness), so Phaser's Light2D can
light every character and backdrop without a normal-map job per frame.

Output: assets/chars/<key>.png + <key>_n.png, assets/bg/<name>.png + <name>_n.png, assets/manifest.json
Run from the repo root: python tools/build_assets.py
"""
import json
import sys
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw"
OUT = ROOT / "assets"
DUEL = ROOT.parent / "hongyun-duel" / "raw"   # 兩卷書 and the swordsman come from the duel game

STD = ["idle", "walk", "attack", "guard", "hurt", "death", "victory", "m1", "m2", "m3"]
# redone clips in the 天宇 roster (tianyu-roster's roster.json "animmap"): our name -> the better PixelLab clip
ANIMMAP = {
    "lzz": {"attack": "attackx", "m1": "m1x"}, "hamz": {"m3": "m3x"}, "zwr": {"m2": "m2x"}, "yhh": {"attack": "attack2"}, "qmz2": {"death": "hurt", "idle": "idle_steady"},
    # 海派篇: steadier standing and walking (the first idles swayed too much)
    # 東方篇: he walks with the sword across his shoulder; his strike flicks the planted sword up behind his back (guard: shouldering it)
    "dfgx4": {"walk": "walk_shoulder", "attack": "back_strike", "guard": "walk_shoulder"},
    "hplz5": {"idle": "idle_steady", "walk": "walk_steady"}, "hnz2": {"idle": "idle_steady"}, "hb2": {"idle": "idle_steady"},
    "bh2": {"idle": "idle_steady"},
    "wfj": {"attack": "attackx"}, "jhl": {"attack": "attackx"}, "mp": {"m1": "m1x"}, "yjr": {"m1": "m1x"},
}
# frames to reorder or replace (glitches in the generated clips): {key: {anim: [source frame for each frame]}}
# 一好漢: in idle frames 4-6 the leaf in her mouth jumps to her hand (a pale blob); in m1 frames 3-6 she turns white
FRAMEFIX = {"yhh": {"idle": [0, 1, 2, 3, 3, 2, 1, 0], "m1": [0, 1, 2, 2, 2, 2, 2, 7, 8]},
            "hplz4": {"idle": [0, 5, 6, 7, 7, 6, 5, 0]},
            # plain-clothes bodyguards: white puffs and sparks round the hands and mouth; 青面仔's hurt clip falls flat
            "qmz2": {"hurt": [0, 1, 2, 2, 1, 0, 0, 0], "m1": [0, 1, 2, 3, 4, 4, 3, 0], "idle": [0, 1, 2, 3, 3, 2, 1, 0]},
            "hplz5": {"idle": [4, 5, 6, 7, 7, 6, 5, 4]},   # the settled half of his steady idle: he stands still
            "hb2": {"attack": [0, 1, 2, 3, 4, 5, 4, 0], "hurt": [0, 3, 4, 5, 6, 5, 4, 0]},
            "hnz2": {"hurt": [0, 1, 1, 0, 7, 7, 0, 0]},
            "dfgx4": {"walk": [3, 4, 5, 6, 7], "attack": [0, 1, 2, 3, 4, 5, 5, 1, 0], "guard": [0, 1, 2, 3]}}   # 海派浪子 (black coat): a white speck by his hand in idle 1-4
# 紅雲驕子's coffin on its table in the 麟池 backdrop (ep 8: 藏神秘 hides behind it)
PROPS = {"linchi_coffin": ("linchi", (143, 229, 277, 295))}
# characters whose PixelLab names differ: (source folder, direction, {our name: their name})
EXTRA = {
    "ljs": (DUEL / "hy", "west", {"idle": "battle_idle", "walk": "walk", "attack": "attack", "guard": "guard",
                                  "hurt": "hit", "death": "fall", "victory": "victory", "m1": "skill"}),
    "jk": (DUEL / "sw", "east", {"idle": "battle_idle", "walk": "walk", "attack": "attack", "guard": "guard",
                                 "hurt": "hit", "death": "fall", "m1": "skill", "kneel": "kneel"}),
}


def frames_of(folder, anim, direction):
    paths = sorted(folder.glob(f"*/animations/{anim}/{direction}/frame_*.png"))
    return [Image.open(p).convert("RGBA") for p in paths]


def normal_map(img, dome=1.0):
    """A normal map for one RGBA frame: silhouette dome + brightness detail."""
    a = np.asarray(img, dtype=np.float32) / 255.0
    alpha = a[..., 3]
    lum = (a[..., 0] * 0.3 + a[..., 1] * 0.59 + a[..., 2] * 0.11) * alpha
    mask = Image.fromarray((alpha * 255).astype(np.uint8))
    soft = np.asarray(mask.filter(ImageFilter.GaussianBlur(3)), dtype=np.float32) / 255.0
    h = soft * 2.2 * dome + lum * 0.9
    gy, gx = np.gradient(h)
    nx, ny, nz = -gx * 2.0, -gy * 2.0, np.ones_like(h)
    ln = np.sqrt(nx * nx + ny * ny + nz * nz)
    rgb = np.stack([(nx / ln + 1) * 127.5, (-ny / ln + 1) * 127.5, (nz / ln + 1) * 127.5], -1)
    out = np.dstack([rgb, alpha * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(out, "RGBA")


def build_char(key, anims):
    cell = max(max(f.width, f.height) for fr in anims.values() for f in fr)
    cell = (cell + 3) // 4 * 4
    cols = max(len(fr) for fr in anims.values())
    sheet = Image.new("RGBA", (cols * cell, len(anims) * cell))
    nsheet = Image.new("RGBA", sheet.size, (128, 128, 255, 0))
    meta = {"cell": cell, "anims": {}}
    for r, (name, fr) in enumerate(anims.items()):
        for c, f in enumerate(fr):
            # PixelLab keeps the figure at the canvas centre whatever the canvas size, so centre every frame
            x, y = c * cell + (cell - f.width) // 2, r * cell + (cell - f.height) // 2
            sheet.paste(f, (x, y), f)
            n = normal_map(f)
            nsheet.paste(n, (x, y), n)
        meta["anims"][name] = {"row": r, "frames": len(fr)}
    # how far below the cell top the feet stand, from the idle frame
    idle = anims.get("idle") or next(iter(anims.values()))
    box = idle[0].getbbox() or (0, 0, cell, cell)
    meta["foot"] = (cell - idle[0].height) // 2 + box[3]
    meta["height"] = box[3] - box[1]
    (OUT / "chars").mkdir(parents=True, exist_ok=True)
    sheet.save(OUT / "chars" / f"{key}.png")
    nsheet.save(OUT / "chars" / f"{key}_n.png")
    return meta


def main():
    cast = json.loads((ROOT / "tools/cast.json").read_text(encoding="utf-8"))
    manifest = {"chars": {}, "bgs": []}
    for key in list(cast) + list(EXTRA):
        anims = {}
        if key in EXTRA:
            folder, direction, names = EXTRA[key]
            for ours, theirs in names.items():
                fr = frames_of(folder, theirs, direction)
                if fr:
                    anims[ours] = [f.transpose(Image.FLIP_LEFT_RIGHT) for f in fr] if direction == "east" else fr
        else:
            folder = RAW / "chars" / key
            for name in STD:
                alt = ANIMMAP.get(key, {}).get(name)
                fr = (frames_of(folder, alt, "west") if alt else []) or frames_of(folder, name, "west")
                if fr:
                    fix = FRAMEFIX.get(key, {}).get(name)
                    anims[name] = [fr[i] for i in fix] if fix else fr
        if "idle" not in anims:
            print(f"skip {key}: no idle animation yet", file=sys.stderr)
            continue
        meta = build_char(key, anims)
        meta["name"] = cast[key]["name"] if key in cast else {"ljs": "紅雲驕子 兩卷書", "jk": "劍客"}[key]
        manifest["chars"][key] = meta
        print(key, meta["cell"], list(meta["anims"]))
    (OUT / "bg").mkdir(parents=True, exist_ok=True)
    for p in sorted((RAW / "bg").glob("*.png")):
        img = Image.open(p).convert("RGBA")
        img.save(OUT / "bg" / p.name)
        flat = img.copy()
        flat.putalpha(255)
        normal_map(flat.filter(ImageFilter.GaussianBlur(1)), dome=0).save(OUT / "bg" / f"{p.stem}_n.png")
        manifest["bgs"].append(p.stem)
    # props: pieces cut out of a backdrop (and its normal map) that a film lays back over the same spot, so an
    # actor can stand behind them: {name: (backdrop, (left, top, right, bottom) in backdrop pixels)}
    for name, (bg, box) in PROPS.items():
        for suffix in ("", "_n"):
            Image.open(OUT / "bg" / f"{bg}{suffix}.png").crop(box).save(OUT / "bg" / f"{name}{suffix}.png")
    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=1), encoding="utf-8")
    print("chars:", len(manifest["chars"]), "bgs:", manifest["bgs"])


if __name__ == "__main__":
    main()
