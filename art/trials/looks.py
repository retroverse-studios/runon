"""Three looks for a throw of the whole bag, side by side: python3 art/trials/looks.py. Needs Chrome, Pillow, and ../runon-2600 for the runes.
The backgrounds were painted. The stones and the runes on them are drawn here."""
import math, os, random, subprocess, sys, tempfile
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE)); CART = os.path.join(ROOT, "..", "runon-2600")
sys.path.insert(0, os.path.join(CART, "tools"))
import web_data
DATA = web_data.everything(); ELDER = DATA["runes"][:24]; W, H = 1344, 896
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
# name, painting, the middle of the cloth, half its width and height, how far the view is tipped, stone size, panel colours, the line under the name
LOOKS = [
    ("1. The wool cloth", "wool-3.png", (640, 450), (440, 275), 1, .62, ("#f6efdf", "#2b2119", "#8d2430"), "photo"),
    ("2. The museum drawer", "drawer-1.png", (690, 455), (430, 265), 1, .60, ("#f7f5ef", "#23262a", "#7a5a1e"), "photo"),
    ("3. Under the tree", "snow-2.png", (735, 580), (350, 175), .66, .56, ("#0d1c2b", "#eef3ea", "#7fe0a4"), "paint"),
]


def throw(seed, rx, ry, need):
    """Where 24 stones come to rest, which are face up, and how they are turned. Never upside down, so every rune can be read"""
    rnd = random.Random(seed); at = []
    for k in range(24):
        a, d = rnd.random() * math.tau, math.sqrt(rnd.random()) * .97; at.append([rx * d * math.cos(a), ry * d * math.sin(a)])
    for _ in range(500):
        for i in range(24):
            for j in range(i):
                dx, dy = at[i][0] - at[j][0], (at[i][1] - at[j][1]) * need[0] / need[1]; d = math.hypot(dx, dy) or 1
                if d < need[0]:
                    p = (need[0] - d) / d * .5; at[i][0] += dx * p; at[j][0] -= dx * p; at[i][1] += dy * p * need[1] / need[0]; at[j][1] -= dy * p * need[1] / need[0]
            r = math.hypot(at[i][0] / rx, at[i][1] / ry)
            if r > 1: at[i][0] /= r; at[i][1] /= r
    up = [rnd.random() < .5 for _ in range(24)]; turn = [rnd.uniform(-34, 34) for _ in range(24)]; order = rnd.sample(range(24), 24)
    return [dict(rune=ELDER[k], n=k + 1, x=x, y=y, up=u, turn=t) for (x, y), u, t, k in zip(at, up, turn, order)]


def blob(rnd):
    """The outline of a pebble, about 100 by 130"""
    p = [(50 + 47 * (1 + rnd.uniform(-.05, .05)) * math.copysign(abs(math.cos(a)) ** .82, math.cos(a)), 65 + 62 * (1 + rnd.uniform(-.05, .05)) * math.copysign(abs(math.sin(a)) ** .82, math.sin(a))) for a in (math.tau * k / 14 for k in range(14))]
    d = f"M{(p[0][0] + p[-1][0]) / 2:.1f} {(p[0][1] + p[-1][1]) / 2:.1f}"
    for k in range(14): a, b = p[k], p[(k + 1) % 14]; d += f"Q{a[0]:.1f} {a[1]:.1f} {(a[0] + b[0]) / 2:.1f} {(a[1] + b[1]) / 2:.1f}"
    return d + "Z"


def stone(s, kind, seed, flat=1):
    rnd = random.Random(seed); d = blob(rnd); tone = rnd.choice(["#a9a69e", "#b7b1a4", "#9b9c9b", "#aeb0ad", "#bcb6ac"]); cuts = ""
    if s["up"]:
        lines = "".join('<polyline points="' + " ".join(f"{26 + a * 7.6:g},{25 + b * 6.7:g}" for a, b in ln) + '"/>' for ln in s["rune"]["lines"])
        base = 'fill="none" stroke-linecap="round" stroke-linejoin="round"'
        cuts = (f'<g {base} stroke="#fff" stroke-opacity=".5" stroke-width="8.5" transform="translate(1.4 1.7)">{lines}</g><g {base} stroke="#3d0b07" stroke-width="8.5">{lines}</g><g {base} stroke="#8e2015" stroke-width="5" transform="translate(.8 1)">{lines}</g>' if kind == "photo" else
                f'<g {base} stroke="#5e1208" stroke-width="9.5">{lines}</g><g {base} stroke="#d8492a" stroke-width="4" transform="translate(-.6 -.6)">{lines}</g>')
    body = f'<path d="{d}" fill="{tone}" filter="url(#{kind})"/>' + (f'<path d="{d}" fill="none" stroke="#20242c" stroke-width="3" opacity=".75"/>' if kind == "paint" else "")
    return f'<g transform="scale(1 {.55 + .45 * flat:.3f}) rotate({s["turn"]:.1f}) translate(-50 -65)"><path d="{d}" fill="#000" opacity=".5" transform="translate(5 8)" filter="url(#soft)"/>{body}{cuts}</g>'


FILTERS = '''<defs><filter id="soft" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5"/></filter>
<filter id="photo" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".35" numOctaves="4" seed="4" result="n"/><feGaussianBlur in="SourceAlpha" stdDeviation="9" result="b"/><feComposite in="b" in2="n" operator="arithmetic" k1=".16" k2=".9" result="h"/><feDiffuseLighting in="h" surfaceScale="17" diffuseConstant="1.12" lighting-color="#fffaf0" result="l"><feDistantLight azimuth="232" elevation="52"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1.12" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter>
<filter id="paint" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency=".03 .07" numOctaves="3" seed="8" result="n"/><feGaussianBlur in="SourceAlpha" stdDeviation="11" result="b"/><feComposite in="b" in2="n" operator="arithmetic" k1=".6" k2=".7" result="h"/><feDiffuseLighting in="h" surfaceScale="20" diffuseConstant="1.15" lighting-color="#ffe2a8" result="l"><feDistantLight azimuth="195" elevation="50"/></feDiffuseLighting><feComposite in="l" in2="SourceGraphic" operator="arithmetic" k1="1.15" result="m"/><feComposite in="m" in2="SourceAlpha" operator="in"/></filter></defs>'''


def page(look, seed):
    title, bg, (cx, cy), (rx, ry), flat, size, (paper, ink, hot), kind = look
    all_ = throw(seed, rx, ry, (104 * size + 16, 150 * size * (.55 + .45 * flat) + 14)); up = sorted((s for s in all_ if s["up"]), key=lambda s: math.hypot(s["x"], s["y"] / flat)); near = up[:3]
    svg = ""
    for k, s in enumerate(sorted(all_, key=lambda s: s["y"])):
        x, y = cx + s["x"], cy + s["y"]; ring = f'<ellipse rx="66" ry="{80 * flat:.0f}" fill="{hot}" opacity=".5" filter="url(#soft)"/>' if s in near else ""
        svg += f'<g transform="translate({x:.0f} {y:.0f}) scale({size})">{ring}{stone(s, kind, seed * 100 + k, flat)}</g>'
        if s["up"]: svg += f'<text x="{x:.0f}" y="{y + 67 * size * (.55 + .45 * flat) + 11:.0f}" text-anchor="middle" class="tag">{s["rune"]["name"]} {s["n"]}</text>'
    side = "".join(f'<div class="r"><svg viewBox="-60 -75 120 150">{FILTERS}{stone({**s, "turn": 0}, kind, 7 + k)}</svg><div><h2>{s["rune"]["name"]} <small>{s["n"]} of 24, {s["rune"]["means"].lower()}</small></h2><p>{s["rune"]["now"]}</p></div></div>' for k, s in enumerate(near))
    print(title, [s["rune"]["name"] for s in near], len(up), "up")
    return f'''<!doctype html><meta charset="utf-8"><style>@font-face{{font-family:L;src:url("file://{CART}/site/fonts/limelight-latin-400-normal.woff2")}}@font-face{{font-family:A;src:url("file://{CART}/site/fonts/alegreya-sans-latin-400-normal.woff2")}}
body{{margin:0;width:1840px;height:{H}px;display:flex;background:{paper};color:{ink};font:23px/30px A,sans-serif;overflow:hidden}}.tag{{font:700 15px A,sans-serif;fill:{"#fff" if kind == "paint" else "#1d1a16"};paint-order:stroke;stroke:{"#0b1420" if kind == "paint" else "#fffaf0"};stroke-width:4px;stroke-opacity:.85}}
.side{{width:420px;padding:40px 38px}}h1{{font:400 40px/44px L;color:{hot};margin:0 0 6px}}.s{{opacity:.8;margin:0 0 26px}}h2{{font:400 27px/30px L;margin:0 0 4px}}small{{display:block;font:18px/24px A;opacity:.75}}.r{{display:flex;gap:18px;margin-bottom:24px}}.r svg{{width:88px;flex:none;height:112px}}p{{margin:0}}</style>
<svg width="{W}" height="{H}" viewBox="0 0 {W} {H}">{FILTERS}<image href="file://{ROOT}/art/raw/{bg}" width="{W}" height="{H}"/>{svg}</svg><div class="side"><h1>Nearest to you</h1><p class="s">{len(up)} landed face up. Read these three first.</p>{side}</div>'''


if __name__ == "__main__":
    seed = int(sys.argv[1]) if len(sys.argv) > 1 else 5; tmp = tempfile.mkdtemp(); jobs = []
    for k, look in enumerate(LOOKS):
        f = f"{tmp}/{k}.html"; open(f, "w").write(page(look, seed))
        jobs.append(subprocess.Popen([CHROME, "--headless=new", f"--user-data-dir={tmp}/c{k}", "--allow-file-access-from-files", "--hide-scrollbars", f"--window-size=1840,{H}", f"--screenshot={tmp}/{k}.png", "file://" + f], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL))
    for j in jobs: j.wait(60)
    out = Image.new("RGB", (1840, 3 * H + 40), "#111")
    for k in range(3): out.paste(Image.open(f"{tmp}/{k}.png").convert("RGB"), (0, k * (H + 20)))
    out.save(os.path.join(HERE, "looks.jpg"), quality=88)
