"""Shots 4-8 of the opening: THE COLD (5.37-9.85) and THE COAL (9.85-15.0)."""
import math
import numpy as np
import skia
from core import *
from core import _h
from chars import *
from figures import *
from london import *
from shots import B, Cam, fog_cam, handheld, lightd, bokeh


def mapped(c, src, quad):
    """concat a perspective matrix that maps flat rect src=(x0,y0,x1,y1) onto screen quad [tl,tr,br,bl]"""
    x0, y0, x1, y1 = src
    m = skia.Matrix()
    ok = m.setPolyToPoly([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], [P(*q) for q in quad])
    assert ok
    c.save()
    c.concat(m)
    return m


class P3:
    """pinhole street camera"""

    def __init__(self, f, hor, vx, ch, cz=0.0, cx=0.0):
        self.f, self.hor, self.vx, self.ch, self.cz, self.cx = f, hor, vx, ch, cz, cx

    def __call__(self, X, Y, Z):
        Z = Z - self.cz
        return (self.vx + self.f * (X - self.cx) / Z, self.hor - self.f * (Y - self.ch) / Z)

    def scale(self, Z):
        return self.f / (Z - self.cz)


# ====================================================================== S4: THE COLD - frosty terraced street at dawn
def s4_street(c, t, u):
    cz = 1.4 * u                      # slow dolly forward
    pj = P3(1100, 1120 - 20 * smooth(clamp(u / 1.8)), 540, 1.6, cz=cz)
    # sky: cold dawn
    c.drawPaint(lgrad((0, 0), (0, 1150), [(0, hexc("#16213b")), (0.55, hexc("#4d6185")), (0.9, hexc("#a9a8b8")), (1, hexc("#d8b9a0"))]))
    # distant city silhouettes at the end of the street + a church spire
    far = hexc("#56607a")
    for k in range(9):
        bx = 380 + k * 40
        c.drawRect(skia.Rect(bx, pj.hor - 60 - (k * 37 % 50), bx + 44, pj.hor + 4), fill(far))
    c.drawPath(poly([(560, pj.hor - 150), (575, pj.hor - 60), (545, pj.hor - 60)]), fill(far))
    pots_all = []
    lamps = []
    # terraces on both sides (flat drawing mapped in perspective)
    n, hw, hh = 12, 200.0, 300.0
    Ztop = 12.0  # metres represented by 1.6*hh
    for side, X, seed in ((-1, -7.5, 11), (1, 7.5, 12)):
        for seg, (zn, zf) in enumerate(((6.0, 66.0), (66.0, 126.0))):
            quad = [pj(X, Ztop, zn), pj(X, Ztop, zf), pj(X, 0, zf), pj(X, 0, zn)]
            if side > 0:
                quad = [pj(X, Ztop, zf), pj(X, Ztop, zn), pj(X, 0, zn), pj(X, 0, zf)]
            m = mapped(c, (0, 300 - 1.6 * hh, n * hw, 300), quad)
            pots, wl = terrace(c, 0, 300, n, hw, hh, t, seed=seed + seg * 7, soot=0.35, lit_p=0.45, frost=0.7, lw=2.0,
                               roof="#3b4152", bscale=1.0)
            c.restore()
            dimk = 1.0 if seg == 0 else 0.6
            for (px, py) in pots:
                q = m.mapXY(px, py)
                q2 = m.mapXY(px, py - 10)
                pots_all.append((q.x(), q.y(), abs(q.y() - q2.y()) / 10.0))
            for (wx, wy, a) in wl:
                q = m.mapXY(wx, wy)
                lamps.append((q.x(), q.y(), a * dimk))
    # mist veil over the far houses (depth)
    fog_layer(c, t, density=0.35, scale=1.2, wind=(0.03, 0.0), contrast=1.2, ground=0.6, falloff=0.12, floor_d=0.05,
              color="#a8b4c8", dark="#7d8aa2", seed=2.2, res_div=3)
    # chimney smoke rising almost straight up in the still freezing air
    for i, (x, y, sc) in enumerate(pots_all):
        if sc < 0.08 or y < -100 or i % 2:
            continue
        smoke_plume(c, t + 3.0, x, y, rate=4, life=4.0, rise=70 * sc * 4, spread=4 * sc * 4, grow=60 * sc * 4, r0=5 * sc * 4,
                    wind=(6 * sc * 4, 0), color="#5d6070", color2="#aeb3c0", alpha=0.5, seed=i, turb=10 * sc * 4)
    # street: frosty setts + pavements
    cobbles(c, -200, pj.hor - 2, 1300, 1950, pj.hor, 540, wet=0.3, base="#4a4d58", t=t, frost=1.0, seed=6,
            reflections=[])
    for X0, X1 in ((-7.5, -5.2), (5.2, 7.5)):
        c.drawPath(poly([pj(X0, 0.14, 2.5), pj(X1, 0.14, 2.5), pj(X1, 0.14, 200), pj(X0, 0.14, 200)]), fill(hexc("#8c93a2")))
        c.drawPath(poly([pj(X0, 0.14, 2.5), pj(X1, 0.14, 2.5), pj(X1, 0.14, 200), pj(X0, 0.14, 200)]), fill(hexc("#e6eef8"), 0.18))
        xk = X1 if X0 < 0 else X0
        c.drawPath(poly([pj(xk, 0.14, 2.5), pj(xk, 0.0, 2.5), pj(xk, 0.0, 200), pj(xk, 0.14, 200)]), fill(hexc("#b9bcc4")))
    # a red bus crossing at the end of the street
    bxp = -300 + 260 * (u + 1.0)
    rt_bus_side(c, 380 + bxp * 0.5, pj(0, 0, 120)[1], 92, t, lw=1.0, facing=1, interior=0.6, wheel_rot=t * 6)
    items = []
    for k in range(4):
        items.append((14 + k * 17 - cz * 0 , "lamp", -5.0 if k % 2 == 0 else 5.0, k))
    items.append((15.0, "phone", -4.8, 0))
    peds = [(-6.4, 13.0, -1.3, "headscarf", "#5b2b2b", "#3a2f2a"), (6.3, 11.5, 1.1, "bowler", "#2a2a33", "#22252d"),
            (-6.0, 24.0, 1.2, "flatcap", "#3b3326", "#4a3e30"), (6.6, 30.0, -1.0, "trilby", "#2e3a2e", "#33302e"),
            (-6.8, 40.0, -1.1, "bowler", "#222", "#2a2a2a")]
    for k, (X, Z0, v, hat, scarf, coat) in enumerate(peds):
        items.append((Z0 - v * t * 0.6, "ped", X, k))
    items.sort(key=lambda it: -it[0])
    for Z, kind, X, k in items:
        if Z - cz < 2.6:
            continue
        sc = pj.scale(Z)
        bx, by = pj(X, 0, Z)
        dm = 1 - math.exp(-max(0, Z - 10) / 70)
        if kind == "lamp":
            lp = lamp_post(c, bx, by, 4.2 * sc, on=0.9, col_=mix(hexc("#14171d"), hexc("#7d8aa2"), dm), t=t, seed=k)
            lamps.append((lp[0], lp[1], 1.4))
        elif kind == "phone":
            lp = phone_box(c, bx, by, 2.5 * sc, lit=0.8, lw=1.2, frost=0.6)
            lamps.append((lp[0], lp[1], 0.6))
        else:
            X_, Z0, v, hat, scarf, coat = peds[k]
            coat_figure(c, bx, by, 1.72 * sc, t, seed=40 + k, walk=1.0, coat=coat, hat=hat, scarf=scarf,
                        facing=1 if v > 0 else -1, alpha=1 - 0.7 * dm, light=0.3)
            hp = (bx + 0.02 * sc * (1 if v > 0 else -1), by - 1.6 * sc)
            tt = (t + k * 0.37) % 1.1
            breath_puff(c, t, hp[0], hp[1], t - tt, scale=0.18 * sc, dirx=0.5 if v > 0 else -0.5, diry=-0.3, alpha=0.4,
                        col_="#e8eef8", life=1.0, seed=k)
    # lamp halos in the thin dawn mist + window glows
    fl = sorted(lamps, key=lambda a: -a[2])[:8]
    fog_layer(c, t, density=0.22, scale=1.6, wind=(0.02, 0.0), contrast=1.4, ground=0.72, falloff=0.25, floor_d=0.15,
              color="#b4c0d4", dark="#8592ac", seed=4.4, res_div=3,
              lamps=[(x, y, 90 * a, 0.7 * a, hexc("#ffc070")) for (x, y, a) in fl])
    # ice crystals glinting in the air
    soot_particles(c, t, n=50, seed=31, wind=(6, 4), size=(0.8, 2.2), alpha=0.5, color="#e8f2ff", fall=6)
    return dict(lift=(0.0, 0.02, 0.06), gamma=(0.95, 1.0, 1.08), gain=(0.9, 0.98, 1.12), sat=0.85, contrast=1.08,
                vignette=0.45, grain=0.03, bloom=0.45, warm_hi=(0.06, 0.02, -0.04))


# ====================================================================== S5: THE COLD - the parlour, warming hands at the fire
def _flick(t, seed=0.0):
    return 0.82 + 0.1 * n1(t * 9.0, seed) + 0.08 * n1(t * 23.0, seed + 3)


def s5_parlour(c, t, u):
    fl = _flick(t)
    hx, hy, hr = handheld(t, 4, 5.0, 0.15)
    push = 1.0 + 0.035 * u
    with xform(c, 540 + hx, 960 + hy, hr, push, push):
        c.translate(-540, -960)
        # --- back wall + window (cold blue light) ------------------------------------
        wallpaper(c, -60, -60, 1140, 1600, base="#56604a", motif="#7d8762", scale=1.1)
        c.drawRect(skia.Rect(-60, 1340, 1140, 1600), fill(hexc("#3a2a1e")))  # dado / skirting
        c.drawRect(skia.Rect(-60, 1330, 1140, 1350), fill(hexc("#6b4a30")))
        frost_window(c, 70, 300, 330, 560, t, frost=0.85, seed=3)
        # picture frame + calendar (December 1952)
        c.drawRect(skia.Rect(700, 230, 930, 400), fill(hexc("#4a3020")))
        c.drawRect(skia.Rect(715, 245, 915, 385), fill(hexc("#a89a7c")))
        c.drawPath(ellipse(815, 320, 60, 50), fill(hexc("#6b604c")))
        c.drawRect(skia.Rect(560, 250, 660, 380), fill(hexc("#efe8d6")))
        c.drawRect(skia.Rect(560, 250, 660, 285), fill(hexc("#9a2a22")))
        f = font("Montserrat-Bold.ttf", 22)
        c.drawString("DEC 1952", 565, 278, f, fill(hexc("#f4efe0")))
        fb = font("Montserrat-Black.ttf", 62)
        c.drawString("5", 592, 360, fb, fill(hexc("#2a2420")))
        # --- Joan in the armchair (background right) --------------------------------
        armchair(c, 830, 1300, 190, colr="#7a3f2c")
        jl = lightd(key="#ffa860", key_dir=(-0.3, 0.9), rim="#9fbfff", rim_a=0.35, amb=0.82 * fl)
        cardigan_body(c, 830, 1010, 125, knit="#a8443a", blouse="#f2ead8", lw=2.0, amb=0.85 * fl, length=2.2)
        # tartan blanket over her knees
        bl = rrect(650, 1150, 360, 230, 40)
        c.drawPath(bl, fill(hexc("#2f4a3a")))
        with clip_to(c, bl):
            for k in range(8):
                c.drawLine(650 + k * 48, 1150, 650 + k * 48, 1380, stroke(hexc("#8a2a22"), 10, a=0.7))
                c.drawLine(650, 1160 + k * 30, 1010, 1160 + k * 30, stroke(hexc("#c9b25a"), 3, a=0.6))
            c.drawPaint(lgrad((0, 1380), (0, 1150), [(0, [1.0, 0.55, 0.2, 0.25 * fl]), (1, [0, 0, 0, 0.2])]))
        c.drawPath(bl, stroke(INK, 3))
        jb = 0.6 * pulse(u, 1.3, 0.05, 0.14)
        je = E(lid=0.05, brow_up=0.35, brow_sad=0.5, eye_y=0.55, eye_x=-0.45, blink=jb, mouth_open=0.05)
        pr, face = draw_head(c, 830 + 2 * math.sin(t * 7), 880, 150, JOAN, je, yaw=-0.18, pitch=0.12, light=jl, cap=False,
                             hair_style="bob")
        # --- Edie with the coal scuttle (mid-ground left) ---------------------------
        pour = smooth(clamp((u - 0.55) / 0.5))
        lean = 10 + 14 * pour
        el = lightd(key="#ffaa60", key_dir=(0.3, 0.9), rim="#9fbfff", rim_a=0.55, amb=0.85 * fl)
        ex, ey = 270, 640 + 40 * pour
        with xform(c, ex, ey + 140, lean):
            cardigan_body(c, 0, 0, 150, knit="#3f6a4a", blouse="#efe6d2", apron="#d9d0bd", lw=2.2, amb=0.82 * fl,
                          rim=hexc("#9fbfff"), rim_a=0.4, length=3.2)
        # her arms carry the scuttle forward
        sc_x, sc_y = 420 + 60 * pour, 1000 + 40 * pour
        limb(c, (ex + 130, ey + 260), (sc_x - 20, sc_y - 90), 40, 34, hexc("#3f6a4a"), True, 2.2)
        coal_scuttle(c, sc_x, sc_y, 110, ang=-10 - 55 * pour, coal=True, light=0.35 * fl)
        limb(c, (ex - 40, ey + 300), (sc_x - 90, sc_y - 20), 40, 34, shade(hexc("#3f6a4a"), 0.9), True, 2.2)
        draw_fist(c, sc_x - 70, sc_y - 120, 90, -10, EDIE, light=0.2)
        ee = E(lid=0.2, brow_sad=0.45, eye_y=0.7, eye_x=0.4, mouth_open=0.08, blink=pulse(u, 0.4, 0.04, 0.12))
        draw_head(c, ex + 40 + lean * 3.2, ey, 165, EDIE, ee, yaw=0.2, pitch=0.25 + 0.15 * pour, roll=math.radians(lean * 0.6),
                  light=el, cap=False, hair_style="waves")
        # --- Albert kneeling at the fire, hands out to the warmth ------------------
        al = lightd(key="#ffb070", key_dir=(0.0, 1.0), rim="#9fbfff", rim_a=0.5, amb=0.86 * fl)
        ax, ay = 560, 760
        s = 205
        st = s * 1.75
        neck_y = ay + s * 0.98
        rub = 1 - smooth(clamp((u - 0.9) / 0.4))
        conductor_torso(c, ax, neck_y, st, ALBERT, t, breath=0.5 + 0.5 * math.sin(t * 3), light=al, rim=hexc("#9fbfff"), rim_a=0.5)
        ae = E(lid=0.4 + 0.15 * (1 - rub), brow_sad=0.55, brow_in=0.2, eye_y=0.6, irritation=0.25, mouth_open=0.08 + 0.06 * rub,
               blink=max(pulse(u, 0.25, 0.04, 0.12), pulse(u, 1.9, 0.04, 0.12)), frown=0.1)
        pr, face = draw_head(c, ax, ay, s, ALBERT, ae, yaw=0.06, pitch=0.18, light=al, cap=True)
        peak_shadow(c, pr, s, face, 0.3)
        collar(c, ax, neck_y - s * 0.05, s, ALBERT["shirt"], 2.6)
        # forearms + hands: rubbing together, then opened toward the fire (and the camera)
        for side in (-1, 1):
            sh_ = (ax + side * st * 0.85, neck_y + st * 0.45)
            if rub > 0.5:
                wr = (ax + side * (60 + 25 * math.sin(t * 14) * side), neck_y + st * 1.05)
            else:
                wr = (ax + side * 230, neck_y + st * 0.95)
            el_ = (ax + side * st * 0.95, neck_y + st * 1.25)
            limb(c, sh_, el_, st * 0.22, st * 0.2, ALBERT["jacket"], True, 2.6)
            limb(c, el_, wr, st * 0.2, st * 0.16, ALBERT["jacket"], True, 2.6)
            if rub > 0.5:
                draw_fist(c, wr[0], wr[1], 150, -90 + side * 25, ALBERT, light=0.35 * fl)
            else:
                draw_palm(c, wr[0], wr[1], 200, -90 + side * 18, ALBERT, spread=1.0, light=0.45 * fl, t=t, seed=side)
        # coal lumps flying from the scuttle into the fire (toward camera)
        for k in range(7):
            t0 = 0.95 + k * 0.05
            a = (u - t0) / 0.42
            if 0 < a < 1:
                x0, y0 = sc_x + 90, sc_y - 40
                x1, y1 = 420 + k * 45, 1900
                x = x0 + (x1 - x0) * a
                y = y0 + (y1 - y0) * a - 260 * math.sin(math.pi * a) * 0.6
                coal_lump(c, x, y, (18 + 40 * a ** 2) * (0.8 + 0.1 * (k % 3)), 70 + k, glow_a=0.2 * a, t=t)
        # warm light spill over the whole room + cold window rim
        c.drawPaint(lgrad((540, 1900), (540, 300), [(0, [1.0, 0.5, 0.15, 0.32 * fl]), (0.6, [1.0, 0.45, 0.1, 0.0])],
                          blend=skia.BlendMode.kScreen))
        c.drawPaint(rgrad((230, 560), 700, [(0, [0.5, 0.65, 0.9, 0.18]), (1, [0, 0, 0, 0])], blend=skia.BlendMode.kScreen))
    # --- the fire itself in the foreground, out of focus -----------------------------
    with layer(c, 1.0, blur=14):
        c.drawRect(skia.Rect(-20, 1640, 1100, 1960), fill(hexc("#0d0907")))
        flames(c, 540, 1960, 1200, 520 * (1.0 + 0.5 * pulse(u, 1.35, 0.05, 0.6)), t, seed=3, intensity=1.0, n=11)
        for k in range(4):
            c.drawLine(-20, 1700 + k * 70, 1100, 1700 + k * 70, stroke(hexc("#0a0706"), 26))
    sparks(c, 540, 1900, 900, t, rate=10 + 40 * pulse(u, 1.35, 0.05, 0.5), life=1.4, rise=700, alpha=0.9)
    fog_layer(c, t, density=0.12, scale=2.0, wind=(0.02, -0.03), contrast=1.6, ground=0.2, falloff=0.6, floor_d=0.3,
              color="#c9a070", dark="#6a4a30", seed=9.1, res_div=4)
    return dict(lift=(0.03, 0.02, 0.04), gamma=(1.0, 0.98, 0.98), gain=(1.08, 0.98, 0.9), sat=0.95, contrast=1.1,
                vignette=0.5, grain=0.03, bloom=0.55, cool_lo=(-0.03, 0.0, 0.05))


# ====================================================================== S6: coal hits the fire (ECU)
def s6_coal(c, t, u):
    fl = _flick(t, 2.0)
    hx, hy, hr = handheld(t, 5, 6.0, 0.2)
    flare = pulse(u, 0.32, 0.05, 0.5)
    c.drawPaint(lgrad((0, 0), (0, H), [(0, hexc("#160e0a")), (1, hexc("#2a1810"))]))
    with xform(c, hx, hy, 0):
        # firebrick back of the grate, sooted
        c.drawRect(skia.Rect(-40, -40, 1120, 1500), brick_paint(org=(0, 0), bsize=(140, 46), c1="#6a3a28", c2="#4a2618",
                                                                 mortar="#3a2a20", soot=0.85, sootc="#0d0a08"))
        c.drawPaint(rgrad((540, 1350), 1100, [(0, [1.0, 0.45, 0.12, 0.55 * fl + 0.3 * flare]), (1, [0, 0, 0, 0])],
                          blend=skia.BlendMode.kScreen))
        # dark smoke starting up the flue
        smoke_plume(c, t, 540, 1000, rate=8, life=2.6, rise=380, spread=120, grow=260, r0=60, wind=(0, 0), color="#1a1410",
                    color2="#4a3e34", alpha=0.6, seed=4, turb=60)
        flames(c, 540, 1480, 1250, 900 * (1.0 + 0.7 * flare), t, seed=7, intensity=1.0 + 0.5 * flare, n=12)
        # bed of glowing coals
        r = rng(77)
        for k in range(26):
            x = r.uniform(-60, 1140)
            y = r.uniform(1420, 1800)
            coal_lump(c, x, y, r.uniform(55, 95), 300 + k, glow_a=0.85 * r.uniform(0.5, 1.0), t=t)
        # new lumps falling in, bouncing to rest
        for k in range(6):
            t0 = 0.02 + k * 0.05
            a = clamp((u - t0) / 0.3)
            if u < t0:
                continue
            x_end = 160 + k * 150 + 30 * math.sin(k)
            y_end = 1350 + (k % 2) * 60
            if a < 1:
                y = -150 + (y_end + 150) * a ** 2
            else:
                y = y_end - 40 * abs(math.sin((u - t0 - 0.3) * 18)) * math.exp(-(u - t0 - 0.3) * 9)
            coal_lump(c, x_end, y, 85 + 10 * (k % 3), 500 + k, glow_a=0.25 * clamp((u - t0 - 0.3) / 0.5), t=t)
        # iron grate bars in front
        for k in range(4):
            c.drawLine(-40, 1560 + k * 110, 1120, 1560 + k * 110, stroke(hexc("#0a0807"), 34))
            c.drawLine(-40, 1550 + k * 110, 1120, 1550 + k * 110, stroke(hexc("#ff8a3a"), 3, a=0.35 * fl))
    sparks(c, 540, 1350, 900, t, rate=20 + 120 * flare, life=1.0, rise=900, seed=9)
    return dict(lift=(0.02, 0.0, 0.0), gamma=(1.0, 0.96, 0.9), gain=(1.08, 0.95, 0.82), sat=1.0, contrast=1.12,
                vignette=0.5, grain=0.03, bloom=0.7)


# ====================================================================== S7: the flames light his face
def s7_face(c, t, u):
    fl = _flick(t, 4.0)
    hx, hy, hr = handheld(t, 4, 7.0, 0.15)
    c.drawPaint(lgrad((0, 0), (0, H), [(0, hexc("#1a120e")), (1, hexc("#3a2416"))]))
    # wall behind with dancing firelight shadows
    with layer(c, 1.0, blur=18):
        wallpaper(c, -40, -40, 1120, 1960, base="#3a3a2c", motif="#55563e", scale=1.6)
        for k in range(3):
            x = 300 + k * 260 + 60 * n1(t * 3 + k, 2)
            c.drawPath(ellipse(x, 600, 200, 500), fill(hexc("#ff9040"), 0.12 * fl, blend=skia.BlendMode.kScreen))
        bokeh(c, 150, 420, 120, "#9fbfff", 0.25)  # window far behind
    s = 600 * (1 + 0.025 * u)
    cx, cy = 540 + hx, 760 + hy
    lt = lightd(key="#ffa050", key_dir=(0.15, 1.0), rim="#ff9a50", rim_a=0.4, amb=0.78 * fl)
    st = s * 1.75
    neck_y = cy + s * 0.98
    conductor_torso(c, cx, neck_y, st, ALBERT, t, breath=0.5 + 0.5 * math.sin(t * 3), light=lt, rim_a=0.3)
    e = E(lid=0.45, brow_sad=0.6, brow_in=0.15, eye_y=0.75, irritation=0.3, mouth_open=0.05, tears=0.2,
          blink=pulse(u, 0.55, 0.04, 0.12), smile=0.15)
    pr, face = draw_head(c, cx, cy, s, ALBERT, e, yaw=-0.05, pitch=0.2, roll=math.radians(hr), light=lt, cap=True)
    collar(c, cx, neck_y - s * 0.05, s, ALBERT["shirt"], max(1.0, 0.013 * s))
    # under-lighting: warm bounce from below on the face, flickering
    with clip_to(c, face):
        c.drawPaint(lgrad((0, cy + 0.8 * s), (0, cy - 0.4 * s), [(0, [1.0, 0.55, 0.18, 0.45 * fl]), (1, [1.0, 0.4, 0.1, 0.0])],
                          blend=skia.BlendMode.kScreen))
    # firelight reflected in the eyes
    for side in (-1, 1):
        ep = pr(0.205 * side, 0.03, 0.47)
        c.drawCircle(ep[0] + 4, ep[1] + 6, 5.5, fill(hexc("#ffc070"), 0.85 * fl))
    # hands rubbing low in frame, glowing
    for side in (-1, 1):
        draw_fist(c, cx + side * (90 + 18 * math.sin(t * 12) * side), 1620, 300, -90 + side * 30, ALBERT, light=0.45 * fl)
    sparks(c, 540, 1950, 1000, t, rate=8, life=1.6, rise=900, seed=3, alpha=0.8)
    return dict(lift=(0.03, 0.01, 0.0), gamma=(1.0, 0.97, 0.9), gain=(1.1, 0.97, 0.84), sat=0.98, contrast=1.12,
                vignette=0.55, grain=0.03, bloom=0.55)


# ====================================================================== S8: up the chimney - a city of smoking rooftops
def s8_rooftops(c, t, u):
    p = smoother(clamp((u - 0.15) / 2.9))
    Z = math.exp(math.log(4.2) * (1 - p))
    F = np.array([380.0, 1330.0])       # their chimney pot (world, zoom 1)
    S_ = (1 - p) * np.array([540.0, 1500.0 - 500 * smooth(clamp(u / 0.8))]) + p * np.array([380.0, 1330.0])
    cam = Cam(Z, F, S_)
    hor = 900.0
    smog = smooth(clamp((u - 0.4) / 2.6))
    # sky: cold blue morning, a dirty band of smoke gathering low over the city
    c.drawPaint(lgrad((0, 0), (0, H), [(0, hexc("#2a3e63")), (0.3, hexc("#6f84a6")), (0.47, mix(hexc("#b7b4b0"), hexc("#a08a66"), smog)),
                                       (0.6, mix(hexc("#8b8a8c"), hexc("#6e5a3e"), smog)), (1, hexc("#3a3430"))]))
    with cam.push(c, 0.05):
        big_ben(c, 150, hor + 10, 260, body="#5a5e6e", face_c="#e8d8a8", face_glow=0.3, detail=0.6)
        parliament(c, 175, 420, hor + 12, 40, body="#5a5e6e")
        victoria_tower(c, 450, hor + 12, 120, body="#5a5e6e")
        # St Paul's-like dome far to the right is omitted: keep the skyline readable
    with cam.push(c, 0.1):
        power_station(c, 840, hor + 40, 170, t, body=hexc("#5c5a5c"), smoke=1.0, smoke_col=("#3a3430", "#8a8070"), wind=(30, -4))
    # haze layer between depth rows (it thickens as the shot goes on)
    rows = [(0.16, hor + 60, 46, 101), (0.24, hor + 120, 70, 102), (0.34, hor + 210, 105, 103), (0.48, hor + 340, 150, 104),
            (0.66, hor + 520, 220, 105)]
    for i, (k, base, h, seed) in enumerate(rows):
        with cam.push(c, k):
            shade_k = 0.55 + 0.45 * (i / len(rows))
            roofscape_row(c, t + 4, -900, 2000, base, h, seed=seed, colr=mix(hexc("#2a2a30"), hexc("#7d8296"), 1 - shade_k),
                          lit=0.5, smoke=1.0, smoke_col=("#3c3630", "#9a907e"), wind=(26, -3), plume_scale=1.0,
                          t0=-8)
        if i == 1 or i == 3:
            fog_cam(c, t, cam, k, density=0.3 + 0.25 * smog, scale=1.3, wind=(0.05, 0.0), contrast=1.4, ground=0.5,
                    falloff=0.15, floor_d=0.1, color=mix(hexc("#a8aab4"), hexc("#a8905e"), smog),
                    dark=mix(hexc("#6d7080"), hexc("#6a5634"), smog), seed=3.0 + i, res_div=3)
    # foreground: their own roof, chimney stack, and the smoke we followed up from the fire
    with cam.push(c, 1.0):
        zl = cam.zl(1.0)
        roof = poly([(-300, 2200), (-300, 1580), (200, 1440), (900, 1440), (1400, 1580), (1400, 2200)])
        c.drawPath(roof, fill(hexc("#2b2e38")))
        with clip_to(c, roof):
            for k in range(30):
                yy = 1440 + k * 26
                c.drawLine(-300, yy, 1400, yy, stroke(hexc("#1c1e26"), 3))
                for j in range(40):
                    xx = -300 + j * 50 + (k % 2) * 25
                    c.drawLine(xx, yy, xx, yy + 26, stroke(hexc("#1c1e26"), 2))
            c.drawPaint(lgrad((0, 1440), (0, 1700), [(0, [0.85, 0.9, 1.0, 0.35]), (1, [0, 0, 0, 0])]))  # frost on slates
        stack = skia.Rect(300, 1350, 470, 1470)
        c.drawRect(stack, brick_paint(org=(300, 0), bsize=(30, 10), c1="#7a3b2a", c2="#5c2a1f", soot=0.7))
        c.drawRect(skia.Rect(292, 1340, 478, 1356), fill(hexc("#4a4038")))
        for j, px in enumerate((330, 385, 440)):
            c.drawPath(poly([(px - 18, 1342), (px + 18, 1342), (px + 13, 1300), (px - 13, 1300)]), fill(hexc("#8a4a30")))
            c.drawRect(skia.Rect(px - 16, 1296, px + 16, 1304), fill(hexc("#6a3420")))
        # thick coal smoke billowing from their pot
        smoke_plume(c, t + 2.0, 385, 1296, rate=10, life=4.0, rise=190, spread=12, grow=230, r0=14, wind=(26, 0),
                    color="#2c2622", color2="#8a8070", alpha=0.75, seed=21, turb=40)
        smoke_plume(c, t + 2.0, 330, 1298, rate=5, life=3.5, rise=150, spread=8, grow=150, r0=10, wind=(22, 0),
                    color="#3a332c", color2="#9a907e", alpha=0.5, seed=22, turb=30)
    fog_cam(c, t, cam, 1.2, density=0.18 + 0.12 * smog, scale=1.8, wind=(0.08, -0.02), contrast=1.8, ground=0.95, falloff=0.6,
            floor_d=0.1, color="#b0a690", dark="#5e5448", seed=6.6, res_div=3)
    soot_particles(c, t, n=80, seed=41, wind=(26, -10), size=(1.0, 3.5), alpha=0.45, color="#1e1812")
    return dict(lift=(0.0, 0.01, 0.04), gamma=(0.97, 1.0, 1.04), gain=(0.98, 0.98, 1.02), sat=0.85, contrast=1.08,
                vignette=0.45, grain=0.03, bloom=0.4, warm_hi=(0.04, 0.02, -0.03))


TIMELINE = [
    (B(12), B(16), s4_street),
    (B(16), B(22), s5_parlour),
    (B(22), B(24), s6_coal),
    (B(24), B(26), s7_face),
    (B(26), 15.0 + 1e-6, s8_rooftops),
]
