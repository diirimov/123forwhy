"""Environment builders: prerendered parallax layers for each location and palette."""
import math, os, pickle
import numpy as np
import skia
import engine as E
from engine import (W, H, PAD, LW, LH, paint, linear, radial, poly, smooth, ellipse, tapered, blob, mixc, shade, rgb,
                    Proj, fogged, surface, painterly, blur_image, fractal_noise, np_to_image, text)

CACHE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "assets", "cache")
os.makedirs(CACHE, exist_ok=True)

# --------------------------------------------------------------------------- #
# Palettes (story colour progression)
# --------------------------------------------------------------------------- #
PAL = {
    "dawn": dict(sky_top="#3d4a5c", sky_mid="#7d8b98", horizon="#c4c6bf", glow="#d8c9a8", fog="#9aa6ae",
                 sea="#55687a", sea_hi="#a9b5b8", mount="#55606c", wood="#3f342c", wood_l="#5a4a3c",
                 plaster="#b3ad9f", roof="#353b44", ground="#5b544b", key="#efe6d2", shadow="#1d2430",
                 lantern="#e9b25c", cloud_hi="#cdd0cc", cloud_lo="#5c6774"),
    "sick": dict(sky_top="#2f3b3a", sky_mid="#5e6e68", horizon="#a3ad9b", glow="#b9bf9a", fog="#7f8f86",
                 sea="#46594f", sea_hi="#8f9e8a", mount="#45544e", wood="#33302a", wood_l="#4b463b",
                 plaster="#999e8c", roof="#2e3536", ground="#4d4d42", key="#dfe3c4", shadow="#151c1c",
                 lantern="#c9b45c", cloud_hi="#b6bda8", cloud_lo="#4c5a55"),
    "toxic": dict(sky_top="#1f2528", sky_mid="#4c5658", horizon="#9ba29a", glow="#c9cbb0", fog="#6c7774",
                  sea="#3c463c", sea_hi="#a9b0a0", mount="#353e3d", wood="#2b2a27", wood_l="#3f3d38",
                  plaster="#8a8d84", roof="#262b2e", ground="#3f3e37", key="#e8ecdf", shadow="#0d1112",
                  lantern="#b8a868", cloud_hi="#a6aca2", cloud_lo="#3a4244"),
    "gray": dict(sky_top="#4a4f54", sky_mid="#7b8084", horizon="#b0b2b0", glow="#c2c2bc", fog="#91969a",
                 sea="#5d6468", sea_hi="#a5aaab", mount="#62686d", wood="#3e3c3a", wood_l="#565350",
                 plaster="#a4a39e", roof="#3b3e42", ground="#58564f", key="#e0e0da", shadow="#22262a",
                 lantern="#a09a88", cloud_hi="#bfc1bf", cloud_lo="#5d6266"),
}


# --------------------------------------------------------------------------- #
# Layer container
# --------------------------------------------------------------------------- #
class Set:
    def __init__(self, name):
        self.name = name
        self.layers = []          # (name, depth, image)
        self.meta = {}

    def add(self, name, depth, img):
        self.layers.append((name, depth, img))

    def layer(self, name):
        for n, d, i in self.layers:
            if n == name:
                return d, i
        return None


def new_canvas():
    s = surface()
    c = s.getCanvas()
    c.translate(PAD, PAD)
    return s, c


def finish(s, tex=0.08, seed=0, blur=0.0):
    img = s.makeImageSnapshot()
    if tex:
        img = painterly(img, tex, seed)
    if blur:
        img = blur_image(img, blur)
    return img


def cached(key, builder):
    fn = os.path.join(CACHE, key)
    if os.path.exists(fn + ".pkl"):
        st = pickle.load(open(fn + ".pkl", "rb"))
        out = Set(st["name"]); out.meta = st["meta"]
        for n, d in st["layers"]:
            out.add(n, d, skia.Image.open(f"{fn}__{n}.png"))
        return out
    st = builder()
    for n, d, img in st.layers:
        img.save(f"{fn}__{n}.png", skia.kPNG)
    pickle.dump(dict(name=st.name, meta=st.meta, layers=[(n, d) for n, d, _ in st.layers]), open(fn + ".pkl", "wb"))
    return st


def on_quad(canvas, quad, w, h, fn):
    """Draw fn(canvas) in a w x h local space, mapped (with perspective) onto the screen quad (tl,tr,br,bl)."""
    m = skia.Matrix()
    src = [skia.Point(0, 0), skia.Point(w, 0), skia.Point(w, h), skia.Point(0, h)]
    dst = [skia.Point(*q) for q in quad]
    if not m.setPolyToPoly(src, dst):
        return
    canvas.save(); canvas.concat(m); fn(canvas); canvas.restore()


# --------------------------------------------------------------------------- #
# Sky / clouds / sea / mountains
# --------------------------------------------------------------------------- #
def sky_image(pal, horizon_y, seed=0, w=LW, h=LH, cover=0.55, glow_x=0.3):
    """Overcast painterly sky with lit cloud masses (numpy)."""
    y = (np.arange(h)[:, None] - PAD) / H
    hz = (horizon_y) / H
    t = np.clip(y / max(hz, 1e-3), 0, 1)
    top, mid, hor = rgb(pal["sky_top"]), rgb(pal["sky_mid"]), rgb(pal["horizon"])
    base = np.where(t[..., None] < 0.6, top + (mid - top) * (t[..., None] / 0.6), mid + (hor - mid) * ((t[..., None] - 0.6) / 0.4))
    base = np.broadcast_to(base, (h, w, 3)).copy()
    gx = (np.arange(w)[None, :] - PAD) / W
    glow = np.exp(-((gx - glow_x) ** 2) / 0.08 - ((t - 1) ** 2) / 0.05)
    base += (rgb(pal["glow"]) - base) * (glow[..., None] * 0.55)
    n = fractal_noise(w, h, 260, 6, seed, aniso=(2.6, 1.0))
    n2 = fractal_noise(w, h, 260, 6, seed, aniso=(2.6, 1.0))
    n2 = np.roll(n, (-14, 10), (0, 1))
    m = np.clip((n - (1 - cover)) / 0.22, 0, 1) * np.clip(1.2 - t * 0.9, 0, 1)
    lit = np.clip((n - n2) * 5 + 0.5, 0, 1)
    cc = rgb(pal["cloud_lo"]) + (rgb(pal["cloud_hi"]) - rgb(pal["cloud_lo"])) * lit[..., None]
    cc = cc * (0.75 + 0.25 * t[..., None]) + base * 0.25
    out = base * (1 - m[..., None] * 0.85) + cc * (m[..., None] * 0.85)
    out = np.concatenate([out, np.ones((h, w, 1))], axis=2)
    return np_to_image(out.astype(np.float32))


def mountains(canvas, pal, horizon, layers=3, seed=0, x0=-PAD, x1=W + PAD, height=(90, 230), fog_k=(0.75, 0.45, 0.2)):
    r = np.random.default_rng(seed)
    for k in range(layers):
        hh = height[1] - (height[1] - height[0]) * k / max(1, layers - 1)
        xs = np.linspace(x0, x1, 60)
        ys = horizon - hh * (0.45 + 0.55 * fractal_noise(60, 1, 14, 3, seed + k)[0]) * (1 + 0.15 * np.sin(xs / 180 + k))
        pts = [(x0, horizon + 4)] + list(zip(xs, ys)) + [(x1, horizon + 4)]
        c = mixc(pal["mount"], pal["fog"], fog_k[min(k, len(fog_k) - 1)])
        canvas.drawPath(smooth(pts, tension=0.3), paint(c))
        # ridge light
        canvas.drawPath(smooth(list(zip(xs, ys)), closed=False), paint(mixc(c, pal["key"], 0.25), 0.35, stroke=2))


def factory_silhouette(canvas, pal, x, base_y, s=1.0, fogk=0.55, lights=True):
    """Distant factory on the shore: sheds, tanks, chimneys. Returns chimney tops for smoke."""
    c = mixc("#2c3134", pal["fog"], fogk)
    tops = []
    blocks = [(-160, 60, 80), (-90, 45, 120), (20, 70, 95), (110, 40, 60), (-40, 30, 140)]
    for bx, bh, bw in blocks:
        canvas.drawRect(skia.Rect.MakeXYWH(x + bx * s, base_y - bh * s, bw * s, bh * s), paint(c))
        canvas.drawPath(poly([(x + bx * s, base_y - bh * s), (x + (bx + bw / 2) * s, base_y - (bh + 14) * s), (x + (bx + bw) * s, base_y - bh * s)]), paint(c))
    for cx_, ch in [(-120, 230), (-70, 260), (40, 300), (75, 210)]:
        canvas.drawPath(poly([(x + (cx_ - 7) * s, base_y), (x + (cx_ - 4) * s, base_y - ch * s), (x + (cx_ + 4) * s, base_y - ch * s), (x + (cx_ + 7) * s, base_y)]),
                        paint(c))
        canvas.drawRect(skia.Rect.MakeXYWH(x + (cx_ - 5) * s, base_y - (ch - 20) * s, 10 * s, 4 * s), paint(mixc(c, pal["key"], 0.2)))
        tops.append((x + cx_ * s, base_y - ch * s))
    for tx in (-10, 60):
        canvas.drawPath(ellipse(x + tx * s, base_y - 30 * s, 22 * s, 30 * s), paint(c))
    if lights:
        for k in range(9):
            canvas.drawCircle(x + (-150 + k * 34) * s, base_y - (18 + (k % 3) * 14) * s, 1.6 * s, paint(pal["lantern"], 0.7))
    return tops


# --------------------------------------------------------------------------- #
# Japanese facade (2D, mapped onto planes)
# --------------------------------------------------------------------------- #
KANJI_SIGNS = ["魚", "酒", "米", "薬", "湯", "茶", "網", "塩"]
NOREN_TXT = ["鮮魚", "めし", "酒", "ゆ", "菓子", "", "", ""]


def facade2d(c, Lc, Hc, pal, r, lit=0.0, fogc=None, fogt=0.0, detail=1.0, doors_open=False):
    """Draw a two-storey machiya front in a Lc x Hc (cm) box, y down from the roof line."""
    def F(col_):
        return mixc(col_, fogc, fogt) if fogc is not None else rgb(col_)
    wood = shade(pal["wood"], r.uniform(-0.15, 0.12))
    plast = shade(pal["plaster"], r.uniform(-0.12, 0.05))
    g0 = Hc - 250            # ground floor top (from top)
    c.drawRect(skia.Rect.MakeWH(Lc, Hc), paint(F(wood)))
    # upper floor: plaster panels with wooden posts or lattice window
    up_style = r.integers(0, 3)
    if up_style == 0:
        c.drawRect(skia.Rect.MakeXYWH(10, 60, Lc - 20, g0 - 120), paint(F(plast)))
        for x in np.arange(10, Lc - 10, Lc / 4):
            c.drawRect(skia.Rect.MakeXYWH(x, 60, 12, g0 - 120), paint(F(shade(wood, -0.1))))
        # shoji window with lattice + rail
        wx, ww = Lc * 0.3, Lc * 0.42
        c.drawRect(skia.Rect.MakeXYWH(wx, 120, ww, g0 - 230), paint(F(mixc("#e9e2cf", pal["lantern"], r.uniform(0, 0.35)))))
        if detail > 0.3:
            for x in np.arange(wx, wx + ww, 22):
                c.drawRect(skia.Rect.MakeXYWH(x, 120, 3, g0 - 230), paint(F(shade(wood, 0.1))))
            for y in np.arange(120, g0 - 110, 30):
                c.drawRect(skia.Rect.MakeXYWH(wx, y, ww, 3), paint(F(shade(wood, 0.1))))
        c.drawRect(skia.Rect.MakeXYWH(wx - 20, g0 - 120, ww + 40, 8), paint(F(shade(wood, -0.2))))
        for x in np.arange(wx - 20, wx + ww + 20, 14):
            c.drawRect(skia.Rect.MakeXYWH(x, g0 - 112, 4, 40), paint(F(shade(wood, -0.2))))
    else:
        c.drawRect(skia.Rect.MakeXYWH(30, 80, Lc - 60, g0 - 150), paint(F(shade(wood, -0.45))))
        # warm or dark window glow
        if r.random() < 0.45:
            c.drawRect(skia.Rect.MakeXYWH(30, 80, Lc - 60, g0 - 150), paint(F(mixc(pal["lantern"], wood, 0.55)), 0.75))
        if detail > 0.4:
            for x in np.arange(30, Lc - 30, 9 if detail > 0.8 else 18):
                c.drawRect(skia.Rect.MakeXYWH(x, 80, 3.5, g0 - 150), paint(F(shade(wood, 0.15))))
        c.drawRect(skia.Rect.MakeXYWH(25, g0 - 75, Lc - 50, 10), paint(F(shade(wood, 0.1))))
    # beams
    c.drawRect(skia.Rect.MakeXYWH(0, g0 - 18, Lc, 18), paint(F(shade(wood, -0.25))))
    # ground floor: koshi lattice + door + noren
    c.drawRect(skia.Rect.MakeXYWH(0, g0, Lc, 250), paint(F(shade(wood, -0.5))))
    door_x = r.uniform(0.2, 0.5) * Lc
    door_w = min(180, Lc * 0.4)
    interior = mixc("#1a1612", pal["lantern"], 0.25 if r.random() < 0.5 else 0.05)
    c.drawRect(skia.Rect.MakeXYWH(door_x, g0 + 10, door_w, 240), paint(F(interior)))
    if detail > 0.3:
        step = 7 if detail > 0.8 else 14
        for x in np.arange(6, Lc - 6, step):
            if door_x - 4 < x < door_x + door_w + 4 and (doors_open or r.random() < 0.0):
                continue
            if door_x - 4 < x < door_x + door_w + 4:
                continue
            c.drawRect(skia.Rect.MakeXYWH(x, g0 + 18, 3.2, 215), paint(F(shade(wood, 0.25 + 0.1 * r.random()))))
        for yy in (g0 + 70, g0 + 160):
            c.drawRect(skia.Rect.MakeXYWH(0, yy, door_x, 5), paint(F(shade(wood, 0.1))))
            c.drawRect(skia.Rect.MakeXYWH(door_x + door_w, yy, Lc, 5), paint(F(shade(wood, 0.1))))
    # noren over the door
    txt = NOREN_TXT[r.integers(0, len(NOREN_TXT))]
    ncol = ["#2e3d5c", "#e8e2d4", "#5a2a2a", "#2e3d5c"][r.integers(0, 4)]
    nh = 95
    for k in range(3):
        nx = door_x + k * door_w / 3
        c.drawRect(skia.Rect.MakeXYWH(nx + 2, g0 + 6, door_w / 3 - 4, nh), paint(F(ncol)))
        c.drawRect(skia.Rect.MakeXYWH(nx + 2, g0 + 6, door_w / 3 - 4, nh), paint(F(shade(ncol, -0.4)), 0.5, stroke=2))
    if txt and detail > 0.3:
        tcol = "#efe9dc" if ncol != "#e8e2d4" else "#2b2b30"
        for k, ch in enumerate(txt[:3]):
            text(c, ch, door_x + (k + 0.5) * door_w / len(txt[:3]), g0 + 6 + nh * 0.62, 46, face="jp", c=F(tcol))
    # hanging vertical sign board
    if r.random() < 0.6 and detail > 0.3:
        sx = r.uniform(0.05, 0.12) * Lc if door_x > Lc * 0.3 else Lc * 0.8
        c.drawRect(skia.Rect.MakeXYWH(sx, 70, 50, 190), paint(F("#d9ceb4")))
        c.drawRect(skia.Rect.MakeXYWH(sx, 70, 50, 190), paint(F("#2a2420"), 1, stroke=4))
        ch = KANJI_SIGNS[r.integers(0, len(KANJI_SIGNS))]
        text(c, ch, sx + 25, 155, 40, face="jp", c=F("#1d1a18"))
        ch2 = KANJI_SIGNS[r.integers(0, len(KANJI_SIGNS))]
        text(c, ch2, sx + 25, 215, 40, face="jp", c=F("#1d1a18"))
    # base stones
    c.drawRect(skia.Rect.MakeXYWH(0, Hc - 14, Lc, 14), paint(F(shade(pal["ground"], -0.3))))
    # eave shadow under roofs
    c.drawRect(skia.Rect.MakeWH(Lc, 60), paint(shader=linear((0, 0), (0, 60), ["#000000", "#000000"], None, [0.55, 0])))
    c.drawRect(skia.Rect.MakeXYWH(0, g0, Lc, 60), paint(shader=linear((0, g0), (0, g0 + 60), ["#000000", "#000000"], None, [0.5, 0])))
    return g0


def tiles2d(c, Lc, Dc, pal, fogc=None, fogt=0.0, detail=1.0):
    """Kawara tile roof texture in Lc (along street) x Dc (down the slope)."""
    F = (lambda x: mixc(x, fogc, fogt)) if fogc is not None else rgb
    roof = pal["roof"]
    c.drawRect(skia.Rect.MakeWH(Lc, Dc), paint(F(roof)))
    c.drawRect(skia.Rect.MakeWH(Lc, Dc), paint(shader=linear((0, 0), (0, Dc), [F(shade(roof, 0.25)), F(shade(roof, -0.3))])))
    if detail > 0.3:
        step = 16 if detail > 0.7 else 32
        for x in np.arange(0, Lc, step):
            c.drawRect(skia.Rect.MakeXYWH(x, 0, 5, Dc), paint(F(shade(roof, 0.3)), 0.7))
            c.drawRect(skia.Rect.MakeXYWH(x + 5, 0, 3, Dc), paint(F(shade(roof, -0.4)), 0.6))
    c.drawRect(skia.Rect.MakeXYWH(0, Dc - 10, Lc, 10), paint(F(shade(roof, -0.5))))
    c.drawRect(skia.Rect.MakeXYWH(0, 0, Lc, 6), paint(F(pal["key"]), 0.35))


def rafters2d(c, Lc, Dc, pal, fogc=None, fogt=0.0, detail=1.0):
    """Underside of an eave seen from below: dark boards with rafters (taruki) + tile lip."""
    F = (lambda x: mixc(x, fogc, fogt)) if fogc is not None else rgb
    w = shade(pal["wood"], -0.35)
    c.drawRect(skia.Rect.MakeWH(Lc, Dc), paint(F(w)))
    c.drawRect(skia.Rect.MakeWH(Lc, Dc), paint(shader=linear((0, 0), (0, Dc), [F("#000000"), F(shade(w, 0.2))], None, [0.6, 0.1])))
    if detail > 0.3:
        step = 22 if detail > 0.7 else 44
        for x in np.arange(4, Lc, step):
            c.drawRect(skia.Rect.MakeXYWH(x, 0, 7, Dc), paint(F(shade(pal["wood"], -0.1)), 0.9))
    c.drawRect(skia.Rect.MakeXYWH(0, Dc - 14, Lc, 14), paint(F(shade(pal["roof"], -0.2))))
    c.drawRect(skia.Rect.MakeXYWH(0, Dc - 14, Lc, 3), paint(F(pal["key"]), 0.25))


# --------------------------------------------------------------------------- #
# STREET (one-point perspective toward the sea)
# --------------------------------------------------------------------------- #
LAYER_Z = [("fore", 0.25, 6.0, 1.0), ("near", 6.0, 16.0, 0.68), ("mid", 16.0, 42.0, 0.36), ("far", 42.0, 1e9, 0.14)]


def build_street(palname="dawn", cam_h=1.5, vpy=None, f=1150.0, seed=3, cam_x=0.0, people_free=True,
                 lanterns_lit=True, debris=False):
    pal = PAL[palname]
    vpy = vpy if vpy is not None else H * 0.47
    pr = Proj(cam_h, f, W / 2, vpy, cam_x)
    r = np.random.default_rng(seed)
    st = Set("street")
    fog = pal["fog"]
    ZF = 55.0
    surfs = {n: new_canvas() for n, *_ in LAYER_Z}
    def L(z):
        for n, z0, z1, d in LAYER_Z:
            if z0 <= z < z1:
                return surfs[n][1]
        return surfs["fore"][1]

    # ---- sky ----
    st.add("sky", 0.03, sky_image(pal, vpy - 10, seed, cover=0.6))
    # ---- far: mountains across the bay, sea, factory ----
    sF, cF = surfs["far"]
    horizon = vpy + 0.0
    mountains(cF, pal, horizon - 2, 3, seed, height=(40, 130))
    tops = factory_silhouette(cF, pal, W * 0.5 + 150 - cam_x * 10, horizon - 4, 0.42, 0.55)
    st.meta["chimneys"] = tops
    sea_top = horizon - 3
    near_sea_y = max(pr(0, 0, 80)[1], sea_top + 14)
    cF.drawRect(skia.Rect.MakeLTRB(-PAD, sea_top, W + PAD, near_sea_y + 2), paint(shader=linear((0, sea_top), (0, near_sea_y),
                [mixc(pal["sea"], fog, 0.6), mixc(pal["sea"], fog, 0.2)])))
    for k in range(60):   # sea glints
        yy = r.uniform(sea_top + 2, near_sea_y)
        xx = r.uniform(W * 0.25, W * 0.75)
        ww = (yy - sea_top) * r.uniform(0.3, 1.2)
        cF.drawRect(skia.Rect.MakeXYWH(xx, yy, ww, 1.2), paint(pal["sea_hi"], 0.25))
    # distant boats
    for k in range(4):
        bx = W / 2 + r.uniform(-130, 130); by = r.uniform(sea_top + 4, near_sea_y - 4)
        s = (by - sea_top) * 0.25 + 2
        cF.drawPath(poly([(bx - 3 * s, by), (bx + 3 * s, by), (bx + 2 * s, by + s * 0.8), (bx - 2.5 * s, by + s * 0.8)]), paint(mixc("#232527", fog, 0.5)))
        cF.drawLine(bx, by, bx, by - 4 * s, paint(mixc("#232527", fog, 0.5), stroke=max(0.6, s * 0.15)))
    # seawall at end of street
    cF.drawPath(pr.quad([(-12, 0, 80), (12, 0, 80), (12, 0.8, 80), (-12, 0.8, 80)]), paint(fogged(shade(pal["ground"], 0.1), 80, fog, ZF)))

    # ---- ground in slabs per layer (overlapping so seams never show) ----
    def ground(z0, z1, cv):
        z1 = min(z1, 80.0)
        if z0 >= z1:
            return
        za, zb = max(z0, 0.3), z1 + 1.5
        ya, yb = pr(0, 0, za)[1], pr(0, 0, zb)[1]
        cv.drawPath(pr.quad([(-3.15, 0, za), (3.15, 0, za), (3.15, 0, zb), (-3.15, 0, zb)]),
                    paint(shader=linear((0, ya), (0, yb), [fogged(pal["ground"], za, fog, ZF), fogged(pal["ground"], (za + zb) / 2, fog, ZF),
                                                          fogged(pal["ground"], zb, fog, ZF)])))
        # ruts, gutters, stones, puddles
        for xr in (-0.9, 0.9):
            cv.drawPath(pr.quad([(xr - 0.22, 0, max(z0, 0.3)), (xr + 0.22, 0, max(z0, 0.3)), (xr + 0.22, 0, z1), (xr - 0.22, 0, z1)]),
                        paint(shade(pal["ground"], -0.25), 0.35))
        for _ in range(int((z1 - z0) * 6)):
            zz = r.uniform(max(z0, 0.4), z1); xx = r.uniform(-2.6, 2.6)
            px, py = pr(xx, 0, zz); s = pr.scale(zz)
            cv.drawPath(ellipse(px, py, r.uniform(0.3, 0.9) * s, 0.03 * s), paint(fogged(shade(pal["ground"], r.uniform(-0.2, 0.15)), zz, fog, ZF), 0.5, blur=0.02 * s))
        for xg in (-2.9, 2.9):
            cv.drawPath(pr.quad([(xg - 0.18, 0.02, max(z0, 0.3)), (xg + 0.18, 0.02, max(z0, 0.3)), (xg + 0.18, 0.02, z1), (xg - 0.18, 0.02, z1)]),
                        paint(fogged(shade(pal["ground"], 0.25), (z0 + z1) / 2, fog, ZF)))
        for _ in range(int((z1 - z0) * 14)):
            zz = r.uniform(max(z0, 0.4), z1); xx = r.uniform(-2.8, 2.8)
            px, py = pr(xx, 0, zz); s = pr.scale(zz)
            cv.drawPath(ellipse(px, py, 0.05 * s * r.uniform(0.5, 1.5), 0.02 * s), paint(fogged(shade(pal["ground"], r.uniform(-0.35, 0.3)), zz, fog, ZF), 0.8))
        for _ in range(int((z1 - z0) * 0.12) + 1):
            zz = r.uniform(max(z0, 1.5), z1); xx = r.uniform(-2.0, 2.0)
            px, py = pr(xx, 0, zz); s = pr.scale(zz)
            pw = r.uniform(0.2, 0.55) * s
            cv.drawPath(blob(px, py, pw, pw * 0.18 * (cam_h + 0.4) / 2, 0.25, 12, int(zz * 10)), paint(mixc(pal["horizon"], pal["sky_mid"], 0.4), 0.55))
            cv.drawPath(blob(px, py, pw, pw * 0.18 * (cam_h + 0.4) / 2, 0.25, 12, int(zz * 10)), paint(shade(pal["ground"], -0.4), 0.5, stroke=1.2))
    for n, z0, z1, d in LAYER_Z:
        ground(z0, min(z1 + 1.0, 80), surfs[n][1])

    # ---- houses (far to near), both sides ----
    houses = []
    for side in (-1, 1):
        z = r.uniform(1.0, 3.0) if side > 0 else r.uniform(0.0, 2.0)
        while z < 74:
            Lm = r.uniform(4.5, 7.5)
            houses.append((side, z, min(z + Lm, 76), r.uniform(6.2, 7.6), int(r.integers(0, 1e6))))
            z += Lm + (r.uniform(0.0, 0.6) if r.random() < 0.3 else 0)
    houses.sort(key=lambda h: -h[1])
    XF = 3.15
    for side, z0, z1, Hm, hs in houses:
        cv = L(z0)
        hr_ = np.random.default_rng(hs)
        zc = (z0 + z1) / 2
        ft = min(0.9, 1 - math.exp(-zc / ZF))
        det = 1.0 if zc < 14 else (0.6 if zc < 30 else 0.25)
        X = side * XF
        quad = [pr(X, Hm, z0), pr(X, Hm, z1), pr(X, 0, z1), pr(X, 0, z0)]
        Lc, Hc = (z1 - z0) * 100, Hm * 100
        on_quad(cv, quad, Lc, Hc, lambda c, Lc=Lc, Hc=Hc, hr_=hr_, ft=ft, det=det: facade2d(c, Lc, Hc, pal, hr_, fogc=fog, fogt=ft, detail=det))
        # facade lighting: side facing light (left side lit from right sky)
        if side < 0:
            cv.drawPath(poly(quad), paint("#000000", 0.18))
        # eave (hisashi) over the ground floor: projects 0.9 m into the street
        e_h0, e_h1 = 2.95, 2.62
        eq = [pr(X, e_h0, z0), pr(X, e_h0, z1), pr(X - side * 0.95, e_h1, z1), pr(X - side * 0.95, e_h1, z0)]
        tex_e = rafters2d if e_h1 > cam_h else tiles2d
        on_quad(cv, eq, Lc, 95, lambda c, Lc=Lc, ft=ft, det=det, tex_e=tex_e: tex_e(c, Lc, 95, pal, fog, ft, det))
        # eave underside
        uq = [pr(X - side * 0.95, e_h1, z0), pr(X - side * 0.95, e_h1, z1), pr(X - side * 0.95, e_h1 - 0.12, z1), pr(X - side * 0.95, e_h1 - 0.12, z0)]
        cv.drawPath(poly(uq), paint(fogged(shade(pal["wood"], -0.5), zc, fog, ZF)))
        # main roof overhang
        rq = [pr(X, Hm + 0.7, z0), pr(X, Hm + 0.7, z1), pr(X - side * 1.1, Hm - 0.05, z1), pr(X - side * 1.1, Hm - 0.05, z0)]
        tex_r = rafters2d if Hm > cam_h else tiles2d
        on_quad(cv, rq, Lc, 120, lambda c, Lc=Lc, ft=ft, det=det, tex_r=tex_r: tex_r(c, Lc, 120, pal, fog, ft, det))
        ridge = [pr(X + side * 0.3, Hm + 0.95, z0), pr(X + side * 0.3, Hm + 0.95, z1), pr(X, Hm + 0.7, z1), pr(X, Hm + 0.7, z0)]
        cv.drawPath(poly(ridge), paint(fogged(shade(pal["roof"], -0.3), zc, fog, ZF)))
        # house end wall (gap) shadow line
        a, b = pr(X, 0, z0), pr(X, Hm + 0.7, z0)
        cv.drawLine(*a, *b, paint(fogged("#0f0d0b", zc, fog, ZF), 0.8, stroke=max(1, pr.scale(z0) * 0.06)))
        # hanging paper lantern by the door
        if hr_.random() < 0.55 and zc < 45:
            lz = z0 + hr_.uniform(0.3, 0.8) * (z1 - z0)
            lx, ly = pr(X - side * 0.55, 2.35, lz)
            s = pr.scale(lz)
            lc = fogged(pal["lantern"] if lanterns_lit else "#b9aa90", lz, fog, ZF)
            if lanterns_lit:
                cv.drawCircle(lx, ly, 0.6 * s, paint(pal["lantern"], 0.22 * (1 - ft), blur=0.35 * s))
            cv.drawPath(ellipse(lx, ly, 0.17 * s, 0.24 * s), paint(lc))
            cv.drawPath(ellipse(lx, ly, 0.17 * s, 0.24 * s), paint(shader=radial((lx - 0.05 * s, ly - 0.06 * s), 0.25 * s, ["#fff4d8", lc], None, [0.6 if lanterns_lit else 0.1, 1])))
            for k in (-1, 0, 1):
                cv.drawLine(lx - 0.16 * s, ly + k * 0.08 * s, lx + 0.16 * s, ly + k * 0.08 * s, paint(shade(lc, -0.3), 0.5, stroke=max(0.5, 0.008 * s)))
            cv.drawRect(skia.Rect.MakeXYWH(lx - 0.1 * s, ly - 0.29 * s, 0.2 * s, 0.06 * s), paint("#1a1612"))
            cv.drawRect(skia.Rect.MakeXYWH(lx - 0.1 * s, ly + 0.23 * s, 0.2 * s, 0.06 * s), paint("#1a1612"))
        # props at the base: barrels, buckets, crates, plants
        for _ in range(hr_.integers(1, 4)):
            pz = hr_.uniform(z0 + 0.3, z1 - 0.3)
            if pz > 40:
                continue
            px_ = X - side * hr_.uniform(0.25, 0.6)
            draw_prop(L(pz), pr, px_, pz, hr_.integers(0, 5), pal, fog, ZF, hr_)
        # laundry pole on the upper floor
        if hr_.random() < 0.35 and zc < 35:
            y0_ = 4.6
            p1, p2 = pr(X - side * 0.5, y0_, z0 + 0.4), pr(X - side * 0.5, y0_, z1 - 0.4)
            cv.drawLine(*p1, *p2, paint(fogged("#5b4c3a", zc, fog, ZF), stroke=max(1, pr.scale(zc) * 0.04)))
            for k in range(hr_.integers(2, 5)):
                zz = z0 + 0.8 + k * 0.9
                if zz > z1 - 0.5:
                    break
                cloth = ["#d9d4c8", "#6d7d96", "#b9a48a", "#e6e0d4", "#7a5a5a"][hr_.integers(0, 5)]
                q = [pr(X - side * 0.5, y0_, zz), pr(X - side * 0.5, y0_, zz + 0.6), pr(X - side * 0.5, y0_ - 0.8, zz + 0.6), pr(X - side * 0.5, y0_ - 0.9, zz)]
                cv.drawPath(poly(q), paint(fogged(cloth, zz, fog, ZF)))

    # ---- utility poles and wires ----
    poles = []
    for side in (-1, 1):
        for zp in np.arange(4.0 + (3 if side > 0 else 0), 74, 11.0):
            poles.append((side, zp))
    poles.sort(key=lambda p: -p[1])
    for side, zp in poles:
        cv = L(zp)
        X = side * 2.75
        s = pr.scale(zp)
        a, b = pr(X, 0, zp), pr(X, 8.8, zp)
        pc = fogged("#2d2925", zp, fog, ZF)
        cv.drawPath(tapered([a, b], 0.26 * s, 0.18 * s), paint(pc))
        for ya, wa in ((8.2, 1.5), (7.5, 1.1)):
            p1, p2 = pr(X - wa / 2, ya, zp), pr(X + wa / 2, ya, zp)
            cv.drawLine(*p1, *p2, paint(pc, stroke=max(1, 0.1 * s)))
            for k in (-1, 0, 1):
                ip = pr(X + k * wa * 0.4, ya + 0.12, zp)
                cv.drawCircle(*ip, max(1, 0.05 * s), paint(fogged("#d8d4cc", zp, fog, ZF)))
        # wires to the next pole on this side
        zn = zp + 11.0
        if zn < 74:
            for k, (ya, wa) in enumerate(((8.2, 1.5), (8.2, 0.0), (7.5, 1.1))):
                pts = []
                for u in np.linspace(0, 1, 18):
                    zz = zp + (zn - zp) * u
                    sag = 0.6 * 4 * u * (1 - u)
                    pts.append(pr(X + (k - 1) * wa * 0.4, ya + 0.12 - sag, zz))
                cv.drawPath(smooth(pts, closed=False), paint(fogged("#1c1a18", zp, fog, ZF), 0.85, stroke=max(0.8, 0.012 * s)))
        # cross-street wire
        if side > 0 and zp < 60:
            pts = []
            for u in np.linspace(0, 1, 24):
                xx = 2.75 - 5.5 * u
                pts.append(pr(xx, 7.9 - 0.7 * 4 * u * (1 - u), zp + 0.5))
            cv.drawPath(smooth(pts, closed=False), paint(fogged("#1c1a18", zp, fog, ZF), 0.85, stroke=max(0.8, 0.012 * s)))
    if debris:
        cv = surfs["fore"][1]
        for _ in range(16):
            zz = r.uniform(1.2, 6); xx = r.uniform(-2.5, 2.5)
            px, py = pr(xx, 0, zz); s = pr.scale(zz)
            cv.drawPath(blob(px, py, 0.1 * s, 0.03 * s, 0.4, 8, int(zz * 99)), paint(r.choice(["#d9d3c4", "#8a7a5a", "#4c4438"]), 0.8))
    for n, z0, z1, d in LAYER_Z[::-1]:
        s_, c_ = surfs[n]
        st.add(n, d, finish(s_, 0.07, seed + int(d * 10), blur=0.0))
    st.layers.sort(key=lambda l: l[1])
    st.meta.update(dict(proj=(cam_h, f, W / 2, vpy, cam_x), fog=fog, pal=palname, horizon=vpy))
    return st


def draw_prop(cv, pr, X, Z, kind, pal, fog, ZF, r):
    s = pr.scale(Z)
    px, py = pr(X, 0, Z)
    c = lambda x: fogged(x, Z, fog, ZF)
    if kind == 0:   # barrel
        w_, h_ = 0.55 * s, 0.75 * s
        body = smooth([(px - w_ / 2, py), (px - w_ * 0.56, py - h_ / 2), (px - w_ / 2, py - h_), (px + w_ / 2, py - h_), (px + w_ * 0.56, py - h_ / 2), (px + w_ / 2, py)], tension=0.3)
        cv.drawPath(body, paint(c("#5c4630")))
        for k in (0.15, 0.5, 0.85):
            cv.drawLine(px - w_ * 0.55, py - h_ * k, px + w_ * 0.55, py - h_ * k, paint(c("#2a2420"), stroke=max(1, 0.03 * s)))
        cv.drawPath(ellipse(px, py - h_, w_ / 2, w_ * 0.12), paint(c("#3a2e22")))
    elif kind == 1:  # stacked wooden fish crates
        for k in range(r.integers(1, 4)):
            q = skia.Rect.MakeXYWH(px - 0.35 * s, py - (k + 1) * 0.22 * s, 0.7 * s, 0.2 * s)
            cv.drawRect(q, paint(c(shade("#7a6448", r.uniform(-0.2, 0.1)))))
            cv.drawRect(q, paint(c("#2c241c"), stroke=max(1, 0.015 * s)))
    elif kind == 2:  # potted plant (bonsai-ish)
        cv.drawPath(poly([(px - 0.18 * s, py), (px + 0.18 * s, py), (px + 0.22 * s, py - 0.3 * s), (px - 0.22 * s, py - 0.3 * s)]), paint(c("#6b4a3a")))
        for k in range(6):
            cv.drawPath(blob(px + r.uniform(-0.25, 0.25) * s, py - r.uniform(0.4, 0.75) * s, 0.16 * s, 0.11 * s, 0.4, 9, int(r.integers(0, 999))),
                        paint(c(shade("#3d4a34", r.uniform(-0.2, 0.2)))))
    elif kind == 3:  # bucket + broom
        cv.drawPath(poly([(px - 0.15 * s, py), (px + 0.15 * s, py), (px + 0.19 * s, py - 0.3 * s), (px - 0.19 * s, py - 0.3 * s)]), paint(c("#8a7658")))
        cv.drawLine(px + 0.25 * s, py, px + 0.4 * s, py - 1.3 * s, paint(c("#6a5a40"), stroke=max(1, 0.03 * s)))
        cv.drawPath(poly([(px + 0.1 * s, py), (px + 0.42 * s, py), (px + 0.3 * s, py - 0.35 * s)]), paint(c("#a08a5a")))
    else:   # bundled fishing net hanging + float balls
        cv.drawPath(blob(px, py - 0.4 * s, 0.35 * s, 0.4 * s, 0.3, 10, int(r.integers(0, 999))), paint(c("#4a4a3c"), 0.9))
        for k in range(4):
            cv.drawCircle(px + r.uniform(-0.25, 0.25) * s, py - r.uniform(0.1, 0.7) * s, 0.06 * s, paint(c("#b8c4b0"), 0.9))


if __name__ == "__main__":
    import time
    t = time.time()
    st = build_street("dawn", 1.5)
    print("built", time.time() - t)
    s = surface(W, H); c = s.getCanvas()
    cam = E.Cam()
    for n, d, img in st.layers:
        E.draw_layer(c, cam, img, d)
    s.makeImageSnapshot().save("/tmp/claude-0/s/113925298512/scratchpad/street.png", skia.kPNG)
