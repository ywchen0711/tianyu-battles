"""Download each cast member's PixelLab ZIP into raw/chars/<key>/ (run from the repo root).
Usage: python tools/fetch_cast.py [key ...]   (no keys = all)"""
import io, json, sys, time, urllib.request, zipfile, shutil
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
cast = json.loads((ROOT / "tools/cast.json").read_text(encoding="utf-8"))
keys = sys.argv[1:] or list(cast)
for k in keys:
    url = f"https://api.pixellab.ai/mcp/characters/{cast[k]['id']}/download"
    for attempt in range(4):
        try:
            data = urllib.request.urlopen(url, timeout=120).read(); break
        except Exception as e:
            print(k, "retry", e); time.sleep(5)
    else:
        print("FAILED", k); continue
    out = ROOT / "raw/chars" / k
    shutil.rmtree(out, ignore_errors=True)
    zipfile.ZipFile(io.BytesIO(data)).extractall(out)
    anims = sorted({p.parts[-3] for p in out.glob("*/animations/*/*/frame_000.png")})
    print(k, cast[k]["name"], anims)
