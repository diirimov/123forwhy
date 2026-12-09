"""Remaining environment builders."""
import math
import numpy as np
import skia
from engine import (W, H, PAD, LW, LH, paint, linear, radial, poly, smooth, ellipse, tapered, blob, mixc, shade, rgb,
                    Proj, fogged, surface, painterly, blur_image, fractal_noise, np_to_image, text)
from sets import (PAL, Set, new_canvas, finish, on_quad, sky_image, mountains, factory_silhouette, tiles2d, rafters2d,
                  facade2d, draw_prop)


def pine(c, x, y, s, col_, seed=0, lean=0.3):
    """Japanese black pine silhouette: leaning trunk with layered cloud-like foliage pads."""
    r = np.random.default_rng(seed)
    pts = [(x, y)]
    for k in range(1, 7):
        pts.append((x + lean * s * k * 0.18 + r.uniform(-0.05, 0.05) * s, y - k * 0.17 * s))
    c.drawPath(tapered(pts, 0.09 * s, 0.03 * s), paint(col_))
    for k in range(7):
        bx, by = pts[min(6, 2 + k % 5)]
        dx = (r.uniform(0.2, 0.55) * s) * (1 if k % 2 else -1)
        c.drawPath(tapered([(bx, by), (bx + dx * 0.6, by - 0.05 * s), (bx + dx, by - r.uniform(0.0, 0.1) * s)], 0.035 * s, 0.015 * s), paint(col_))
        for j in range(3):
            px_, py_ = bx + dx + r.uniform(-0.12, 0.12) * s, by - r.uniform(0.02, 0.12) * s
            rw = r.uniform(0.14, 0.24) * s
            c.drawPath(blob(px_, py_, rw, 0.055 * s, 0.25, 12, seed * 31 + k * 7 + j), paint(shade(col_, -0.1)))
            for q in range(18):   # needle tufts
                ax = px_ + r.uniform(-rw, rw); ay = py_ + r.uniform(-0.02, 0.03) * s
                ang = -math.pi / 2 + r.uniform(-1.1, 1.1)
                ln = r.uniform(0.03, 0.07) * s
                c.drawPath(tapered([(ax, ay), (ax + math.cos(ang) * ln, ay + math.sin(ang) * ln)], 0.012 * s, 0.002 * s),
                           paint(shade(col_, r.uniform(0.02, 0.16)), 0.8))


def boat_side(c, x, y, s, col_hull, pal, facing=1, mast=True, lamps=True, fogt=0.0, seed=0):
    """Wooden fishing boat seen from the side. x,y = waterline centre, s = px per metre."""
    F = lambda cc: mixc(cc, pal["fog"], fogt)
    L = 7.0
    hull = smooth([(x - facing * L / 2 * s, y - 0.9 * s), (x + facing * L / 2 * s, y - 1.25 * s), (x + facing * (L / 2 - 0.6) * s, y + 0.15 * s),
                   (x - facing * (L / 2 - 0.4) * s, y + 0.2 * s)], tension=0.15)
    c.drawPath(hull, paint(F(col_hull)))
    c.drawPath(hull, paint(shader=linear((x, y - 1.2 * s), (x, y + 0.2 * s), [F(shade(col_hull, 0.25)), F(shade(col_hull, -0.45))])))
    for k in range(4):
        yy = y - 0.9 * s + k * 0.25 * s
        c.drawLine(x - facing * (L / 2 - 0.3) * s, yy, x + facing * (L / 2 - 0.4) * s, yy - 0.2 * s, paint(F(shade(col_hull, -0.3)), 0.6, stroke=max(0.8, 0.03 * s)))
    c.drawLine(x - facing * L / 2 * s, y - 0.92 * s, x + facing * L / 2 * s, y - 1.27 * s, paint(F("#d8cfb8"), stroke=max(1, 0.08 * s)))
    # cabin
    c.drawRect(skia.Rect.MakeXYWH(x - facing * 1.8 * s - (0 if facing > 0 else 1.6 * s), y - 2.1 * s, 1.6 * s, 1.1 * s), paint(F(shade("#cfc6ae", -0.1))))
    c.drawRect(skia.Rect.MakeXYWH(x - facing * 1.6 * s - (0 if facing > 0 else 0.5 * s), y - 1.9 * s, 0.5 * s, 0.35 * s), paint(F("#2a2c2e")))
    if mast:
        c.drawLine(x + facing * 0.6 * s, y - 1.1 * s, x + facing * 0.6 * s, y - 5.2 * s, paint(F("#3a3128"), stroke=max(1, 0.1 * s)))
        c.drawLine(x + facing * 0.6 * s, y - 5.0 * s, x + facing * 3.4 * s, y - 1.3 * s, paint(F("#3a3128"), 0.6, stroke=max(0.6, 0.03 * s)))
        c.drawLine(x + facing * 0.6 * s, y - 5.0 * s, x - facing * 3.2 * s, y - 1.0 * s, paint(F("#3a3128"), 0.6, stroke=max(0.6, 0.03 * s)))
        c.drawPath(poly([(x + facing * 0.6 * s, y - 5.1 * s), (x + facing * 1.4 * s, y - 4.85 * s), (x + facing * 0.6 * s, y - 4.6 * s)]), paint(F("#8a2e2a")))
        if lamps:   # squid-fishing lamps strung along a wire
            for k in range(6):
                u = k / 5
                lx = x + facing * (0.6 + u * 2.6) * s; ly = y - (4.8 - u * 3.3) * s
                c.drawCircle(lx, ly + 0.25 * s, 0.13 * s, paint(F("#e8e2c8")))


def water_rect(c, pal, y0, y1, seed=0, x0=-PAD, x1=W + PAD, dark=0.0, streaks=180, fogk=0.55):
    r = np.random.default_rng(seed)
    c.drawRect(skia.Rect.MakeLTRB(x0, y0, x1, y1), paint(shader=linear((0, y0), (0, y1),
               [mixc(pal["sea"], pal["fog"], fogk), shade(pal["sea"], -0.15 - dark), shade(pal["sea"], -0.35 - dark)], [0, 0.4, 1])))
    for _ in range(streaks):
        yy = y0 + (y1 - y0) * r.random() ** 1.6
        k = (yy - y0) / max(1, (y1 - y0))
        ww = (20 + 260 * k) * r.uniform(0.3, 1.2)
        xx = r.uniform(x0, x1)
        c.drawRect(skia.Rect.MakeXYWH(xx, yy, ww, 1 + 3 * k), paint(pal["sea_hi"], 0.12 + 0.2 * (1 - k)))
        c.drawRect(skia.Rect.MakeXYWH(xx + ww * 0.2, yy + 2 + 4 * k, ww * 0.7, 1 + 2 * k), paint(shade(pal["sea"], -0.5), 0.25))


# --------------------------------------------------------------------------- #
# BAY VISTA: high over the roofs of the fishing town, factory on the far shore
# --------------------------------------------------------------------------- #
def roof_block(c, x, y, w, h, pal, fogt, seed, lit=True):
    """Gabled/hipped kawara roof seen from above-front with a sliver of wall."""
    r = np.random.default_rng(seed)
    F = lambda cc: mixc(cc, pal["fog"], fogt)
    wall_h = h * r.uniform(0.35, 0.6)
    c.drawRect(skia.Rect.MakeXYWH(x - w * 0.46, y, w * 0.92, wall_h), paint(F([pal["plaster"], pal["wood"], shade(pal["wood"], 0.15)][r.integers(0, 3)])))
    if lit and r.random() < 0.35:
        c.drawRect(skia.Rect.MakeXYWH(x - w * 0.2, y + wall_h * 0.35, w * 0.12, wall_h * 0.35), paint(F(pal["lantern"]), 0.85))
    front = poly([(x - w / 2, y + 2), (x + w / 2, y + 2), (x + w * 0.34, y - h), (x - w * 0.34, y - h)])
    c.drawPath(front, paint(F(pal["roof"])))
    c.drawPath(front, paint(shader=linear((0, y - h), (0, y), [F(shade(pal["roof"], 0.3)), F(shade(pal["roof"], -0.25))])))
    n = max(4, int(w / 9))
    for k in range(n + 1):
        u = k / n
        c.drawLine(x - w / 2 + w * u, y, x - w * 0.34 + w * 0.68 * u, y - h, paint(F(shade(pal["roof"], -0.4)), 0.55, stroke=max(0.6, w / 120)))
    c.drawLine(x - w * 0.36, y - h, x + w * 0.36, y - h, paint(F(shade(pal["roof"], 0.45)), stroke=max(1.2, w / 50)))
    c.drawLine(x - w / 2, y + 2, x + w / 2, y + 2, paint(F(shade(pal["roof"], -0.6)), stroke=max(1, w / 70)))


def build_bay(palname="dawn", seed=11):
    pal = PAL[palname]
    st = Set("bay")
    hz = H * 0.33
    st.add("sky", 0.02, sky_image(pal, hz, seed, cover=0.62, glow_x=0.25))
    sF, cF = new_canvas()
    mountains(cF, pal, hz + 2, 3, seed, height=(55, 210))
    tops = factory_silhouette(cF, pal, W * 0.70, hz + 6, 1.05, 0.45)
    # far shoreline strip
    cF.drawRect(skia.Rect.MakeLTRB(-PAD, hz, W + PAD, hz + 8), paint(mixc(pal["mount"], pal["fog"], 0.5)))
    st.add("far", 0.06, finish(sF, 0.05, seed))
    st.meta["chimneys"] = tops
    sS, cS = new_canvas()
    water_rect(cS, pal, hz + 7, H * 0.72, seed, streaks=420)
    r = np.random.default_rng(seed)
    for k in range(9):
        by = hz + 14 + (H * 0.68 - hz) * r.random() ** 1.5
        s = 1.2 + (by - hz) / 26
        boat_side(cS, r.uniform(-60, W + 60), by, s, "#3c3128", pal, 1 if r.random() < 0.5 else -1, fogt=0.55 - 0.4 * (by - hz) / (H * 0.4), seed=k)
    # breakwater / harbour arms
    cS.drawPath(poly([(-PAD, H * 0.6), (W * 0.42, H * 0.555), (W * 0.44, H * 0.565), (-PAD, H * 0.62)]), paint(mixc("#4f4c45", pal["fog"], 0.35)))
    cS.drawPath(poly([(W + PAD, H * 0.58), (W * 0.62, H * 0.548), (W * 0.6, H * 0.556), (W + PAD, H * 0.595)]), paint(mixc("#4f4c45", pal["fog"], 0.4)))
    cS.drawCircle(W * 0.43, H * 0.552, 5, paint("#c9473a"))
    st.add("sea", 0.12, finish(sS, 0.05, seed + 1))
    # town roofs, far -> near rows
    sT, cT = new_canvas()
    cT.drawRect(skia.Rect.MakeLTRB(-PAD, H * 0.66, W + PAD, H + PAD), paint(shader=linear((0, H * 0.66), (0, H), [mixc("#2e302c", pal["fog"], 0.45), "#1e201c"])))
    for row in range(9):
        yy = H * 0.66 + row * 52 + row * row * 6
        w0 = 60 + row * 22
        fogt = max(0.0, 0.5 - row * 0.06)
        x = -PAD + r.uniform(0, w0)
        while x < W + PAD:
            ww = w0 * r.uniform(0.8, 1.4)
            roof_block(cT, x, yy + r.uniform(-8, 8), ww, ww * 0.32, pal, fogt, int(r.integers(0, 1e6)))
            x += ww * r.uniform(0.85, 1.05)
        if row in (2, 5):
            for k in range(3):
                pine(cT, r.uniform(0, W), yy + 10, 120 + row * 30, mixc("#1f2a24", pal["fog"], fogt), int(r.integers(0, 999)), r.uniform(-0.6, 0.6))
        if row == 4:
            for k in range(5):
                px = r.uniform(0, W)
                cT.drawLine(px, yy + 30, px, yy - 120, paint(mixc("#2a2622", pal["fog"], fogt), stroke=4))
                cT.drawLine(px - 22, yy - 110, px + 22, yy - 110, paint(mixc("#2a2622", pal["fog"], fogt), stroke=3))
    st.add("town", 0.35, finish(sT, 0.06, seed + 2))
    # foreground: big temple roof corner + pine branch framing
    sN, cN = new_canvas()
    cN.drawPath(poly([(-PAD, H + PAD), (-PAD, H * 0.86), (W * 0.55, H * 0.9), (W * 0.75, H + PAD)]), paint(shade(pal["roof"], -0.25)))
    for k in range(30):
        u = k / 29
        cN.drawLine(-PAD + (W * 0.55 + PAD) * u, H * 0.86 + (H * 0.04) * u, -PAD + (W * 0.75 + PAD) * u, H + PAD, paint(shade(pal["roof"], -0.5), 0.7, stroke=5))
    cN.drawPath(tapered([(-PAD, H * 0.855), (W * 0.3, H * 0.87), (W * 0.58, H * 0.885), (W * 0.62, H * 0.86)], 30, 22), paint(shade(pal["roof"], -0.1)))
    cN.drawPath(blob(W * 0.62, H * 0.85, 34, 28, 0.2, 10, 4), paint(shade(pal["roof"], -0.2)))   # onigawara
    pine(cN, W + 120, H * 0.42, 900, "#151b17", 5, -0.9)
    st.add("fore", 0.9, finish(sN, 0.06, seed + 3, blur=2.5))
    st.meta.update(dict(horizon=hz, pal=palname, fog=pal["fog"]))
    return st


# --------------------------------------------------------------------------- #
# DOCK: on the pier at fish-landing time
# --------------------------------------------------------------------------- #
def build_dock(palname="dawn", seed=21, cam_h=1.6, vpy=None):
    pal = PAL[palname]
    vpy = vpy or H * 0.46
    pr = Proj(cam_h, 1150, W / 2, vpy)
    st = Set("dock")
    fog = pal["fog"]; ZF = 70
    st.add("sky", 0.02, sky_image(pal, vpy, seed, cover=0.6, glow_x=0.65))
    sF, cF = new_canvas()
    mountains(cF, pal, vpy, 3, seed, height=(45, 170))
    st.meta["chimneys"] = factory_silhouette(cF, pal, W * 0.82, vpy + 2, 0.6, 0.5)
    water_rect(cF, pal, vpy, H + PAD, seed, streaks=600, fogk=0.5)
    st.add("far", 0.08, finish(sF, 0.05, seed))
    r = np.random.default_rng(seed)
    sM, cM = new_canvas()
    # moored boats (both sides), far to near
    boats = [(-6.5, 30), (6.0, 24), (-7.0, 16), (7.5, 12), (-8.5, 8)]
    for X, Z in boats:
        x, y = pr(X, 0, Z); s = pr.scale(Z)
        boat_side(cM, x, y, s, r.choice(["#3c3128", "#2d3540", "#4a3a2a"]), pal, 1 if X < 0 else -1, fogt=min(0.7, Z / 60), seed=int(Z))
        cM.drawPath(ellipse(x, y + 0.2 * s, 3.6 * s, 0.25 * s), paint("#000000", 0.25, blur=0.2 * s))
    st.add("boats", 0.3, finish(sM, 0.05, seed + 1))
    sN, cN = new_canvas()
    # pier deck (planks), posts, bollards
    ZE = 45
    for z0 in np.arange(0.3, ZE, 0.35):
        z1 = z0 + 0.35
        cc = fogged(shade("#6a5a48", 0.08 * math.sin(z0 * 7.3) - 0.05 * (int(z0 * 3) % 2)), z0, fog, ZF)
        cN.drawPath(pr.quad([(-2.2, 0, z0), (2.2, 0, z0), (2.2, 0, z1), (-2.2, 0, z1)]), paint(cc))
        a, b = pr(-2.2, 0, z1), pr(2.2, 0, z1)
        cN.drawLine(*a, *b, paint(fogged("#2a221c", z0, fog, ZF), 0.6, stroke=max(0.5, pr.scale(z1) * 0.012)))
    # wet patches
    for _ in range(40):
        zz = r.uniform(0.8, 20); xx = r.uniform(-1.8, 1.8); px, py = pr(xx, 0, zz); s = pr.scale(zz)
        cN.drawPath(blob(px, py, r.uniform(0.2, 0.5) * s, 0.05 * s, 0.3, 10, int(zz * 77)), paint(mixc(pal["sky_mid"], "#3b342c", 0.4), 0.35))
    # side beams + posts
    for X in (-2.25, 2.25):
        cN.drawPath(pr.quad([(X, 0, 0.3), (X, 0, ZE), (X, -0.35, ZE), (X, -0.35, 0.3)]), paint(fogged("#3a3026", 6, fog, ZF)))
        for zp in np.arange(1.5, ZE, 3.0):
            a, b = pr(X, -1.4, zp), pr(X, 0.9, zp)
            s = pr.scale(zp)
            cN.drawPath(tapered([a, b], 0.3 * s, 0.26 * s), paint(fogged("#2d2620", zp, fog, ZF)))
            cN.drawPath(ellipse(b[0], b[1], 0.15 * s, 0.05 * s), paint(fogged("#5a4a3a", zp, fog, ZF)))
    # net racks with hanging nets and float balls (left), stacked baskets & crates (right)
    for zr in (5.0, 11.0, 18.0):
        s = pr.scale(zr)
        a1, a2 = pr(-1.9, 0, zr), pr(-1.9, 2.0, zr)
        b1, b2 = pr(-1.9, 0, zr + 2.5), pr(-1.9, 2.0, zr + 2.5)
        col_ = fogged("#3a3128", zr, fog, ZF)
        for p, q in ((a1, a2), (b1, b2)):
            cN.drawLine(*p, *q, paint(col_, stroke=max(1, 0.08 * s)))
        cN.drawLine(*a2, *b2, paint(col_, stroke=max(1, 0.06 * s)))
        net = smooth([a2, b2, pr(-1.9, 0.6, zr + 2.3), pr(-1.9, 0.3, zr + 1.2), pr(-1.9, 0.7, zr + 0.2)], tension=0.4)
        cN.drawPath(net, paint(fogged("#4a4a3e", zr, fog, ZF), 0.9))
        cN.save(); cN.clipPath(net, doAntiAlias=True)
        bb = net.getBounds()
        for k in np.arange(bb.left(), bb.right(), max(3, 0.08 * s)):
            cN.drawLine(k, bb.top(), k + bb.height() * 0.3, bb.bottom(), paint(fogged("#2a2a22", zr, fog, ZF), 0.5, stroke=0.8))
            cN.drawLine(k, bb.bottom(), k + bb.height() * 0.3, bb.top(), paint(fogged("#2a2a22", zr, fog, ZF), 0.5, stroke=0.8))
        cN.restore()
        for k in range(5):
            u = r.random()
            p = pr(-1.9, 1.8 - r.random() * 1.2, zr + u * 2.5)
            cN.drawCircle(*p, 0.09 * s, paint(fogged(r.choice(["#c9d2c4", "#d8b26a", "#b8c8d0"]), zr, fog, ZF)))
    for zb in (3.5, 7.5, 13.0, 21.0):
        for k in range(r.integers(1, 3)):
            draw_prop(cN, pr, 1.6 + r.uniform(-0.2, 0.2), zb + k * 0.8, 1, pal, fog, ZF, r)
        draw_prop(cN, pr, 1.75, zb + 1.6, 0, pal, fog, ZF, r)
    # bollards with rope to boats
    for X, Z in ((-2.0, 9.0), (2.0, 13.0), (-2.0, 17.0)):
        b = pr(X, 0, Z); s = pr.scale(Z)
        cN.drawPath(poly([(b[0] - 0.12 * s, b[1]), (b[0] + 0.12 * s, b[1]), (b[0] + 0.09 * s, b[1] - 0.4 * s), (b[0] - 0.09 * s, b[1] - 0.4 * s)]),
                    paint(fogged("#2a2826", Z, fog, ZF)))
        tgt = pr(X * 3.2, 0.9, Z - 0.5)
        cN.drawPath(smooth([(b[0], b[1] - 0.3 * s), ((b[0] + tgt[0]) / 2, max(b[1], tgt[1]) + 0.2 * s), tgt], closed=False),
                    paint(fogged("#8a7a5a", Z, fog, ZF), stroke=max(1, 0.03 * s)))
    st.add("pier", 0.7, finish(sN, 0.07, seed + 2))
    st.meta.update(dict(proj=(cam_h, 1150, W / 2, vpy, 0.0), fog=fog, pal=palname, horizon=vpy))
    return st


# --------------------------------------------------------------------------- #
# BASKET close-up: wet planks, bamboo basket; blurred harbour behind
# --------------------------------------------------------------------------- #
def build_basket(palname="dawn", seed=31):
    pal = PAL[palname]
    st = Set("basket")
    sB, cB = new_canvas()
    # blurred harbour background
    cB.drawRect(skia.Rect.MakeLTRB(-PAD, -PAD, W + PAD, H * 0.42), paint(shader=linear((0, -PAD), (0, H * 0.42), [pal["sky_mid"], pal["horizon"]])))
    water_rect(cB, pal, H * 0.25, H * 0.5, seed, streaks=200)
    boat_side(cB, W * 0.25, H * 0.33, 55, "#3a3128", pal, 1, fogt=0.3)
    boat_side(cB, W * 0.85, H * 0.36, 70, "#2d3540", pal, -1, fogt=0.25)
    for k in range(12):
        cB.drawCircle(np.random.default_rng(k).uniform(0, W), H * 0.3 + k * 6, 14 + k, paint(pal["sea_hi"], 0.15))
    st.add("bg", 0.15, finish(sB, 0.0, seed, blur=16))
    sP, cP = new_canvas()
    r = np.random.default_rng(seed)
    top = H * 0.4
    for k in range(18):   # planks receding diagonally
        y0 = top + (k ** 1.35) * 26
        y1 = top + ((k + 1) ** 1.35) * 26
        cc = shade("#6c5a46", r.uniform(-0.18, 0.1))
        cP.drawPath(poly([(-PAD, y0 + 0.08 * -PAD), (W + PAD, y0 - 0.08 * W), (W + PAD, y1 - 0.08 * W), (-PAD, y1)]), paint(cc))
        cP.drawLine(-PAD, y1, W + PAD, y1 - 0.08 * (W + PAD), paint("#231c16", 0.8, stroke=2 + k * 0.4))
        for _ in range(6):
            gx = r.uniform(0, W); gy = (y0 + y1) / 2 - 0.08 * gx
            cP.drawLine(gx, gy, gx + r.uniform(40, 200), gy - r.uniform(0, 10), paint(shade(cc, -0.25), 0.5, stroke=1.5))
    for _ in range(30):   # wet patches & scales
        cP.drawPath(blob(r.uniform(0, W), r.uniform(top + 60, H), r.uniform(30, 120), r.uniform(8, 25), 0.3, 10, int(r.integers(0, 999))),
                    paint(mixc(pal["sky_mid"], "#3a3028", 0.5), 0.3))
    for _ in range(80):
        cP.drawCircle(r.uniform(0, W), r.uniform(top + 40, H), r.uniform(1.5, 4), paint("#c8d0d0", 0.5))
    # small second basket and rope coil
    cP.drawPath(ellipse(W * 0.88, H * 0.5, 150, 40), paint("#8a7650"))
    for k in range(5):
        cP.drawPath(ellipse(W * 0.12, H * 0.92, 140 - k * 22, 50 - k * 8), paint("#9a8660", 0.9, stroke=12))
    st.add("planks", 0.6, finish(sP, 0.08, seed + 1))
    st.meta.update(dict(pal=palname, fog=pal["fog"]))
    return st


def draw_basket(c, cx, cy, rx, ry, front=True):
    """Bamboo basket. front=False draws the back rim + interior; True draws the front wall."""
    if not front:
        c.drawPath(ellipse(cx, cy, rx, ry), paint("#3a2c1c"))
        c.drawPath(ellipse(cx, cy + ry * 0.1, rx * 0.95, ry * 0.85), paint("#211812"))
        return
    wall = skia.Path()
    wall.moveTo(cx - rx, cy)
    wall.cubicTo(cx - rx, cy + ry * 2.2, cx + rx, cy + ry * 2.2, cx + rx, cy)
    wall.cubicTo(cx + rx, cy + ry * 1.1, cx - rx, cy + ry * 1.1, cx - rx, cy)
    c.drawPath(wall, paint("#9b8458"))
    c.save(); c.clipPath(wall, doAntiAlias=True)
    for k in np.arange(cx - rx, cx + rx, 18):
        c.drawLine(k, cy, k + 30, cy + ry * 2.2, paint("#6e5a38", 0.8, stroke=5))
        c.drawLine(k + 30, cy, k, cy + ry * 2.2, paint("#c2ab78", 0.5, stroke=4))
    c.drawPath(wall, paint(shader=linear((cx - rx, 0), (cx + rx, 0), ["#000000", "#000000", "#000000"], [0, 0.5, 1], [0.45, 0.0, 0.5])))
    c.restore()
    c.drawPath(ellipse(cx, cy, rx, ry), paint("#c8b383", stroke=12))
    c.drawPath(ellipse(cx, cy, rx, ry), paint("#4a3a24", 0.6, stroke=3))


# --------------------------------------------------------------------------- #
# ALLEY: narrow, laundry overhead, backlit end
# --------------------------------------------------------------------------- #
def build_alley(palname="dawn", seed=41, cam_h=0.7):
    pal = PAL[palname]
    vpy = H * 0.5
    pr = Proj(cam_h, 1150, W / 2, vpy)
    st = Set("alley")
    fog = pal["fog"]; ZF = 25
    r = np.random.default_rng(seed)
    sF, cF = new_canvas()
    cF.drawRect(skia.Rect.MakeLTRB(-PAD, -PAD, W + PAD, H + PAD), paint(shader=linear((0, 0), (0, H), [pal["sky_mid"], pal["horizon"], pal["glow"]])))
    cF.drawCircle(W / 2, vpy - 80, 500, paint(pal["glow"], 0.5, blur=180))
    st.add("sky", 0.05, finish(sF, 0.0, seed))
    sN, cN = new_canvas()
    XW = 1.1
    ZE = 30
    # ground: stone slabs
    cN.drawPath(pr.quad([(-XW, 0, 0.3), (XW, 0, 0.3), (XW, 0, ZE), (-XW, 0, ZE)]), paint("#2a2622"))
    for z0 in np.arange(0.3, ZE, 0.6):
        for xi, x0 in enumerate(np.arange(-XW, XW, 0.55)):
            cc = fogged(shade("#5d574d", r.uniform(-0.15, 0.1)), z0, fog, ZF)
            cN.drawPath(pr.quad([(x0 + 0.02, 0, z0 + 0.02), (x0 + 0.53, 0, z0 + 0.02), (x0 + 0.53, 0, z0 + 0.58), (x0 + 0.02, 0, z0 + 0.58)]), paint(cc))
    # walls: charred-cedar boards (left), plaster + timber (right)
    for side in (-1, 1):
        X = side * XW
        for z0 in np.arange(0.2, ZE, 3.0):
            z1 = z0 + 3.0
            ft = min(0.9, 1 - math.exp(-((z0 + z1) / 2) / ZF))
            q = [pr(X, 5.5, z0), pr(X, 5.5, z1), pr(X, 0, z1), pr(X, 0, z0)]
            def wall(c, side=side, ft=ft, z0=z0):
                base = "#2b2622" if side < 0 else pal["plaster"]
                c.drawRect(skia.Rect.MakeWH(300, 550), paint(mixc(base, fog, ft)))
                if side < 0:
                    for x in np.arange(0, 300, 16):
                        c.drawRect(skia.Rect.MakeXYWH(x, 0, 2, 550), paint(mixc("#141210", fog, ft)))
                        c.drawRect(skia.Rect.MakeXYWH(x + 3, 0, 5, 550), paint(mixc("#3a332c", fog, ft), 0.6))
                    c.drawRect(skia.Rect.MakeXYWH(0, 380, 300, 170), paint(mixc("#6c6458", fog, ft)))
                else:
                    for x in (0, 150):
                        c.drawRect(skia.Rect.MakeXYWH(x, 0, 14, 550), paint(mixc(pal["wood"], fog, ft)))
                    c.drawRect(skia.Rect.MakeXYWH(0, 300, 300, 12), paint(mixc(pal["wood"], fog, ft)))
                    c.drawRect(skia.Rect.MakeXYWH(40, 330, 90, 120), paint(mixc("#e3dcc8", fog, ft)))
                    for k in range(5):
                        c.drawRect(skia.Rect.MakeXYWH(40 + k * 22, 330, 3, 120), paint(mixc(pal["wood"], fog, ft)))
                    c.drawRect(skia.Rect.MakeXYWH(0, 500, 300, 50), paint(mixc("#54504a", fog, ft)))
                c.drawRect(skia.Rect.MakeWH(300, 550), paint(shader=linear((0, 0), (0, 550), ["#000000", "#000000"], None, [0.0, 0.35])))
            on_quad(cN, q, 300, 550, wall)
        # drainpipes, rain barrels, plants, crates
        for zz in np.arange(2.0, ZE - 4, 3.3):
            draw_prop(cN, pr, X - side * 0.25, zz + r.uniform(0, 1.5), r.choice([0, 2, 2, 3, 1]), pal, fog, ZF, r)
    # laundry lines across
    for zl in np.arange(3.0, ZE, 4.5):
        a, b = pr(-XW, 3.4, zl), pr(XW, 3.4, zl)
        s = pr.scale(zl)
        cN.drawPath(smooth([a, ((a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + 0.25 * s), b], closed=False), paint(fogged("#1e1c1a", zl, fog, ZF), stroke=max(1, 0.015 * s)))
        for k in range(r.integers(2, 5)):
            u = r.uniform(0.1, 0.85)
            x0 = a[0] + (b[0] - a[0]) * u
            yy = a[1] + 0.25 * s * 4 * u * (1 - u)
            cw = r.uniform(0.35, 0.6) * s; ch = r.uniform(0.5, 0.9) * s
            cc = fogged(r.choice(["#d9d4c8", "#6d7d96", "#b9a48a", "#e6e0d4", "#8a5a5a", "#4c5a6e"]), zl, fog, ZF)
            cN.drawPath(poly([(x0, yy), (x0 + cw, yy + 0.02 * s), (x0 + cw * 0.95, yy + ch), (x0 + cw * 0.05, yy + ch * 0.95)]), paint(cc))
            cN.drawPath(poly([(x0, yy), (x0 + cw, yy + 0.02 * s), (x0 + cw * 0.95, yy + ch), (x0 + cw * 0.05, yy + ch * 0.95)]),
                        paint(shader=linear((x0, yy), (x0, yy + ch), ["#000000", "#000000"], None, [0, 0.3])))
    # a hanging lantern
    lx, ly = pr(0.6, 2.6, 6.0); s = pr.scale(6.0)
    cN.drawCircle(lx, ly, 0.7 * s, paint(pal["lantern"], 0.25, blur=0.4 * s))
    cN.drawPath(ellipse(lx, ly, 0.18 * s, 0.25 * s), paint(pal["lantern"]))
    st.add("alley", 0.6, finish(sN, 0.08, seed + 1))
    st.meta.update(dict(proj=(cam_h, 1150, W / 2, vpy, 0.0), fog=fog, pal=palname, lantern=(lx, ly, s)))
    return st


# --------------------------------------------------------------------------- #
# INTERIOR: tatami room, shoji, tokonoma, window to the grey street
# --------------------------------------------------------------------------- #
def build_interior(palname="dawn", seed=51, cam_h=1.05, warm=1.0):
    pal = PAL[palname]
    vpy = H * 0.47
    pr = Proj(cam_h, 720, W / 2, vpy)
    st = Set("interior")
    r = np.random.default_rng(seed)
    s_, c = new_canvas()
    Wd, D, Hh = 2.4, 4.6, 2.4      # half width, back wall depth, ceiling
    wall = mixc("#8b7d64", pal["plaster"], 0.3)
    dark = "#1c1814"
    # back wall
    bq = [pr(-Wd, Hh, D), pr(Wd, Hh, D), pr(Wd, 0, D), pr(-Wd, 0, D)]
    def back(cv):
        cv.drawRect(skia.Rect.MakeWH(580, 250), paint(wall))
        # shoji panels with warm daylight
        for k in range(4):
            x0 = 20 + k * 140
            lightc = mixc("#e6dcc4", pal["horizon"], 0.35)
            if k == 2:   # open panel: view of the grey street
                cv.drawRect(skia.Rect.MakeXYWH(x0, 20, 130, 210), paint(pal["horizon"]))
                cv.drawRect(skia.Rect.MakeXYWH(x0, 150, 130, 80), paint(mixc(pal["ground"], pal["fog"], 0.4)))
                for hx in (x0 + 10, x0 + 85):
                    cv.drawRect(skia.Rect.MakeXYWH(hx, 60, 40, 110), paint(mixc(pal["wood"], pal["fog"], 0.5)))
                    cv.drawRect(skia.Rect.MakeXYWH(hx - 5, 55, 50, 10), paint(mixc(pal["roof"], pal["fog"], 0.5)))
                cv.drawRect(skia.Rect.MakeXYWH(x0, 20, 130, 210), paint(dark, stroke=5))
                continue
            cv.drawRect(skia.Rect.MakeXYWH(x0, 20, 130, 210), paint(lightc))
            for gx in range(1, 4):
                cv.drawRect(skia.Rect.MakeXYWH(x0 + gx * 32.5, 20, 2.5, 210), paint(shade(pal["wood"], 0.1)))
            for gy in range(1, 7):
                cv.drawRect(skia.Rect.MakeXYWH(x0, 20 + gy * 30, 130, 2.5), paint(shade(pal["wood"], 0.1)))
            cv.drawRect(skia.Rect.MakeXYWH(x0, 20, 130, 210), paint(dark, stroke=5))
        cv.drawRect(skia.Rect.MakeXYWH(0, 0, 580, 20), paint(shade(pal["wood"], -0.2)))
        cv.drawRect(skia.Rect.MakeXYWH(0, 230, 580, 20), paint(shade(pal["wood"], -0.3)))
    on_quad(c, bq, 580, 250, back)
    # left wall: tokonoma alcove with scroll and ikebana
    lq = [pr(-Wd, Hh, 0.6), pr(-Wd, Hh, D), pr(-Wd, 0, D), pr(-Wd, 0, 0.6)]
    def left(cv):
        cv.drawRect(skia.Rect.MakeWH(460, 250), paint(shade(wall, -0.15)))
        cv.drawRect(skia.Rect.MakeXYWH(200, 30, 200, 200), paint(shade(wall, -0.35)))
        cv.drawRect(skia.Rect.MakeXYWH(270, 45, 60, 140), paint("#e4dcc6"))
        cv.drawRect(skia.Rect.MakeXYWH(270, 45, 60, 140), paint("#5a4a32", stroke=3))
        cv.drawPath(poly([(275, 150), (290, 95), (300, 120), (312, 80), (326, 150)]), paint("#3a3a3a", 0.75))
        text(cv, "静", 300, 75, 22, face="jp", c="#2a2a2a")
        cv.drawRect(skia.Rect.MakeXYWH(200, 210, 200, 20), paint(shade(pal["wood"], 0.1)))
        cv.drawPath(poly([(292, 210), (308, 210), (312, 185), (288, 185)]), paint("#4a5a5a"))
        for k in range(4):
            cv.drawLine(300, 185, 300 + (k - 1.5) * 14, 150 - k * 6, paint("#3a4a2a", stroke=2.5))
        cv.drawCircle(318, 152, 6, paint("#b84a3a"))
        cv.drawRect(skia.Rect.MakeXYWH(190, 30, 10, 200), paint(pal["wood"]))
        cv.drawRect(skia.Rect.MakeXYWH(0, 230, 460, 20), paint(shade(pal["wood"], -0.3)))
    on_quad(c, lq, 460, 250, left)
    # right wall: tansu chest + clock + calendar
    rq = [pr(Wd, Hh, D), pr(Wd, Hh, 0.6), pr(Wd, 0, 0.6), pr(Wd, 0, D)]
    def right(cv):
        cv.drawRect(skia.Rect.MakeWH(460, 250), paint(shade(wall, -0.25)))
        cv.drawRect(skia.Rect.MakeXYWH(60, 120, 160, 110), paint("#4a3424"))
        for k in range(4):
            cv.drawRect(skia.Rect.MakeXYWH(66, 126 + k * 26, 148, 22), paint("#5c4230"))
            cv.drawCircle(140, 137 + k * 26, 3, paint("#b8a070"))
        cv.drawCircle(140, 60, 22, paint("#d8d0bc")); cv.drawCircle(140, 60, 22, paint("#3a2a1a", stroke=4))
        cv.drawLine(140, 60, 140, 46, paint("#1a1a1a", stroke=2)); cv.drawLine(140, 60, 151, 64, paint("#1a1a1a", stroke=2))
        cv.drawRect(skia.Rect.MakeXYWH(300, 50, 70, 100), paint("#e8e2d4"))
        text(cv, "昭和三十一年", 335, 75, 10, face="jp", c="#7a2a2a")
        text(cv, "5", 335, 125, 40, face="sub", c="#2a2a2a")
        cv.drawRect(skia.Rect.MakeXYWH(0, 230, 460, 20), paint(shade(pal["wood"], -0.3)))
    on_quad(c, rq, 460, 250, right)
    # ceiling boards
    cq = [pr(-Wd, Hh, 0.4), pr(Wd, Hh, 0.4), pr(Wd, Hh, D), pr(-Wd, Hh, D)]
    def ceil(cv):
        cv.drawRect(skia.Rect.MakeWH(580, 480), paint("#3a2e24"))
        for k in range(0, 580, 36):
            cv.drawRect(skia.Rect.MakeXYWH(k, 0, 4, 480), paint("#241c16"))
    on_quad(c, cq, 580, 480, ceil)
    # tatami floor
    fq = [pr(-Wd, 0, 0.4), pr(Wd, 0, 0.4), pr(Wd, 0, D), pr(-Wd, 0, D)]
    def floor(cv):
        cv.drawRect(skia.Rect.MakeWH(580, 480), paint("#8f8a5e"))
        for (x, y, w_, h_) in [(0, 0, 180, 90), (180, 0, 180, 90), (360, 0, 220, 90), (0, 90, 90, 180), (90, 90, 180, 90), (90, 180, 180, 90),
                               (270, 90, 90, 180), (360, 90, 220, 90), (360, 180, 220, 90), (0, 270, 180, 90), (180, 270, 180, 90), (360, 270, 220, 90),
                               (0, 360, 290, 120), (290, 360, 290, 120)]:
            cv.drawRect(skia.Rect.MakeXYWH(x + 2, y + 2, w_ - 4, h_ - 4), paint(shade("#968f62", r.uniform(-0.08, 0.08))))
            for k in np.arange(x + 4, x + w_ - 4, 3.0):
                cv.drawLine(k, y + 4, k, y + h_ - 4, paint("#7a7450", 0.35, stroke=0.8))
            cv.drawRect(skia.Rect.MakeXYWH(x, y, w_, h_), paint("#2a2a24", stroke=4))
    on_quad(c, fq, 580, 480, floor)
    # window light falloff and lamp-warmth
    c.drawRect(skia.Rect.MakeLTRB(-PAD, -PAD, W + PAD, H + PAD), paint(shader=radial((W * 0.5, H * 0.5), H * 0.7, ["#000000", "#000000"], None, [0.0, 0.45])))
    st.add("room", 0.5, finish(s_, 0.08, seed))
    st.meta.update(dict(proj=(cam_h, 720, W / 2, vpy, 0.0), pal=palname, fog=pal["fog"]))
    return st


# --------------------------------------------------------------------------- #
# CLINIC waiting room (green-grey 1950s municipal interior)
# --------------------------------------------------------------------------- #
def build_clinic(palname="sick", seed=61, cam_h=1.55):
    pal = PAL[palname]
    vpy = H * 0.45
    pr = Proj(cam_h, 1050, W / 2, vpy)
    st = Set("clinic")
    r = np.random.default_rng(seed)
    s_, c = new_canvas()
    Wd, D, Hh = 2.6, 14.0, 3.3
    green = "#8d9a86"
    fog = mixc(pal["fog"], "#c8cbb8", 0.3); ZF = 30
    def wallfn(cv, w_, h_, win=False, posters=False, door=False):
        cv.drawRect(skia.Rect.MakeWH(w_, h_), paint(green))
        cv.drawRect(skia.Rect.MakeXYWH(0, h_ * 0.62, w_, h_ * 0.38), paint("#5a4a36"))
        for x in np.arange(0, w_, 18):
            cv.drawRect(skia.Rect.MakeXYWH(x, h_ * 0.62, 2, h_ * 0.38), paint("#3a3026"))
        cv.drawRect(skia.Rect.MakeXYWH(0, h_ * 0.6, w_, 8), paint("#3a3026"))
        if win:
            for x in np.arange(60, w_ - 100, 260):
                cv.drawRect(skia.Rect.MakeXYWH(x, h_ * 0.14, 160, h_ * 0.42), paint("#e8ecdc"))
                for gx in range(1, 3):
                    cv.drawRect(skia.Rect.MakeXYWH(x + gx * 53, h_ * 0.14, 4, h_ * 0.42), paint("#4a4a40"))
                cv.drawRect(skia.Rect.MakeXYWH(x, h_ * 0.35, 160, 4), paint("#4a4a40"))
                cv.drawRect(skia.Rect.MakeXYWH(x, h_ * 0.14, 160, h_ * 0.42), paint("#4a4a40", stroke=6))
        if posters:
            for k, (x, t1, t2) in enumerate([(80, "衛生", "手洗い"), (420, "健康", "検診"), (760, "受付", "→"), (1100, "注意", "")]):
                if x > w_ - 120:
                    continue
                cv.drawRect(skia.Rect.MakeXYWH(x, h_ * 0.2, 110, 150), paint("#e2dcc8"))
                cv.drawRect(skia.Rect.MakeXYWH(x, h_ * 0.2, 110, 40), paint(["#8a3a30", "#2e4a6a", "#3a5a3a", "#8a6a2a"][k]))
                text(cv, t1, x + 55, h_ * 0.2 + 32, 28, face="jp", c="#f2efe6")
                text(cv, t2, x + 55, h_ * 0.2 + 100, 26, face="jp", c="#2a2a2a")
            cv.drawCircle(w_ - 200, h_ * 0.18, 34, paint("#e8e2d0")); cv.drawCircle(w_ - 200, h_ * 0.18, 34, paint("#2a2a26", stroke=6))
            cv.drawLine(w_ - 200, h_ * 0.18, w_ - 200, h_ * 0.18 - 24, paint("#111", stroke=3)); cv.drawLine(w_ - 200, h_ * 0.18, w_ - 184, h_ * 0.18 + 6, paint("#111", stroke=3))
        if door:
            cv.drawRect(skia.Rect.MakeXYWH(w_ * 0.38, h_ * 0.15, w_ * 0.24, h_ * 0.85), paint("#4a3a2a"))
            cv.drawRect(skia.Rect.MakeXYWH(w_ * 0.41, h_ * 0.2, w_ * 0.18, h_ * 0.3), paint("#d8dccb"))
            cv.drawRect(skia.Rect.MakeXYWH(w_ * 0.4, h_ * 0.05, w_ * 0.2, h_ * 0.08), paint("#f0ece0"))
            text(cv, "診察室", w_ * 0.5, h_ * 0.115, h_ * 0.06, face="jp", c="#1a1a1a")
    q = [pr(-Wd, Hh, D), pr(Wd, Hh, D), pr(Wd, 0, D), pr(-Wd, 0, D)]
    on_quad(c, q, 520, 330, lambda cv: wallfn(cv, 520, 330, door=True))
    q = [pr(-Wd, Hh, 0.3), pr(-Wd, Hh, D), pr(-Wd, 0, D), pr(-Wd, 0, 0.3)]
    on_quad(c, q, 1370, 330, lambda cv: wallfn(cv, 1370, 330, win=True))
    q = [pr(Wd, Hh, D), pr(Wd, Hh, 0.3), pr(Wd, 0, 0.3), pr(Wd, 0, D)]
    on_quad(c, q, 1370, 330, lambda cv: wallfn(cv, 1370, 330, posters=True))
    fq = [pr(-Wd, 0, 0.3), pr(Wd, 0, 0.3), pr(Wd, 0, D), pr(-Wd, 0, D)]
    def floor(cv):
        cv.drawRect(skia.Rect.MakeWH(520, 1370), paint("#6a5a44"))
        for x in np.arange(0, 520, 26):
            cv.drawRect(skia.Rect.MakeXYWH(x, 0, 2, 1370), paint("#3a2e22"))
        for k in range(60):
            cv.drawRect(skia.Rect.MakeXYWH(r.uniform(0, 500), r.uniform(0, 1370), 26, r.uniform(40, 140)), paint(shade("#6a5a44", r.uniform(-0.15, 0.12)), 0.6))
    on_quad(c, fq, 520, 1370, floor)
    cq = [pr(-Wd, Hh, 0.3), pr(Wd, Hh, 0.3), pr(Wd, Hh, D), pr(-Wd, Hh, D)]
    on_quad(c, cq, 520, 1370, lambda cv: (cv.drawRect(skia.Rect.MakeWH(520, 1370), paint("#b9bcaa")),
                                         [cv.drawRect(skia.Rect.MakeXYWH(0, y, 520, 6), paint("#8a8c7c")) for y in range(0, 1370, 90)]))
    # window light patches on the floor
    for zw in np.arange(1.0, D, 2.6):
        a = [pr(-Wd + 0.1, 0, zw), pr(-Wd + 1.5, 0, zw + 0.5), pr(-Wd + 1.6, 0, zw + 1.6), pr(-Wd + 0.1, 0, zw + 1.0)]
        c.drawPath(poly(a), paint("#f1f2df", 0.18, blur=6))
    # benches along the right wall
    for zb in np.arange(2.5, D - 1, 2.6):
        for (y0, y1, dx) in ((0.42, 0.47, 0.45),):
            seat = [pr(Wd - 0.5, 0.45, zb), pr(Wd - 0.05, 0.45, zb), pr(Wd - 0.05, 0.45, zb + 2.0), pr(Wd - 0.5, 0.45, zb + 2.0)]
            c.drawPath(poly(seat), paint(fogged("#6a4a30", zb, fog, ZF)))
            front = [pr(Wd - 0.5, 0.45, zb), pr(Wd - 0.5, 0.45, zb + 2.0), pr(Wd - 0.5, 0.38, zb + 2.0), pr(Wd - 0.5, 0.38, zb)]
            c.drawPath(poly(front), paint(fogged("#3e2a1a", zb, fog, ZF)))
            for zl in (zb + 0.1, zb + 1.9):
                c.drawLine(*pr(Wd - 0.45, 0.38, zl), *pr(Wd - 0.45, 0, zl), paint(fogged("#2a1e14", zb, fog, ZF), stroke=max(1, pr.scale(zl) * 0.05)))
            back = [pr(Wd - 0.08, 0.95, zb), pr(Wd - 0.08, 0.95, zb + 2.0), pr(Wd - 0.08, 0.75, zb + 2.0), pr(Wd - 0.08, 0.75, zb)]
            c.drawPath(poly(back), paint(fogged("#5a3e28", zb, fog, ZF)))
    # hanging lamps
    lamps = []
    for zl in np.arange(2.0, D, 3.5):
        a, b = pr(0, Hh, zl), pr(0, Hh - 0.6, zl)
        s = pr.scale(zl)
        c.drawLine(*a, *b, paint("#1a1a1a", stroke=max(1, 0.02 * s)))
        c.drawPath(poly([(b[0] - 0.22 * s, b[1] + 0.12 * s), (b[0] + 0.22 * s, b[1] + 0.12 * s), (b[0] + 0.08 * s, b[1]), (b[0] - 0.08 * s, b[1])]), paint("#2f3a34"))
        c.drawCircle(b[0], b[1] + 0.14 * s, 0.06 * s, paint("#fff0c8"))
        c.drawCircle(b[0], b[1] + 0.16 * s, 0.6 * s, paint("#fff0c8", 0.12, blur=0.3 * s))
        lamps.append((b[0], b[1] + 0.14 * s, s))
    st.add("room", 0.5, finish(s_, 0.08, seed))
    st.meta.update(dict(proj=(cam_h, 1050, W / 2, vpy, 0.0), pal=palname, fog=fog, lamps=lamps))
    return st


# --------------------------------------------------------------------------- #
# EXAM room (close, 2D)
# --------------------------------------------------------------------------- #
def build_exam(palname="sick", seed=71):
    pal = PAL[palname]
    st = Set("exam")
    s_, c = new_canvas()
    c.drawRect(skia.Rect.MakeLTRB(-PAD, -PAD, W + PAD, H + PAD), paint("#7d8a78"))
    c.drawRect(skia.Rect.MakeLTRB(-PAD, H * 0.62, W + PAD, H + PAD), paint("#4a3c2e"))
    # window (right) with a sill: the cat will sit outside
    wx, wy, ww, wh = W * 0.52, H * 0.12, W * 0.5, H * 0.36
    c.drawRect(skia.Rect.MakeXYWH(wx, wy, ww, wh), paint(shader=linear((0, wy), (0, wy + wh), [pal["sky_mid"], pal["horizon"]])))
    for k in range(5):
        c.drawRect(skia.Rect.MakeXYWH(wx + k * 120, wy + wh * 0.55, 110, wh * 0.45), paint(mixc(pal["wood"], pal["fog"], 0.5)))
        c.drawPath(poly([(wx + k * 120 - 10, wy + wh * 0.56), (wx + k * 120 + 120, wy + wh * 0.56), (wx + k * 120 + 55, wy + wh * 0.45)]), paint(mixc(pal["roof"], pal["fog"], 0.45)))
    c.drawRect(skia.Rect.MakeXYWH(wx - 12, wy + wh, ww + 24, 26), paint("#5a4a36"))
    for gx in (0, 0.5, 1.0):
        c.drawRect(skia.Rect.MakeXYWH(wx + ww * gx - 7, wy, 14, wh), paint("#3e3428"))
    c.drawRect(skia.Rect.MakeXYWH(wx, wy + wh * 0.5 - 6, ww, 12), paint("#3e3428"))
    # glass cabinet with bottles (left)
    cx0, cy0 = -40, H * 0.08
    c.drawRect(skia.Rect.MakeXYWH(cx0, cy0, 440, H * 0.5), paint("#4a3a2a"))
    c.drawRect(skia.Rect.MakeXYWH(cx0 + 20, cy0 + 20, 400, H * 0.5 - 40), paint("#2c322c"))
    r = np.random.default_rng(seed)
    for sh_ in range(4):
        yb = cy0 + 30 + (sh_ + 1) * (H * 0.5 - 60) / 4
        c.drawRect(skia.Rect.MakeXYWH(cx0 + 20, yb, 400, 8), paint("#6a5a44"))
        x = cx0 + 34
        while x < cx0 + 400:
            bw, bh = r.uniform(26, 48), r.uniform(60, 140)
            cc = r.choice(["#5a3a1a", "#2a4a3a", "#c8c8b8", "#6a6a3a", "#3a2a4a"])
            c.drawRect(skia.Rect.MakeXYWH(x, yb - bh, bw, bh), paint(cc, 0.9))
            c.drawRect(skia.Rect.MakeXYWH(x + bw * 0.3, yb - bh - 14, bw * 0.4, 14), paint("#2a2420"))
            c.drawRect(skia.Rect.MakeXYWH(x + 4, yb - bh * 0.6, bw - 8, bh * 0.3), paint("#e8e2d0", 0.8))
            c.drawRect(skia.Rect.MakeXYWH(x + 3, yb - bh, 4, bh), paint("#ffffff", 0.25))
            x += bw + r.uniform(6, 14)
    c.drawRect(skia.Rect.MakeXYWH(cx0 + 215, cy0 + 20, 10, H * 0.5 - 40), paint("#4a3a2a"))
    # desk with papers, stethoscope, lamp
    c.drawRect(skia.Rect.MakeLTRB(-PAD, H * 0.66, W + PAD, H * 0.7), paint("#5c4430"))
    for k in range(4):
        c.drawPath(poly([(120 + k * 18, H * 0.66 - 4 - k * 3), (330 + k * 12, H * 0.655 - k * 3), (340 + k * 12, H * 0.665), (130 + k * 18, H * 0.67)]), paint("#e8e2d2", 0.95))
    text(c, "カルテ", 230, H * 0.662, 22, face="jp", c="#3a3a3a")
    c.drawPath(smooth([(560, H * 0.66), (640, H * 0.64), (700, H * 0.66), (760, H * 0.65)], closed=False), paint("#1a1a1a", stroke=7))
    st.add("room", 0.5, finish(s_, 0.08, seed))
    st.meta.update(dict(pal=palname, window=(wx, wy, ww, wh), fog=pal["fog"]))
    return st


# --------------------------------------------------------------------------- #
# UNDERWATER bay
# --------------------------------------------------------------------------- #
def build_underwater(palname="sick", seed=81, pipe=False):
    pal = PAL[palname]
    st = Set("underwater")
    s0, c0 = new_canvas()
    c0.drawRect(skia.Rect.MakeLTRB(-PAD, -PAD, W + PAD, H + PAD), paint(shader=linear((0, -PAD), (0, H + PAD), ["#7f9a86", "#3c5448", "#1a2620", "#0d1410"], [0, 0.3, 0.7, 1])))
    r = np.random.default_rng(seed)
    for k in range(9):   # light rays
        x = r.uniform(-100, W + 100)
        c0.drawPath(poly([(x - 30, -PAD), (x + 40, -PAD), (x + 260 + k * 20, H * 0.9), (x + 80, H * 0.9)]), paint("#d8e8c8", 0.07, blur=30))
    st.add("water", 0.05, finish(s0, 0.0, seed))
    s1, c1 = new_canvas()
    for k in range(14):   # far rocks / weeds
        x = r.uniform(-PAD, W + PAD); y = H * r.uniform(0.62, 0.8)
        c1.drawPath(blob(x, y, r.uniform(120, 320), r.uniform(60, 160), 0.35, 12, k), paint(mixc("#1a2a22", "#3c5448", 0.5), 0.9))
        for j in range(4):
            bx = x + r.uniform(-100, 100)
            pts = [(bx + math.sin(i * 0.7 + j) * 18, y - i * 40) for i in range(r.integers(4, 9))]
            c1.drawPath(tapered(pts, 14, 3), paint(mixc("#22362a", "#3c5448", 0.4), 0.85))
    st.add("rocks", 0.25, finish(s1, 0.05, seed + 1, blur=4))
    s2, c2 = new_canvas()
    c2.drawPath(smooth([(-PAD, H * 0.86), (W * 0.2, H * 0.83), (W * 0.5, H * 0.87), (W * 0.8, H * 0.84), (W + PAD, H * 0.86), (W + PAD, H + PAD), (-PAD, H + PAD)], tension=0.3),
                paint("#262418"))
    for k in range(200):   # sludge
        c2.drawPath(blob(r.uniform(-PAD, W + PAD), r.uniform(H * 0.86, H + PAD), r.uniform(10, 60), r.uniform(4, 14), 0.4, 8, k),
                    paint(r.choice(["#3a3622", "#1a1812", "#4a4630", "#5a5a48"]), 0.7))
    for k in range(25):   # silvery deposits
        c2.drawCircle(r.uniform(0, W), r.uniform(H * 0.87, H), r.uniform(2, 6), paint("#c8d0d0", 0.6))
    if pipe:
        # concrete outfall pipe entering from the right
        c2.drawPath(poly([(W + PAD, H * 0.42), (W * 0.42, H * 0.5), (W * 0.42, H * 0.64), (W + PAD, H * 0.62)]), paint("#4a4a44"))
        c2.drawPath(poly([(W + PAD, H * 0.42), (W * 0.42, H * 0.5), (W * 0.42, H * 0.53), (W + PAD, H * 0.46)]), paint("#6a6a62"))
        c2.drawPath(ellipse(W * 0.42, H * 0.57, 52, 112), paint("#3a3a34"))
        c2.drawPath(ellipse(W * 0.42, H * 0.57, 40, 96), paint("#0e0e0c"))
        for k in range(30):
            c2.drawCircle(r.uniform(W * 0.45, W), r.uniform(H * 0.45, H * 0.62), r.uniform(4, 16), paint("#2a3a2a", 0.5))
        st.meta["pipe_mouth"] = (W * 0.42, H * 0.57)
    st.add("bed", 0.6, finish(s2, 0.08, seed + 2))
    st.meta.update(dict(pal=palname, fog="#3c5448"))
    return st


# --------------------------------------------------------------------------- #
# FACTORY close: steel, chimneys, outfall into dirty water
# --------------------------------------------------------------------------- #
def build_factory(palname="toxic", seed=91):
    pal = PAL[palname]
    st = Set("factory")
    hz = H * 0.70
    st.add("sky", 0.02, sky_image(pal, hz, seed, cover=0.75, glow_x=0.2))
    r = np.random.default_rng(seed)
    sF, cF = new_canvas()
    # back buildings + chimneys (tall, low angle)
    chim = []
    for k, (x, w_, h_) in enumerate([(W * 0.12, 70, 1150), (W * 0.36, 90, 1350), (W * 0.63, 80, 1250), (W * 0.86, 60, 1000)]):
        col_ = mixc("#3a3e40", pal["fog"], 0.35 - k * 0.05)
        cF.drawPath(poly([(x - w_ / 2, hz), (x - w_ * 0.36, hz - h_), (x + w_ * 0.36, hz - h_), (x + w_ / 2, hz)]), paint(col_))
        cF.drawPath(poly([(x - w_ / 2, hz), (x - w_ * 0.36, hz - h_), (x - w_ * 0.1, hz - h_), (x - w_ * 0.2, hz)]), paint(pal["key"], 0.08))
        for b in range(6):
            yb = hz - h_ * (0.15 + b * 0.15)
            cF.drawRect(skia.Rect.MakeXYWH(x - w_ * 0.45, yb, w_ * 0.9, 9), paint(shade(col_, -0.3)))
        cF.drawRect(skia.Rect.MakeXYWH(x - w_ * 0.4, hz - h_ - 10, w_ * 0.8, 16), paint(shade(col_, -0.4)))
        for b in range(0, int(h_ / 60)):   # ladder
            cF.drawLine(x + w_ * 0.2, hz - b * 60, x + w_ * 0.32, hz - b * 60, paint(shade(col_, 0.2), 0.5, stroke=2))
        chim.append((x, hz - h_ - 10))
    st.meta["chimneys"] = chim
    st.add("chimneys", 0.08, finish(sF, 0.06, seed))
    sB, cB = new_canvas()
    steel = mixc("#4b5357", pal["fog"], 0.15)
    # main sheds (corrugated) with sawtooth roofs
    for k, (x0, x1, yt) in enumerate([(-PAD, W * 0.45, hz - 520), (W * 0.4, W + PAD, hz - 430)]):
        cB.drawRect(skia.Rect.MakeLTRB(x0, yt, x1, hz + 40), paint(shade(steel, -0.1 * k)))
        for x in np.arange(x0, x1, 12):
            cB.drawRect(skia.Rect.MakeXYWH(x, yt, 3, hz + 40 - yt), paint(shade(steel, 0.18), 0.6))
        for x in np.arange(x0, x1, 110):
            cB.drawPath(poly([(x, yt), (x + 110, yt), (x + 110, yt - 70)]), paint(shade(steel, -0.25)))
            cB.drawPath(poly([(x + 100, yt - 62), (x + 110, yt - 70), (x + 110, yt)]), paint("#cfd6c8", 0.35))
        for x in np.arange(x0 + 40, x1 - 60, 150):   # dim lit windows
            for y in (yt + 90, yt + 260):
                cB.drawRect(skia.Rect.MakeXYWH(x, y, 80, 60), paint("#c9c78e", 0.55))
                cB.drawRect(skia.Rect.MakeXYWH(x, y, 80, 60), paint("#1e2224", stroke=5))
                cB.drawLine(x + 40, y, x + 40, y + 60, paint("#1e2224", stroke=4))
    # storage tanks
    for tx, tw, th in ((W * 0.75, 260, 300), (W * 0.18, 200, 240)):
        cB.drawRect(skia.Rect.MakeXYWH(tx - tw / 2, hz - th, tw, th), paint(shade(steel, 0.1)))
        cB.drawPath(ellipse(tx, hz - th, tw / 2, 30), paint(shade(steel, 0.3)))
        cB.drawRect(skia.Rect.MakeXYWH(tx - tw / 2, hz - th, tw, th), paint(shader=linear((tx - tw / 2, 0), (tx + tw / 2, 0), ["#000000", "#000000", "#000000"], [0, 0.35, 1], [0.35, 0, 0.55])))
        for y in np.arange(hz - th + 40, hz, 60):
            cB.drawLine(tx - tw / 2, y, tx + tw / 2, y, paint(shade(steel, -0.35), 0.7, stroke=3))
        text(cB, "危険", tx, hz - th * 0.5, 48, face="jp", c="#b8b090")
    # pipe rack crossing the frame
    for k, yy in enumerate((hz - 160, hz - 128, hz - 100)):
        cB.drawRect(skia.Rect.MakeLTRB(-PAD, yy, W + PAD, yy + 18 - k * 3), paint(shade("#5f676a", -0.1 * k)))
        cB.drawRect(skia.Rect.MakeLTRB(-PAD, yy, W + PAD, yy + 4), paint("#d8ddd0", 0.25))
    for x in np.arange(-PAD, W + PAD, 180):
        cB.drawRect(skia.Rect.MakeXYWH(x, hz - 170, 12, 200), paint("#2d3234"))
    st.add("works", 0.25, finish(sB, 0.07, seed + 1))
    sN, cN = new_canvas()
    # embankment and outfall pipe; dirty water foreground
    cN.drawPath(poly([(-PAD, hz + 30), (W + PAD, hz + 10), (W + PAD, hz + 140), (-PAD, hz + 170)]), paint("#55554c"))
    for x in np.arange(-PAD, W + PAD, 70):
        cN.drawLine(x, hz + 30 - x * 0.018, x + 10, hz + 165 - x * 0.025, paint("#3a3a33", 0.7, stroke=3))
    px, py = W * 0.3, hz + 95
    cN.drawPath(ellipse(px, py, 95, 70), paint("#6a6a60"))
    cN.drawPath(ellipse(px, py, 75, 55), paint("#121210"))
    cN.drawPath(poly([(px - 95, py), (px - 95, py - 30), (-PAD, py - 50), (-PAD, py + 30)]), paint("#5e5e55"))
    water_rect(cN, pal, hz + 140, H + PAD, seed, dark=0.1, streaks=300, fogk=0.15)
    for k in range(40):   # scum / foam
        cN.drawPath(blob(r.uniform(-PAD, W + PAD), r.uniform(hz + 160, H + PAD), r.uniform(30, 140), r.uniform(6, 22), 0.4, 10, k), paint(r.choice(["#b8b8a0", "#8a8a6a", "#6a6a50"]), 0.45))
    for k in range(18):   # oily sheen
        cN.drawPath(blob(r.uniform(0, W), r.uniform(hz + 200, H), r.uniform(60, 200), r.uniform(10, 30), 0.3, 12, 100 + k), paint(r.choice(["#8a7aa0", "#6a9a8a", "#a8a070"]), 0.12))
    st.add("water", 0.7, finish(sN, 0.08, seed + 2))
    st.meta.update(dict(pal=palname, outfall=(px, py), horizon=hz, fog=pal["fog"]))
    return st


# --------------------------------------------------------------------------- #
# SHORELINE: the final image
# --------------------------------------------------------------------------- #
def build_shore(palname="gray", seed=101):
    pal = PAL[palname]
    st = Set("shore")
    hz = H * 0.52
    st.add("sky", 0.02, sky_image(pal, hz, seed, cover=0.7, glow_x=0.75))
    sF, cF = new_canvas()
    mountains(cF, pal, hz, 2, seed, height=(40, 120), fog_k=(0.6, 0.35))
    tops = factory_silhouette(cF, pal, W * 0.74, hz + 4, 0.75, 0.38)
    water_rect(cF, pal, hz + 3, H * 0.78, seed, streaks=260, fogk=0.45)
    boat_side(cF, W * 0.2, hz + 60, 6, "#2a2a28", pal, 1, fogt=0.5)
    st.add("far", 0.06, finish(sF, 0.05, seed))
    st.meta["chimneys"] = tops
    sN, cN = new_canvas()
    # stone seawall foreground, with a wooden mooring post
    top = H * 0.76
    cN.drawPath(poly([(-PAD, top + 10), (W + PAD, top - 20), (W + PAD, H + PAD), (-PAD, H + PAD)]), paint("#4c4c48"))
    r = np.random.default_rng(seed)
    for row in range(8):
        y = top + row * 70 - 10
        x = -PAD + (row % 2) * 60
        while x < W + PAD:
            w_ = r.uniform(100, 180)
            cN.drawPath(poly([(x + 4, y + 4 - x * 0.028), (x + w_ - 4, y + 4 - (x + w_) * 0.028), (x + w_ - 4, y + 66 - (x + w_) * 0.028), (x + 4, y + 66 - x * 0.028)]),
                        paint(shade("#5a5a54", r.uniform(-0.2, 0.12))))
            x += w_
    cN.drawPath(poly([(-PAD, top + 10), (W + PAD, top - 20), (W + PAD, top - 4), (-PAD, top + 26)]), paint("#76766e"))
    cN.drawPath(tapered([(W * 0.18, top + 40), (W * 0.18, top - 260)], 70, 60), paint("#2a2420"))
    cN.drawPath(ellipse(W * 0.18, top - 262, 35, 12), paint("#4a3e32"))
    cN.drawPath(smooth([(W * 0.18 + 30, top - 200), (W * 0.45, top - 60), (W * 0.62, top - 40)], closed=False), paint("#6a5e48", stroke=8))
    # abandoned net + sandal on the wall
    cN.drawPath(blob(W * 0.82, top - 10, 120, 30, 0.35, 12, 3), paint("#3c3c32", 0.95))
    cN.drawPath(ellipse(W * 0.55, top - 5, 34, 10), paint("#8a7050"))
    cN.drawLine(W * 0.55 - 10, top - 10, W * 0.55 + 6, top - 2, paint("#6a2a2a", stroke=3))
    st.add("wall", 0.8, finish(sN, 0.08, seed + 1))
    st.meta.update(dict(pal=palname, wall_top=top, horizon=hz, fog=pal["fog"]))
    return st
