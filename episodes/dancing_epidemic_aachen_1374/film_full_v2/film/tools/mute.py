"""python3 tools/mute.py src/FILE.js ... [--keep RE] : repaints the palette of a source file for V2, colour by colour (every '#rrggbb' and 'rgba(r,g,b,' in the drawing code): lights come down, colours go grey (yellow and orange most),
shadows turn cool. Ink and other dark colours stay. Run ONCE per file on the colours of V1. --keep RE: lines that match are left alone. As a module: mute((r, g, b)) -> (r, g, b)"""
import sys, re, numpy as np
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]]); M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])
def lin(c): c = np.asarray(c, float) / 255; return np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
def gam(c): c = np.clip(c, 0, 1); return np.where(c <= .0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - .055) * 255
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(min(1, max(0, (x - a) / (b - a))))
def mute(rgb, k=1.0):
    L, a, b = M2 @ np.cbrt(M1 @ lin(rgb)); C, h = np.hypot(a, b), np.degrees(np.arctan2(b, a)) % 360
    yel = np.exp(-(((h - 75) / 38) ** 2)); red = np.exp(-((((h + 180) % 360 - 180 - 22) / 24) ** 2)); L2 = L * (1 - k * .185 * ss(.30, .80, L)); L2 -= k * .035 * ss(.85, 1, L); C2 = C * (1 - k * (.30 + .20 * yel - .10 * red)); a2, b2 = C2 * np.cos(np.radians(h)), C2 * np.sin(np.radians(h)); cool = k * .016 * (1 - ss(.35, .75, L)) * ss(.16, .30, L); a2 -= .4 * cool; b2 -= cool
    return tuple(int(round(v)) for v in gam(np.linalg.inv(M1) @ (np.linalg.inv(M2) @ np.array([L2, a2, b2])) ** 3))
if __name__ == "__main__":
    A = sys.argv[1:]; keep = re.compile(A[A.index("--keep") + 1]) if "--keep" in A else None; F = [q for i, q in enumerate(A) if q != "--keep" and (i == 0 or A[i - 1] != "--keep")]
    for f in F:
        s = open(f).read(); n = [0]
        def hx(m): n[0] += 1; h = m[1]; return "#%02x%02x%02x" % mute([int(h[i:i + 2], 16) for i in (0, 2, 4)])
        def ra(m): n[0] += 1; return "rgba(%d,%d,%d," % mute([int(m[i]) for i in (1, 2, 3)])
        out = []
        for l in s.split("\n"): out.append(l if keep and keep.search(l) else re.sub(r"rgba\((\d+), ?(\d+), ?(\d+),", ra, re.sub(r"#([0-9a-fA-F]{6})\b", hx, l)))
        open(f, "w").write("\n".join(out)); print(f, n[0], "colours")
