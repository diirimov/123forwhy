"""Story props: fish, table & dishes, close-up hands, jar, stretcher, mercury & nerves."""
import math
import numpy as np
import skia
import engine as E
from engine import paint, linear, radial, poly, smooth, ellipse, tapered, blob, mixc, shade, rgb, vnoise1, tremor, clamp


def fish(c, x, y, L, ang=0.0, flex=0.0, sh=None, color="#8f9aa0", eye_dead=False, mouth=0.0, alpha=1.0, tint=None):
    """Silver coastal fish (aji/sardine-like). L = length px. flex bends the body (flapping)."""
    c.save(); c.translate(x, y); c.rotate(math.degrees(ang))
    n = 9
    spine = []
    for i in range(n):
        u = i / (n - 1)
        spine.append((L * (0.5 - u), flex * L * 0.18 * u * u * math.sin(u * 2.2)))
    wid = lambda u: L * 0.13 * math.sin(math.pi * min(1, u * 1.05 + 0.05)) ** 0.8 + L * 0.008
    top, bot = [], []
    for i, (px, py) in enumerate(spine):
        u = i / (n - 1)
        top.append((px, py - wid(u))); bot.append((px, py + wid(u) * 0.9))
    body = smooth(top + bot[::-1], tension=0.5)
    base = rgb(color) if tint is None else mixc(color, tint, 0.4)
    c.drawPath(body, paint(base, alpha))
    c.drawPath(body, paint(shader=linear((0, -L * 0.13), (0, L * 0.12), ["#2c3a48", mixc(base, "#ffffff", 0.3), "#e8ecec"], [0, 0.45, 1]), a=alpha))
    # lateral line + scale glints
    c.drawPath(smooth([(spine[i][0], spine[i][1] + 0.01 * L) for i in range(1, n - 1)], closed=False), paint("#3a4650", 0.5 * alpha, stroke=L * 0.008))
    c.save(); c.clipPath(body, doAntiAlias=True)
    r = np.random.default_rng(int(L))
    for _ in range(10):
        c.drawCircle(r.uniform(-L * 0.35, L * 0.35), r.uniform(-L * 0.05, L * 0.08), L * 0.02, paint("#ffffff", 0.25 * alpha))
    c.restore()
    # tail
    tx, ty = spine[-1]
    c.drawPath(poly([(tx + L * 0.02, ty), (tx - L * 0.14, ty - L * 0.11 + flex * L * 0.05), (tx - L * 0.09, ty), (tx - L * 0.14, ty + L * 0.11 + flex * L * 0.05)]),
               paint(mixc(base, "#2c3a48", 0.4), alpha))
    # fins
    c.drawPath(poly([(-L * 0.02, -wid(0.5) + 2), (-L * 0.16, -wid(0.6) - L * 0.06), (-L * 0.2, -wid(0.62))]), paint("#4a5660", 0.8 * alpha))
    c.drawPath(poly([(L * 0.24, L * 0.03), (L * 0.14, L * 0.09), (L * 0.12, L * 0.04)]), paint("#c8ccc8", 0.7 * alpha))
    # head, gill, eye, mouth
    hx = spine[0][0]
    c.drawPath(smooth([(hx - L * 0.2, -wid(0.18)), (hx - L * 0.16, 0), (hx - L * 0.2, wid(0.18))], closed=False), paint("#4a3a3a", 0.55 * alpha, stroke=L * 0.012))
    c.drawCircle(hx - L * 0.07, -L * 0.025, L * 0.04, paint("#d8d2b8" if not eye_dead else "#b8b8a8", alpha))
    c.drawCircle(hx - L * 0.07, -L * 0.025, L * 0.024, paint("#0a0a0a" if not eye_dead else "#5a5a50", alpha))
    if not eye_dead:
        c.drawCircle(hx - L * 0.078, -L * 0.033, L * 0.008, paint("#ffffff", alpha))
    if mouth > 0:
        c.drawPath(ellipse(hx + L * 0.005, L * 0.02, L * 0.02, L * 0.02 * mouth), paint("#2a1a1a", alpha))
    c.restore()


def steam(c, t, x, y, s=1.0, n=4, alpha=0.18):
    for i in range(n):
        ph = (t * 0.35 + i / n) % 1
        pts = [(x + (i - n / 2) * 8 * s + 12 * s * math.sin(ph * 6 + i + k * 0.6), y - ph * 160 * s - k * 30 * s) for k in range(5)]
        c.drawPath(smooth(pts, closed=False), paint("#f4f0e6", alpha * (1 - ph) * min(1, ph * 5), stroke=8 * s, blur=5 * s))


def bowl(c, x, y, r, col_="#c9c2b0", rim="#2e3e5a", rice=True, tilt=0.0, alpha=1.0):
    c.save(); c.translate(x, y); c.rotate(math.degrees(tilt))
    body = skia.Path()
    body.moveTo(-r, 0); body.cubicTo(-r, r * 0.95, r, r * 0.95, r, 0); body.close()
    c.drawPath(body, paint(col_, alpha))
    c.drawPath(body, paint(shader=linear((-r, 0), (r, 0), ["#000000", "#000000", "#000000"], [0, 0.4, 1], [0.3, 0.0, 0.45]), a=alpha))
    c.drawPath(ellipse(0, r * 0.12, r * 0.95, r * 0.08), paint(rim, 0.8 * alpha, stroke=r * 0.05))
    c.drawPath(ellipse(0, 0, r, r * 0.28), paint(shade(col_, -0.25), alpha))
    if rice:
        c.drawPath(ellipse(0, -r * 0.05, r * 0.9, r * 0.24), paint("#f2efe6", alpha))
        rr = np.random.default_rng(int(r))
        for _ in range(int(r * 0.6)):
            c.drawPath(ellipse(rr.uniform(-r * 0.75, r * 0.75), rr.uniform(-r * 0.2, r * 0.08), r * 0.035, r * 0.015), paint("#d8d4c8", alpha))
    c.drawPath(ellipse(0, r * 0.82, r * 0.35, r * 0.08), paint(shade(col_, -0.4), alpha))
    c.restore()


def chabudai(c, x, y, rx, ry, h, wood="#5a3e28", items=True, t=0.0, scale=1.0, shake=0.0):
    """Round low table. (x,y) = centre of the top surface."""
    for lx in (-0.7, 0.7):
        c.drawRect(skia.Rect.MakeXYWH(x + lx * rx - rx * 0.04, y, rx * 0.08, h), paint(shade(wood, -0.4)))
    c.drawPath(ellipse(x, y + ry * 0.25, rx, ry), paint(shade(wood, -0.45)))
    c.drawPath(ellipse(x, y, rx, ry), paint(wood))
    c.drawPath(ellipse(x, y, rx, ry), paint(shader=radial((x - rx * 0.3, y - ry * 0.4), rx * 1.2, ["#f1c27a", wood], None, [0.35, 0.0])))
    for k in range(5):
        c.drawPath(ellipse(x, y, rx * (0.25 + k * 0.17), ry * (0.25 + k * 0.17)), paint(shade(wood, -0.2), 0.25, stroke=2 * scale))
    if items:
        s = scale
        jx = shake
        # grilled fish on a long plate
        c.drawPath(ellipse(x + rx * 0.05, y + ry * 0.05, rx * 0.32, ry * 0.2), paint("#e2dccb"))
        fish(c, x + rx * 0.05 + jx, y + ry * 0.0, rx * 0.5, 0.05, 0, color="#7a6248", tint="#3a2a1a")
        bowl(c, x - rx * 0.55, y - ry * 0.25, rx * 0.13, rice=True)
        bowl(c, x + rx * 0.55, y - ry * 0.3, rx * 0.12, col_="#6a2e22", rim="#1a1a1a", rice=False)
        bowl(c, x - rx * 0.35, y + ry * 0.45, rx * 0.12, rice=True)
        c.drawPath(ellipse(x + rx * 0.6, y + ry * 0.35, rx * 0.1, ry * 0.12), paint("#3e4a3a"))   # pickles dish
        for k in range(3):
            c.drawCircle(x + rx * (0.57 + k * 0.03), y + ry * (0.32 + (k % 2) * 0.05), rx * 0.025, paint("#c8b84a"))
        # teapot
        c.drawPath(ellipse(x - rx * 0.05, y - ry * 0.55, rx * 0.11, ry * 0.2), paint("#3a3a34"))
        c.drawPath(tapered([(x + rx * 0.05, y - ry * 0.6), (x + rx * 0.14, y - ry * 0.75)], rx * 0.03, rx * 0.015), paint("#3a3a34"))
        steam(c, t, x - rx * 0.55, y - ry * 0.35, s * 0.6, 3)
        steam(c, t + 1.3, x + rx * 0.55, y - ry * 0.4, s * 0.6, 3)


def big_hand(c, x, y, s, ang=0.0, grip=0.5, skin="#c99470", t=0.0, trem=0.0, seed=0, sleeve="#e6e1d6", flip=False):
    """Close-up hand (back of hand view). s = px per hand length. Returns fingertip positions (thumb, index)."""
    c.save(); c.translate(x, y); c.rotate(math.degrees(ang))
    if flip:
        c.scale(-1, 1)
    sk = rgb(skin)
    # forearm + sleeve
    c.drawPath(tapered([(-1.6 * s, 0.05 * s), (-0.35 * s, 0)], 0.42 * s, 0.36 * s), paint(shade(sk, -0.08)))
    c.drawPath(tapered([(-2.2 * s, 0.07 * s), (-0.95 * s, 0.03 * s)], 0.55 * s, 0.5 * s), paint(sleeve))
    c.drawPath(tapered([(-2.2 * s, 0.07 * s), (-0.95 * s, 0.03 * s)], 0.55 * s, 0.5 * s), paint(shader=linear((0, -0.3 * s), (0, 0.3 * s), ["#ffffff", "#000000"], None, [0.15, 0.35])))
    palm = smooth([(-0.4 * s, -0.17 * s), (0.05 * s, -0.22 * s), (0.32 * s, -0.2 * s), (0.36 * s, 0.12 * s), (0.1 * s, 0.2 * s), (-0.4 * s, 0.16 * s)], tension=0.45)
    c.drawPath(palm, paint(sk))
    c.drawPath(palm, paint(shader=linear((0, -0.2 * s), (0, 0.2 * s), [shade(sk, 0.12), shade(sk, -0.3)])))
    for k in range(4):   # tendons
        c.drawLine(-0.3 * s, (-0.1 + k * 0.06) * s, 0.28 * s, (-0.17 + k * 0.1) * s, paint(shade(sk, 0.15), 0.25, stroke=0.02 * s))
    tips = []
    for k in range(4):
        base = (0.3 * s, (-0.15 + k * 0.1) * s)
        tr = trem * tremor(t, 1.0, seed + k * 3, 9 + k)
        a1 = 0.2 + grip * 0.9 + 0.12 * tr + k * 0.05
        l1, l2, l3 = (0.28 - 0.02 * abs(k - 1.2)) * s, 0.18 * s, 0.13 * s
        p1 = (base[0] + math.cos(a1 * 0.6) * l1, base[1] + math.sin(a1 * 0.6) * l1)
        p2 = (p1[0] + math.cos(a1 * 1.3) * l2, p1[1] + math.sin(a1 * 1.3) * l2)
        p3 = (p2[0] + math.cos(a1 * 1.9) * l3, p2[1] + math.sin(a1 * 1.9) * l3)
        w = (0.095 - 0.008 * k) * s
        c.drawPath(tapered([base, p1, p2, p3], w, w * 0.8), paint(shade(sk, -0.04 * k)))
        c.drawPath(tapered([base, p1, p2, p3], w, w * 0.8), paint(shader=linear((0, base[1] - w), (0, base[1] + w), [shade(sk, 0.1), shade(sk, -0.35)]), a=0.6))
        for p in (p1, p2):
            c.drawLine(p[0] - 0.02 * s, p[1] - w * 0.3, p[0] + 0.0 * s, p[1] + w * 0.2, paint(shade(sk, -0.35), 0.5, stroke=0.008 * s))
        c.drawPath(ellipse(p3[0], p3[1], w * 0.32, w * 0.25), paint(shade(sk, 0.25), 0.6))
        tips.append(p3)
    # thumb
    tr = trem * tremor(t, 1.0, seed + 20, 8.3)
    tb = (-0.05 * s, -0.2 * s)
    t1 = (tb[0] + 0.2 * s, tb[1] - 0.12 * s + 0.04 * tr * s)
    t2 = (t1[0] + 0.18 * s, t1[1] + (0.02 + grip * 0.08) * s)
    c.drawPath(tapered([tb, t1, t2], 0.12 * s, 0.09 * s), paint(shade(sk, 0.04)))
    c.restore()
    def W_(p):
        a = ang
        px, py = (-p[0] if flip else p[0]), p[1]
        return (x + px * math.cos(a) - py * math.sin(a), y + px * math.sin(a) + py * math.cos(a))
    return W_(t2), W_(tips[0])


def jar(c, x, y, s, fill=0.7, t=0.0, murk="#5a6a48", tilt=0.0):
    c.save(); c.translate(x, y); c.rotate(math.degrees(tilt))
    body = smooth([(-0.4 * s, -0.8 * s), (-0.45 * s, 0.6 * s), (-0.35 * s, 0.85 * s), (0.35 * s, 0.85 * s), (0.45 * s, 0.6 * s), (0.4 * s, -0.8 * s)], tension=0.3)
    c.drawPath(body, paint("#c8d8d0", 0.25))
    c.save(); c.clipPath(body, doAntiAlias=True)
    lvl = 0.85 * s - fill * 1.6 * s
    c.drawRect(skia.Rect.MakeLTRB(-0.5 * s, lvl + 0.02 * s * math.sin(t * 3), 0.5 * s, 0.9 * s), paint(murk, 0.85))
    r = np.random.default_rng(5)
    for i in range(70):   # swirling particulate
        a = r.uniform(0, 6.28) + t * r.uniform(0.3, 1.2)
        rr = r.uniform(0.05, 0.38) * s
        py = r.uniform(lvl, 0.8 * s)
        c.drawCircle(math.cos(a) * rr, py + math.sin(a * 2) * 0.03 * s, r.uniform(0.006, 0.02) * s, paint(r.choice(["#2a3020", "#c8d0c8", "#8a9070"]), 0.7))
    c.restore()
    c.drawPath(body, paint("#e8f0ec", 0.6, stroke=0.025 * s))
    c.drawPath(tapered([(-0.3 * s, -0.6 * s), (-0.34 * s, 0.6 * s)], 0.05 * s, 0.02 * s), paint("#ffffff", 0.35))
    c.drawRect(skia.Rect.MakeXYWH(-0.42 * s, -0.95 * s, 0.84 * s, 0.17 * s), paint("#6a6a60"))
    c.restore()


def door_stretcher(c, x, y, L, Wd, ang=0.0):
    c.save(); c.translate(x, y); c.rotate(math.degrees(ang))
    c.drawRect(skia.Rect.MakeXYWH(-L / 2, -Wd / 2, L, Wd), paint("#6a5238"))
    for k in range(1, 6):
        c.drawLine(-L / 2 + k * L / 6, -Wd / 2, -L / 2 + k * L / 6, Wd / 2, paint("#3a2a1a", 0.7, stroke=3))
    c.drawRect(skia.Rect.MakeXYWH(-L / 2, -Wd / 2, L, Wd), paint("#2a1e14", stroke=5))
    c.restore()


# --------------------------------------------------------------------------- #
# Mercury droplet & nerve network
# --------------------------------------------------------------------------- #
def mercury_drop(c, x, y, r, t=0.0):
    c.drawPath(ellipse(x, y, r, r * 1.08), paint(shader=radial((x - r * 0.35, y - r * 0.4), r * 1.5, ["#ffffff", "#c9d1d6", "#5a6268", "#1a1e22"], [0, 0.25, 0.7, 1])))
    c.drawPath(ellipse(x + r * 0.2, y + r * 0.45, r * 0.5, r * 0.18), paint("#e8eef0", 0.35))
    c.drawCircle(x, y, r * 2.4, paint("#dfe6ea", 0.15, blur=r))


def make_nerves(seed=0, root=(0, 0), ang=-math.pi / 2, length=320, depth=7, spread=0.55, bounds=None):
    """Random branching tree -> list of segments (p0, p1, level, t_start)."""
    r = np.random.default_rng(seed)
    segs = []
    def grow(p, a, L, d, t0):
        if d == 0 or L < 6:
            return
        n = r.integers(2, 4)
        pts = [p]
        aa = a
        for k in range(n):
            aa += r.uniform(-0.35, 0.35)
            q = (pts[-1][0] + math.cos(aa) * L / n, pts[-1][1] + math.sin(aa) * L / n)
            pts.append(q)
        segs.append((pts, depth - d, t0))
        for b in range(r.integers(2, 4) if d > 2 else r.integers(1, 3)):
            grow(pts[-1], aa + r.uniform(-spread, spread) * 1.6, L * r.uniform(0.55, 0.78), d - 1, t0 + 1)
        if r.random() < 0.5:
            grow(pts[len(pts) // 2], aa + r.choice([-1, 1]) * r.uniform(0.6, 1.2), L * 0.5, d - 2, t0 + 0.5)
    grow(root, ang, length, depth, 0)
    return segs


def draw_nerves(c, segs, reveal, glow=1.0, color="#dfe8ee", width=6.0, pulse=0.0, flicker=0.0, t=0.0):
    """reveal: how many generations are visible (float)."""
    for pts, lvl, t0 in segs:
        vis = clamp(reveal - t0)
        if vis <= 0:
            continue
        k = max(2, int(len(pts) * vis + 0.999))
        sub = pts[:k]
        if vis < 1 and len(sub) >= 2:
            f = len(pts) * vis - (k - 1)
            a, b = pts[k - 2], pts[k - 1]
            sub = sub[:-1] + [(a[0] + (b[0] - a[0]) * clamp(f), a[1] + (b[1] - a[1]) * clamp(f))]
        w = max(0.8, width * (0.78 ** lvl))
        fl = 1.0 - flicker * (0.5 + 0.5 * math.sin(t * 37 + lvl * 3 + pts[0][0]))
        c.drawPath(smooth(sub, closed=False), paint(color, 0.25 * glow * fl, stroke=w * 4, blur=w * 2.5, blend="Screen"))
        c.drawPath(smooth(sub, closed=False), paint(color, 0.9 * fl, stroke=w))
        if pulse > 0:
            u = (t * 1.6 + lvl * 0.13) % 1.0
            idx = min(len(sub) - 1, int(u * len(sub)))
            px, py = sub[idx]
            c.drawCircle(px, py, w * 2.5, paint("#ffffff", 0.7 * pulse, blur=w * 1.5))
