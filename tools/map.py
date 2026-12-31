"""Draws the map of finds from words/finds.txt: python3 tools/map.py [PATH TO ne_50m_land.geojson]
The coast is from Natural Earth, which is in the public domain (https://www.naturalearthdata.com). Writes src/core/map.json."""
import json, math, os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LAND = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "../wake-diver/build/ne_50m_land.geojson")
WIDE, MID, R = 1000, (57.5, -4.0), 37       # how wide the map is, the point in the middle of it, and half a pin and its gap on a small phone
FIELDS = ("id", "at", "when", "name", "where", "says", "tell", "now", "more", "spelt")


# a name that is too wide for its land is written on the sea beside it
LABELS = (("Greenland", 73.5, -38), ("Iceland", 64.9, -18.6), ("Norway", 65.6, 2.5, 1), ("Sweden", 64.9, 17.0), ("Finland", 63.5, 27), ("Ireland", 53.6, -15.5, 1), ("Scotland", 58.6, -12.2, 1), ("Germany", 50.7, 10.5), ("France", 47.6, 1.2), ("Spain", 41.6, -4.2), ("Ukraine", 49.6, 31), ("Turkey", 39.2, 31.2))


def flat(lat, lon):
    """Lambert's map of equal areas, round MID"""
    a, b, a0, b0 = (math.radians(v) for v in (lat, lon, *MID)); c = 1 + math.sin(a0) * math.sin(a) + math.cos(a0) * math.cos(a) * math.cos(b - b0)
    k = math.sqrt(2 / max(c, 1e-6)); return k * math.cos(a) * math.sin(b - b0), -k * (math.cos(a0) * math.sin(a) - math.sin(a0) * math.cos(a) * math.cos(b - b0))


def finds():
    out = []
    for block in open(os.path.join(ROOT, "words/finds.txt")).read().split("\n\n"):
        f = dict(l.split(": ", 1) for l in block.split("\n") if l and not l.startswith("#"))
        if not f: continue
        assert set(f) <= set(FIELDS) and set(FIELDS[:-1]) <= set(f), f; out.append(f)
    return out


def main():
    F = finds(); P = [flat(*map(float, f["at"].split(", "))) for f in F]; edge = (.075, .055, .075, .045)
    x0, y0, x1, y1 = min(p[0] for p in P) - edge[0], min(p[1] for p in P) - edge[1], max(p[0] for p in P) + edge[2], max(p[1] for p in P) + edge[3]
    k = WIDE / (x1 - x0); high = round((y1 - y0) * k); to = lambda p: ((p[0] - x0) * k, (p[1] - y0) * k)
    path = ""
    for f in json.load(open(LAND))["features"]:
        g = f["geometry"]
        for poly in [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]:
            for ring in poly:
                pts = [to(flat(b, a)) for a, b, *_ in ring]
                if not any(-60 < x < WIDE + 60 and -60 < y < high + 60 for x, y in pts): continue
                keep = [pts[0]]
                for p in pts[1:]:
                    near = -80 < p[0] < WIDE + 80 and -80 < p[1] < high + 80
                    if math.dist(p, keep[-1]) > (1.4 if near else 60): keep.append(p)
                area = abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(keep, keep[1:] + keep[:1]))) / 2
                if len(keep) > 2 and area > 5: path += "M" + "L".join(f"{x:.0f} {y:.0f}" if not (-80 < x < WIDE + 80 and -80 < y < high + 80) else f"{x:.1f} {y:.1f}" for x, y in keep) + "Z"
    # each pin near its place, and none on top of another: they push each other aside, and a thread pulls them back
    at = [to(p) for p in P]; pin = [[x + .01 * i, y - .013 * i] for i, (x, y) in enumerate(at)]
    for step in range(6000):
        for i, p in enumerate(pin):
            if step < 5000:
                for d in (0, 1): p[d] += (at[i][d] - p[d]) * .01
        for i in range(len(pin)):
            for j in range(i):
                dx, dy = pin[i][0] - pin[j][0], pin[i][1] - pin[j][1]; d = math.hypot(dx, dy) or .01
                if d < 2 * R:
                    m = (2 * R - d) / 2 / d
                    for q, s in ((pin[i], 1), (pin[j], -1)): q[0] += s * dx * m; q[1] += s * dy * m
        for p in pin: p[0] = min(max(p[0], R), WIDE - R); p[1] = min(max(p[1], R), high - R)
    least = min(math.dist(a, b) for i, a in enumerate(pin) for b in pin[:i]); assert least > 2 * R - 1, least
    names = [dict(name=n, at=[round(v) for v in to(flat(a, b))], sea=bool(sea)) for n, a, b, *sea in LABELS]
    for f, a, p in zip(F, at, pin):
        f["at"] = [round(v, 1) for v in a]; f["pin"] = [round(v, 1) for v in p]; f["more"] = [dict(zip(("name", "href"), l.split(" = "))) for l in f["more"].split("; ")]; f["spelt"] = f.get("spelt", "").split()
    json.dump({"high": high, "land": path, "names": names, "finds": F}, open(os.path.join(ROOT, "src/core/map.json"), "w"), ensure_ascii=False, separators=(",", ":"))
    print(len(F), "finds,", f"{WIDE}x{high},", len(path) // 1024, "K of coast; furthest pin from its place", round(max(math.dist(a, p) for a, p in zip(at, pin))))


if __name__ == "__main__": main()
