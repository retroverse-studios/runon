"""Makes public/art/ from the paintings in art/raw/, which are too large to keep in the repo: python3 tools/art.py. Needs Pillow, numpy and scipy."""
import os
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter
from scipy import ndimage

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); RAW, OUT = os.path.join(ROOT, "art/raw"), os.path.join(ROOT, "public/art")
raw = lambda name: Image.open(os.path.join(RAW, name + ".png")).convert("RGB")


def save(im, name, q=82):
    im.save(os.path.join(OUT, name), quality=q, method=6); print(name, im.size, os.path.getsize(os.path.join(OUT, name)) // 1024, "K")


def pieces(name, least=4000, ink=105):
    """Everything with an ink line round it, cut out along the line, without what touches the edge of the picture"""
    im = raw(name); light = np.asarray(im.convert("L")) > ink; lab, n = ndimage.label(light)
    outside = np.zeros_like(light); edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
    for k in edge: outside |= lab == k
    solid = ndimage.binary_opening(~outside, iterations=2); lab, n = ndimage.label(solid); out = []
    for k, (ys, xs) in enumerate(ndimage.find_objects(lab)):
        m = ndimage.binary_fill_holes(lab[ys, xs] == k + 1)
        if m.sum() < least or ys.start == 0 or xs.start == 0 or ys.stop == im.height or xs.stop == im.width: continue
        a = Image.fromarray((m * 255).astype("uint8")).filter(ImageFilter.GaussianBlur(.8)); p = im.crop((xs.start, ys.start, xs.stop, ys.stop)); p.putalpha(a); out.append(p)
    return out


if __name__ == "__main__":
    # the blanket, wide. The painting has a ragged white edge, which is cut off
    save(raw("close-1").crop((18, 14, 1326, 886)), "wide.webp", 80)
    # and tall, for a phone: less sky, and a longer blanket
    im = raw("high-3"); top = im.crop((6, 380, 762, 700)); wool = im.crop((6, 700, 762, 1402)).resize((756, 880), Image.LANCZOS)
    tall = Image.new("RGB", (756, 1200)); tall.paste(top, (0, 0)); tall.paste(wool, (0, 320)); save(tall, "tall.webp", 80)
    save(raw("bag-2").crop((20, 16, 1324, 876)), "front.webp", 80)
    raw("bag-2").crop((80, 100, 1280, 730)).save(os.path.join(OUT, "card.jpg"), quality=86)
    sack = max(pieces("sack-2"), key=lambda p: p.width * p.height); sack.thumbnail((420, 420)); save(sack, "sack.webp", 86)
    for made, name, turn, size in (("stone", "stone-1", 90, (150, 186)), ("wood", "wood-1", 0, (140, 186)), ("bone", "bone-1", 0, (140, 186))):
        found = pieces(name); strip = Image.new("RGBA", (size[0] * 4, size[1] * 2))
        print(made, len(found), [p.size for p in found])
        for k, p in enumerate(sorted(found, key=lambda p: np.asarray(p.convert("RGB")).std())[:4]): strip.paste(p.rotate(turn, expand=True).resize(size, Image.LANCZOS), (k * size[0], 0))
        strip.paste(ImageEnhance.Brightness(strip.crop((0, 0, strip.width, size[1]))).enhance(.72), (0, size[1]))        # the backs, for the ones that land face down
        save(strip, made + ".webp", 88)
