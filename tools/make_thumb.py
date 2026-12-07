"""Draw thumb.jpg (960x540): the 武魁峰 backdrop, a line of heroes and the title. Run from the repo root."""
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
m = json.loads((ROOT / "assets/manifest.json").read_text(encoding="utf-8"))
bg = Image.open(ROOT / "assets/bg/wukui.png").convert("RGBA").resize((960, 536), Image.NEAREST)
img = Image.new("RGBA", (960, 540), "black"); img.paste(bg, (0, 0))
shade = Image.new("RGBA", img.size, (10, 6, 16, 90)); img = Image.alpha_composite(img, shade)

def frame(key, anim, i, flip):
    c = m["chars"][key]; info = c["anims"][anim]; cs = c["cell"]
    sheet = Image.open(ROOT / f"assets/chars/{key}.png")
    f = sheet.crop((i * cs, info["row"] * cs, i * cs + cs, info["row"] * cs + cs))
    if flip: f = f.transpose(Image.FLIP_LEFT_RIGHT)
    return f.resize((cs * 3, cs * 3), Image.NEAREST), c["foot"] * 3, cs * 3

line = [("hamz", "m3", 6, True), ("mk", "m1", 4, True), ("ytl", "m3", 6, True), ("ljs", "attack", 4, False),
        ("zf", "m1", 4, False), ("wxt", "m1", 4, False), ("sczf", "m3", 4, False)]
xs = [90, 220, 350, 480, 610, 740, 870]
for (k, a, i, flip), x in zip(line, xs):
    f, foot, size = frame(k, a, min(i, m["chars"][k]["anims"][a]["frames"] - 1), flip)
    img.alpha_composite(f, (x - size // 2, 500 - foot))
d = ImageDraw.Draw(img)
font = ImageFont.truetype("C:/Windows/Fonts/msjhbd.ttc", 92)
sub = ImageFont.truetype("C:/Windows/Fonts/msjhbd.ttc", 26)
glow = Image.new("RGBA", img.size); gd = ImageDraw.Draw(glow)
gd.text((480, 120), "天宇名戰錄", font=font, anchor="mm", fill=(255, 120, 60, 255))
img = Image.alpha_composite(img, glow.filter(ImageFilter.GaussianBlur(10)))
d = ImageDraw.Draw(img)
d.text((480, 120), "天宇名戰錄", font=font, anchor="mm", fill=(255, 236, 205), stroke_width=5, stroke_fill=(30, 12, 16))
d.text((480, 200), "十三場大戰・依劇情先後", font=sub, anchor="mm", fill=(240, 205, 140), stroke_width=3, stroke_fill=(30, 12, 16))
img.convert("RGB").save(ROOT / "thumb.jpg", quality=88)
print("wrote thumb.jpg")
