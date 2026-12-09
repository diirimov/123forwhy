"""Atmosphere, particles, grading, post-processing and beat accents."""
import math, os, sys, functools, bisect
import numpy as np
import skia
import engine as E
from engine import W, H, PAD, paint, linear, radial, poly, smooth, ellipse, tapered, mixc, shade, rgb, soft_dot, vnoise1

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "..", "the_cats_never_danced", "src"))
import score as SCORE   # the approved soundtrack's own event list = exact sync source

SR = 48000
BAR = SCORE.BAR / SR
BEAT = SCORE.BEAT / SR


def bar_t(b):
    return b * BAR


# --------------------------------------------------------------------------- #
# Beat accents straight from the soundtrack score
# --------------------------------------------------------------------------- #
@functools.lru_cache(None)
def _events():
    ev, _ = SCORE.compose()
    out = {"kick": [], "odaiko": [], "chu": [], "hook": [], "hook_acc": [], "shime": [], "hyoshigi": [], "mew": [], "shaku": []}
    for e in ev:
        t = e["t"] / SR
        k = e["inst"]
        if k == "kick":
            out["kick"].append(t)
        elif k == "odaiko" and e["vel"] > 0.6:
            out["odaiko"].append(t)
        elif k in ("chu",) and e["vel"] > 0.7:
            out["chu"].append(t)
        elif k == "sham":
            out["hook"].append(t)
            if e["dur"] >= 2 * SCORE.S16 / SR - 1e-6:
                out["hook_acc"].append(t)
        elif k == "shime":
            out["shime"].append(t)
        elif k == "hyoshigi":
            out["hyoshigi"].append(t)
        elif k == "mew":
            out["mew"].append(t)
        elif k == "shaku":
            out["shaku"].append(t)
    return {k: sorted(set(round(x, 5) for x in v)) for k, v in out.items()}


def acc(t, kind, decay=0.12, window=0.6):
    """Sum of decaying impulses from the given event type, evaluated at time t."""
    ts = _events()[kind]
    i = bisect.bisect_right(ts, t)
    v = 0.0
    j = i - 1
    while j >= 0 and t - ts[j] < window:
        v += math.exp(-(t - ts[j]) / decay)
        j -= 1
    return min(1.5, v)


def last_hit(t, kind):
    ts = _events()[kind]
    i = bisect.bisect_right(ts, t) - 1
    return ts[i] if i >= 0 else -10.0


# --------------------------------------------------------------------------- #
# Atmosphere
# --------------------------------------------------------------------------- #
@functools.lru_cache(None)
def fog_tex(seed=0):
    n = E.fractal_noise(1400, 600, 120, 5, seed, aniso=(3.0, 1.0))
    a = np.clip((n - 0.35) / 0.5, 0, 1) ** 1.4
    y = np.linspace(0, 1, 600)[:, None]
    a *= np.sin(np.pi * y) ** 1.2
    rgba = np.zeros((600, 1400, 4), np.float32)
    rgba[..., :3] = 1.0
    rgba[..., 3] = a
    return E.np_to_image(rgba)


def fog(c, t, y, h, color, alpha=0.35, speed=12.0, seed=0, x_off=0.0):
    img = fog_tex(seed % 3)
    p = skia.Paint(AntiAlias=True)
    p.setColorFilter(skia.ColorFilters.Blend(E.col(color), skia.BlendMode.kModulate))
    p.setAlphaf(float(alpha))
    off = (t * speed + x_off + seed * 300) % 1400
    for k in (-1, 0, 1):
        c.drawImageRect(img, skia.Rect.MakeXYWH(-off + k * 1400 * 1.6 - 200, y - h / 2, 1400 * 1.6, h), skia.SamplingOptions(skia.FilterMode.kLinear), p)


def puff(c, x, y, r, color, a):
    p = skia.Paint(AntiAlias=True)
    p.setColorFilter(skia.ColorFilters.Blend(E.col(color), skia.BlendMode.kModulate))
    p.setAlphaf(float(max(0, min(1, a))))
    c.drawImageRect(soft_dot(), skia.Rect.MakeXYWH(x - r, y - r, 2 * r, 2 * r), skia.SamplingOptions(skia.FilterMode.kLinear), p)


def smoke(c, t, x, y, scale=1.0, color="#7a7e7c", n=26, seed=0, wind=(0.6, -1.0), alpha=0.5, rate=0.12):
    """Rising plume of soft puffs from (x,y); deterministic in t."""
    for i in range(n):
        ph = (t * rate + i / n + seed * 0.37) % 1.0
        age = ph
        wx = wind[0] * age * 420 * scale + vnoise1(t * 0.3 + i, seed + i, 0.6) * 40 * scale * age
        wy = wind[1] * age * 520 * scale
        r = (14 + 120 * age) * scale
        a = alpha * (1 - age) ** 1.3 * min(1, age * 8)
        puff(c, x + wx, y + wy, r, mixc(color, "#2a2c2c", 0.3 * (1 - age)), a)


def dust(c, t, n=60, seed=0, color="#f1ead8", alpha=0.35, area=(0, 0, W, H), size=(1.5, 4.0), drift=(8, -6)):
    r = np.random.default_rng(seed)
    xs = r.uniform(0, 1, n); ys = r.uniform(0, 1, n); ss = r.uniform(*size, n); ph = r.uniform(0, 6.28, n)
    x0, y0, w, h = area
    for i in range(n):
        x = x0 + ((xs[i] * w + drift[0] * t + 18 * math.sin(t * 0.7 + ph[i])) % w)
        y = y0 + ((ys[i] * h + drift[1] * t + 12 * math.sin(t * 0.5 + ph[i] * 2)) % h)
        tw = 0.5 + 0.5 * math.sin(t * 2.1 + ph[i])
        puff(c, x, y, ss[i] * 2.2, color, alpha * tw)


def rays(c, t, x, y, color="#f4ecd4", alpha=0.12, n=5, spread=0.5, length=2200, angle=1.2, seed=0, width=90):
    r = np.random.default_rng(seed)
    for i in range(n):
        a = angle + (i - n / 2) * spread / n + 0.03 * math.sin(t * 0.4 + i)
        w0 = width * r.uniform(0.5, 1.4)
        x1, y1 = x + math.cos(a) * length, y + math.sin(a) * length
        nx, ny = -math.sin(a), math.cos(a)
        pts = [(x - nx * w0 * 0.2, y - ny * w0 * 0.2), (x + nx * w0 * 0.2, y + ny * w0 * 0.2), (x1 + nx * w0 * 2.5, y1 + ny * w0 * 2.5), (x1 - nx * w0 * 2.5, y1 - ny * w0 * 2.5)]
        fl = 0.75 + 0.25 * math.sin(t * 0.9 + i * 1.7)
        c.drawPath(poly(pts), paint(shader=linear((x, y), (x1, y1), [color, color], None, [alpha * fl, 0.0]), blur=w0 * 0.25, blend="Screen"))


def birds(c, t, x0, y0, n=5, seed=0, scale=1.0, color="#22262a", speed=60):
    r = np.random.default_rng(seed)
    for i in range(n):
        bx = x0 + r.uniform(-200, 200) + t * speed * r.uniform(0.8, 1.2)
        by = y0 + r.uniform(-80, 80) + 10 * math.sin(t * 0.8 + i)
        fl = math.sin(t * 9 * r.uniform(0.8, 1.2) + i)
        s = 14 * scale * r.uniform(0.7, 1.2)
        c.drawPath(smooth([(bx - s, by - fl * s * 0.5), (bx, by), (bx + s, by - fl * s * 0.5)], closed=False), paint(color, 0.85, stroke=max(1.2, s * 0.18)))


def rain_streaks(c, t, n=80, seed=0, alpha=0.12):
    r = np.random.default_rng(seed)
    for i in range(n):
        x = (r.uniform(0, W) + t * 140) % W
        y = (r.uniform(0, H) + t * 1600 * r.uniform(0.8, 1.2)) % H
        c.drawLine(x, y, x - 6, y + 40, paint("#d8dde0", alpha, stroke=1.4))


# --------------------------------------------------------------------------- #
# Grading & post
# --------------------------------------------------------------------------- #
GRADES = {
    "dawn": dict(sat=0.78, con=1.06, tint=(0.95, 0.99, 1.06), lift=(0.01, 0.012, 0.02), bloom=0.25),
    "warm": dict(sat=0.8, con=1.05, tint=(1.05, 0.99, 0.9), lift=(0.012, 0.008, 0.0), bloom=0.3),
    "sick": dict(sat=0.62, con=1.08, tint=(0.94, 1.03, 0.97), lift=(0.0, 0.012, 0.008), bloom=0.22),
    "toxic": dict(sat=0.6, con=1.2, tint=(0.93, 1.02, 1.0), lift=(0.0, 0.008, 0.006), bloom=0.3),
    "under": dict(sat=0.7, con=1.12, tint=(0.9, 1.04, 0.98), lift=(0.0, 0.01, 0.006), bloom=0.35),
    "mercury": dict(sat=0.35, con=1.25, tint=(0.95, 1.0, 1.05), lift=(0.0, 0.0, 0.01), bloom=0.5),
    "gray": dict(sat=0.28, con=0.98, tint=(0.98, 1.0, 1.02), lift=(0.012, 0.012, 0.014), bloom=0.15),
}


def mix_grade(a, b, u):
    A, B = GRADES[a], GRADES[b]
    out = {}
    for k in A:
        if isinstance(A[k], tuple):
            out[k] = tuple(x + (y - x) * u for x, y in zip(A[k], B[k]))
        else:
            out[k] = A[k] + (B[k] - A[k]) * u
    return out


def grade_filter(g, flash=0.0, darken=0.0):
    s, k = g["sat"], g["con"]
    lr, lg, lb = 0.2126, 0.7152, 0.0722
    sm = np.array([[lr * (1 - s) + s, lg * (1 - s), lb * (1 - s)],
                   [lr * (1 - s), lg * (1 - s) + s, lb * (1 - s)],
                   [lr * (1 - s), lg * (1 - s), lb * (1 - s) + s]])
    tm = np.diag(g["tint"]) @ sm * k * (1 - darken)
    off = (0.5 * (1 - k) + np.array(g["lift"])) * (1 - darken) + flash
    m = []
    for i in range(3):
        m += [float(tm[i, 0]), float(tm[i, 1]), float(tm[i, 2]), 0.0, float(off[i])]
    m += [0, 0, 0, 1, 0]
    return skia.ColorFilters.Matrix(m)


@functools.lru_cache(None)
def vignette_img(strength=0.62):
    s = E.surface(W, H)
    c = s.getCanvas()
    c.drawRect(skia.Rect.MakeWH(W, H), paint(shader=radial((W / 2, H * 0.46), H * 0.72, ["#000000", "#000000", "#000000"], [0, 0.55, 1], [0, 0.18, strength])))
    return s.makeImageSnapshot()


@functools.lru_cache(None)
def grain_imgs():
    out = []
    for k in range(8):
        r = np.random.default_rng(900 + k)
        n = r.normal(0.5, 0.18, (H // 2, W // 2)).clip(0, 1).astype(np.float32)
        rgba = np.stack([n, n, n, np.ones_like(n)], -1)
        out.append(E.np_to_image(rgba))
    return out


class Post:
    def __init__(self):
        self.s2 = E.surface(W, H)
        self.small = E.surface(W // 4, H // 4)

    def apply(self, src_surface, g, frame, flash=0.0, darken=0.0, grain=0.07, vig=0.62):
        img = src_surface.makeImageSnapshot()
        c = self.s2.getCanvas()
        p = skia.Paint(ColorFilter=grade_filter(g, flash, darken))
        c.drawImage(img, 0, 0, skia.SamplingOptions(), p)
        # bloom: bright-pass at 1/4 res, blurred, screened back
        if g.get("bloom", 0) > 0:
            graded = self.s2.makeImageSnapshot()
            sc = self.small.getCanvas()
            sc.clear(skia.ColorBLACK)
            th = 0.62
            k = 1 / (1 - th)
            bp = skia.Paint(ColorFilter=skia.ColorFilters.Matrix([k, 0, 0, 0, -th * k, 0, k, 0, 0, -th * k, 0, 0, k, 0, -th * k, 0, 0, 0, 1, 0]),
                            ImageFilter=skia.ImageFilters.Blur(6, 6))
            sc.drawImageRect(graded, skia.Rect.MakeWH(W // 4, H // 4), skia.SamplingOptions(skia.FilterMode.kLinear), bp)
            bl = self.small.makeImageSnapshot()
            pp = skia.Paint(BlendMode=skia.BlendMode.kScreen)
            pp.setAlphaf(float(g["bloom"]))
            c.drawImageRect(bl, skia.Rect.MakeWH(W, H), skia.SamplingOptions(skia.FilterMode.kLinear), pp)
        c.drawImage(vignette_img(vig), 0, 0)
        gp = skia.Paint(BlendMode=skia.BlendMode.kOverlay)
        gp.setAlphaf(float(grain))
        c.drawImageRect(grain_imgs()[frame % 8], skia.Rect.MakeWH(W, H), skia.SamplingOptions(skia.FilterMode.kNearest), gp)
        return self.s2
