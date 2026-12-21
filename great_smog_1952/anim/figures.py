"""Full / partial bodies built around the heads in chars.py."""
import math
import numpy as np
import skia
from core import *
from chars import *


def limb(c, a, b, w0, w1, col_, outline=True, lw=1.5, shade_k=None):
    p = capsule(np.asarray(a, float), np.asarray(b, float), w0, w1)
    c.drawPath(p, fill(col_))
    if shade_k is not None:
        c.drawPath(p, fill(hexc("#000000"), shade_k))
    if outline:
        c.drawPath(p, stroke(INK, lw, a=0.85))
    return p


def collar(c, cx, cy, sh, shirt, lw):
    """shirt collar points over the neck base (after the head is drawn)"""
    for side in (-1, 1):
        p = poly([(cx + side * 0.04 * sh, cy - 0.12 * sh), (cx + side * 0.26 * sh, cy - 0.2 * sh), (cx + side * 0.3 * sh, cy + 0.06 * sh),
                  (cx + side * 0.06 * sh, cy + 0.16 * sh)])
        c.drawPath(p, fill(shirt))
        c.drawPath(p, stroke(INK, lw * 0.7, a=0.7))
    # tie knot
    k = poly([(cx - 0.07 * sh, cy + 0.02 * sh), (cx + 0.07 * sh, cy + 0.02 * sh), (cx + 0.05 * sh, cy + 0.16 * sh), (cx - 0.05 * sh, cy + 0.16 * sh)])
    c.drawPath(k, fill(ALBERT["tie"]))


def conductor_full(c, ex, ey, sh, t, e, *, yaw=0.0, pitch=0.0, roll=0.0, light=None, breath=0.0, hold=None,
                   legs=True, rim_a=0.5, rim=None, lean=0.0, amb=1.0, outline=True, cough=0.0):
    """Albert standing. (ex, ey) = between the eyes, sh = head unit px (brow-chin).
    hold: (x, y) where his right hand (screen-left) grips the platform pole."""
    d = ALBERT
    lw = max(1.0, 0.013 * sh) if outline else 0
    st = sh * 1.75
    neck_y = ey + sh * 0.98
    rim = rim if rim is not None else hexc("#ffb060")
    jk = shade(d["jacket"], amb)
    tr = shade(hexc("#161c2a"), amb)
    # legs + boots
    if legs:
        hip_y = ey + sh * 5.6
        feet_y = ey + sh * 12.4
        for side in (-1, 1):
            hx = ex + side * sh * 0.42
            fx = ex + side * sh * 0.55
            limb(c, (hx, hip_y), (fx, feet_y - sh * 0.25), sh * 0.33, sh * 0.27, tr, outline, lw)
            c.drawPath(rrect(fx - sh * 0.3 + side * sh * 0.05, feet_y - sh * 0.38, sh * 0.6, sh * 0.38, sh * 0.15), fill(hexc("#0b0908")))
        # lower jacket (to the upper thigh)
        lj = poly([(ex - st * 1.05, neck_y + st * 1.4), (ex + st * 1.05, neck_y + st * 1.4), (ex + st * 1.0, hip_y + sh * 0.9),
                   (ex - st * 1.0, hip_y + sh * 0.9)])
        c.drawPath(lj, fill(jk))
        with clip_to(c, lj):
            c.drawPaint(lgrad((ex - st, 0), (ex + st, 0), [(0, [0.3, 0.38, 0.55, 0.25]), (1, [0, 0, 0, 0.35])]))
            for k in range(2):
                c.drawCircle(ex + st * 0.12, neck_y + st * (1.75 + 0.3 * k), st * 0.035, fill(d["button"]))
            c.drawLine(ex + st * 0.05, neck_y + st * 1.4, ex + st * 0.08, hip_y + sh * 0.9, stroke(hexc("#0a0d14"), lw))
            # pockets
            for side in (-1, 1):
                c.drawLine(ex + side * st * 0.35, hip_y - sh * 0.4, ex + side * st * 0.8, hip_y - sh * 0.45, stroke(hexc("#0a0d14"), lw * 1.2))
        c.drawPath(lj, stroke(INK, lw))
        # ticket bag at the hip (screen-right)
        bag = rrect(ex + st * 0.35, hip_y - sh * 1.3, st * 0.6, sh * 1.0, sh * 0.12)
        c.drawPath(bag, fill(shade(d["leather"], amb)))
        with clip_to(c, bag):
            c.drawRect(skia.Rect(ex + st * 0.35, hip_y - sh * 1.3, ex + st * 0.95, hip_y - sh * 1.0), fill(shade(d["leather"], 0.7 * amb)))
            c.drawCircle(ex + st * 0.65, hip_y - sh * 1.0, sh * 0.06, fill(d["button"]))
        c.drawPath(bag, stroke(INK, lw))
    # far (left, screen-right) arm hangs down
    sh_r = (ex + st * 0.92, neck_y + st * 0.3)
    el_r = (ex + st * 1.02, neck_y + st * 1.25)
    hd_r = (ex + st * 0.85, neck_y + st * 1.95)
    limb(c, sh_r, el_r, st * 0.24, st * 0.21, shade(jk, 0.9), outline, lw)
    limb(c, el_r, hd_r, st * 0.21, st * 0.18, shade(jk, 0.9), outline, lw)
    draw_hand(c, hd_r[0], hd_r[1], st * 0.42, 100, d, pose="fist", side=-1, outline=outline)
    conductor_torso(c, ex, neck_y, st, d, t, breath=breath, shoulder=cough * 0.6, lean=lean, light=light, bag=True,
                    rim_a=rim_a, rim=rim)
    lt = dict(light or {})
    lt.setdefault("amb", amb)
    pr, face = draw_head(c, ex, ey, sh, d, e, yaw=yaw, pitch=pitch, roll=roll, light=lt, cap=True, hair_style="short",
                         outline=outline)
    peak_shadow(c, pr, sh, face, 0.45)
    collar(c, ex, neck_y - sh * 0.05, sh, d["shirt"], lw)
    # near arm (screen-left) raised to the pole
    if hold is not None:
        sh_l = (ex - st * 0.9, neck_y + st * 0.3)
        hx, hy = hold
        el_l = ((sh_l[0] + hx) / 2 - st * 0.15, max(sh_l[1], hy) + st * 0.45)
        limb(c, sh_l, el_l, st * 0.25, st * 0.22, jk, outline, lw)
        limb(c, el_l, (hx + st * 0.1, hy + st * 0.12), st * 0.22, st * 0.18, jk, outline, lw)
        draw_hand(c, hx + st * 0.12, hy + st * 0.08, st * 0.42, -120, d, pose="fist", side=1, outline=outline)
    return pr, face


def cardigan_body(c, cx, neck_y, st, *, knit="#3f6a4a", blouse="#efe6d2", apron=None, lw=1.5, amb=1.0, buttons="#d8cfb6",
                  rim=None, rim_a=0.0, length=2.6):
    """woman's / child's upper body in a knitted cardigan over a blouse"""
    kc = shade(hexc(knit), amb)
    body = spline([(-0.15 * st, -0.05 * st), (-0.7 * st, 0.15 * st), (-0.98 * st, 0.4 * st), (-1.02 * st, length * st),
                   (1.02 * st, length * st), (0.98 * st, 0.4 * st), (0.7 * st, 0.15 * st), (0.15 * st, -0.05 * st)], True, 0.35)
    with xform(c, cx, neck_y):
        c.drawPath(body, fill(kc))
        with clip_to(c, body):
            # rib knit texture
            for k in range(int(2.2 * st / max(3, st * 0.05))):
                xx = -1.1 * st + k * st * 0.05
                c.drawLine(xx, 0, xx, length * st, stroke(shade(kc, 0.8), max(0.6, st * 0.012), a=0.5))
            c.drawPaint(lgrad((0, 0), (0, length * st), [(0, [1, 1, 1, 0.08]), (1, [0, 0, 0, 0.35])]))
            v = poly([(-0.16 * st, -0.06 * st), (0.16 * st, -0.06 * st), (0.05 * st, 0.75 * st), (-0.05 * st, 0.75 * st)])
            c.drawPath(v, fill(shade(hexc(blouse), amb)))
            # rounded blouse collar
            for side in (-1, 1):
                c.drawPath(ellipse(side * 0.13 * st, 0.02 * st, 0.13 * st, 0.07 * st), fill(shade(hexc(blouse), amb * 1.03)))
            for k in range(4):
                c.drawCircle(0.0, (0.85 + 0.28 * k) * st, 0.04 * st, fill(hexc(buttons)))
            c.drawLine(0, 0.75 * st, 0, length * st, stroke(shade(kc, 0.6), max(1, st * 0.02)))
            if apron:
                c.drawPath(rrect(-0.7 * st, 1.4 * st, 1.4 * st, length * st, 0.1 * st), fill(shade(hexc(apron), amb)))
            if rim is not None and rim_a > 0:
                c.drawPath(body, stroke(rim, 0.06 * st, a=rim_a, blur=0.03 * st))
        c.drawPath(body, stroke(INK, lw))


def breath_puff(c, t, x, y, t0, *, scale=60.0, dirx=0.4, diry=-0.2, alpha=0.35, col_="#dfe6ee", life=1.4, seed=0):
    """cold-air breath vapour released at t0"""
    age = t - t0
    if age < 0 or age > life:
        return
    u = age / life
    for k in range(5):
        hk = ((k * 0.37 + seed * 0.13) % 1.0)
        px = x + (dirx * scale * 2.2) * (1 - (1 - u) ** 2) + scale * 0.3 * math.sin(k * 2.1 + age * 2)
        py = y + (diry * scale * 2.2) * (1 - (1 - u) ** 2) - scale * 0.4 * u * hk
        r = scale * (0.25 + 0.9 * u ** 0.7) * (0.7 + 0.5 * hk)
        a = alpha * min(1, age / 0.12) * (1 - u) ** 1.3
        c.drawCircle(px, py, r, rgrad((px, py), r, [(0, list(hexc(col_)[:3]) + [a]), (1, list(hexc(col_)[:3]) + [0])]))


def draw_fist(c, x, y, s, ang, d, *, light=0.0, back=True, lw=None, amb=1.0, grip=0.0):
    """closed hand seen from the back: wrist at (x, y), hand pointing along ang (deg), s = hand length px.
    grip > 0 leaves a gap through the fist (holding a pole/cloth)."""
    sk = shade(d["skin"], amb)
    sh = shade(d["skin_sh"], amb)
    lw = max(1.0, 0.025 * s) if lw is None else lw
    with xform(c, x, y, ang):
        body = spline([(0, -0.19 * s), (0.35 * s, -0.27 * s), (0.66 * s, -0.27 * s), (0.86 * s, -0.2 * s), (0.93 * s, 0.0),
                       (0.86 * s, 0.2 * s), (0.62 * s, 0.26 * s), (0.3 * s, 0.24 * s), (0, 0.19 * s)], True, 0.5)
        c.drawPath(body, fill(sk))
        with clip_to(c, body):
            c.drawPaint(lgrad((0, -0.3 * s), (0, 0.3 * s), [(0, list(shade(sk, 1.12)[:3]) + [1]), (1, list(sh[:3]) + [1])]))
            # curled fingers: 4 rounded segments beyond the knuckle line
            for k in range(4):
                yy = -0.2 * s + k * 0.135 * s
                seg = rrect(0.62 * s, yy - 0.002 * s, 0.3 * s, 0.13 * s, 0.06 * s)
                c.drawPath(seg, fill(shade(sk, 0.96 + 0.03 * k)))
                c.drawPath(seg, stroke(sh, max(1, 0.018 * s), a=0.9))
                # knuckle highlight
                c.drawCircle(0.63 * s, yy + 0.065 * s, 0.045 * s, fill(hexc("#fff3e6"), 0.35, blur=0.02 * s))
                # fingernail tips curling under (only the edge visible)
                c.drawPath(ellipse(0.88 * s, yy + 0.07 * s, 0.02 * s, 0.04 * s), fill(hexc("#e9c4b4"), 0.8))
            # tendons
            for k in range(3):
                yy = -0.13 * s + k * 0.13 * s
                c.drawLine(0.1 * s, yy * 0.8, 0.55 * s, yy, stroke(shade(sk, 1.1), max(1, 0.02 * s), a=0.35, blur=0.01 * s))
            if light > 0:
                c.drawPaint(fill(hexc("#ffb060"), light, blend=skia.BlendMode.kScreen))
        c.drawPath(body, stroke(INK, lw))
        # thumb wrapping over the front (visible edge)
        th = capsule(np.array([0.22 * s, -0.24 * s]), np.array([0.6 * s, -0.33 * s]), 0.085 * s, 0.07 * s)
        c.drawPath(th, fill(shade(sk, 1.04)))
        c.drawPath(th, stroke(INK, lw * 0.9))
        c.drawPath(ellipse(0.6 * s, -0.33 * s, 0.035 * s, 0.05 * s), fill(hexc("#e9c4b4"), 0.9))


def draw_palm(c, x, y, s, ang, d, *, spread=1.0, curl=0.2, light=0.0, lw=None, amb=1.0, t=0.0, seed=0):
    """open hand, palm toward the viewer (warming at the fire). wrist at (x,y), fingers along ang."""
    sk = shade(d["skin"], amb)
    sh = shade(d["skin_sh"], amb)
    lw = max(1.0, 0.022 * s) if lw is None else lw
    with xform(c, x, y, ang):
        fingers = [(-0.2, 0.36, -0.16), (-0.07, 0.42, -0.05), (0.065, 0.4, 0.05), (0.18, 0.32, 0.16)]
        for k, (oy, L, a) in enumerate(fingers):
            a2 = a * spread + 0.04 * math.sin(t * 1.5 + k + seed)
            b = np.array([0.5 * s, oy * s])
            dv = np.array([math.cos(a2), math.sin(a2)])
            m1 = b + dv * L * 0.55 * s * (1 - 0.25 * curl)
            tip = m1 + np.array([math.cos(a2 + curl), math.sin(a2 + curl)]) * L * 0.45 * s
            for (p0, p1, r0, r1) in ((b, m1, 0.068 * s, 0.06 * s), (m1, tip, 0.06 * s, 0.05 * s)):
                cp = capsule(p0, p1, r0, r1)
                c.drawPath(cp, fill(sk))
                c.drawPath(cp, stroke(INK, lw * 0.85))
            c.drawLine(*(m1 + np.array([0, -0.05 * s])), *(m1 + np.array([0, 0.05 * s])), stroke(sh, max(1, 0.012 * s), a=0.8))
        palm = spline([(0, -0.2 * s), (0.3 * s, -0.27 * s), (0.56 * s, -0.25 * s), (0.6 * s, 0.0), (0.56 * s, 0.24 * s),
                       (0.3 * s, 0.26 * s), (0, 0.2 * s)], True, 0.5)
        c.drawPath(palm, fill(sk))
        with clip_to(c, palm):
            c.drawPaint(rgrad((0.3 * s, 0), 0.35 * s, [(0, list(shade(sk, 1.08)[:3]) + [1]), (1, list(sh[:3]) + [0.8])]))
            for (a0, a1) in (((0.15, -0.15), (0.5, -0.05)), ((0.1, 0.05), (0.45, 0.15))):
                ln = skia.Path(); ln.moveTo(a0[0] * s, a0[1] * s); ln.quadTo(0.3 * s, a0[1] * s + 0.05 * s, a1[0] * s, a1[1] * s)
                c.drawPath(ln, stroke(sh, max(1, 0.012 * s), a=0.7))
            if light > 0:
                c.drawPaint(fill(hexc("#ff9a40"), light, blend=skia.BlendMode.kScreen))
        c.drawPath(palm, stroke(INK, lw))
        th = capsule(np.array([0.15 * s, -0.2 * s]), np.array([0.42 * s, -0.42 * s * spread - 0.05 * s]), 0.08 * s, 0.065 * s)
        c.drawPath(th, fill(sk))
        c.drawPath(th, stroke(INK, lw * 0.9))
        if light > 0:
            with clip_to(c, th):
                c.drawPaint(fill(hexc("#ff9a40"), light, blend=skia.BlendMode.kScreen))


def held_cloth(c, L, R, t, *, drop=1.0, stain=1.0, seed=3, light=1.0, sag=0.25, lw=3.0):
    """a handkerchief held up by two corners L and R (screen points), hanging open."""
    L, R = np.asarray(L, float), np.asarray(R, float)
    w = np.linalg.norm(R - L)
    hgt = w * 0.95 * drop
    mid = (L + R) / 2
    sw = 0.03 * w * math.sin(t * 2.3)
    top_mid = mid + np.array([0, sag * w * 0.35])
    bl = L + np.array([w * 0.08 + sw, hgt])
    br = R + np.array([-w * 0.08 + sw, hgt * 0.97])
    bm = mid + np.array([sw * 1.5, hgt * 1.02])
    cloth = skia.Path()
    cloth.moveTo(*L)
    cloth.quadTo(*(top_mid + np.array([0, sag * w * 0.2])), *R)
    cloth.cubicTo(*(R + np.array([w * 0.02, hgt * 0.4])), *(br + np.array([w * 0.05, -hgt * 0.35])), *br)
    cloth.cubicTo(*(br + np.array([-w * 0.15, hgt * 0.05])), *(bm + np.array([w * 0.15, -hgt * 0.06])), *bm)
    cloth.cubicTo(*(bm + np.array([-w * 0.15, hgt * 0.05])), *(bl + np.array([w * 0.15, -hgt * 0.06])), *bl)
    cloth.cubicTo(*(bl + np.array([-w * 0.05, -hgt * 0.35])), *(L + np.array([-w * 0.02, hgt * 0.4])), *L)
    cloth.close()
    base = mix(hexc("#f3efe6"), hexc("#bdb6a8"), 1 - light)
    c.drawPath(cloth, fill(base))
    r = rng(seed)
    with clip_to(c, cloth):
        # drape folds radiating from the held corners
        for k in range(9):
            src = L if k % 2 == 0 else R
            end = np.array([mid[0] + (k - 4) * w * 0.1 + sw, mid[1] + hgt * 1.05])
            fp = skia.Path(); fp.moveTo(*src); fp.quadTo(*((src + end) / 2 + np.array([0, hgt * 0.1])), *end)
            c.drawPath(fp, stroke(hexc("#8f8678"), w * 0.03, a=0.28, blur=w * 0.02))
        c.drawPaint(lgrad((0, L[1]), (0, L[1] + hgt), [(0, [1, 1, 1, 0.0]), (1, [0.35, 0.3, 0.25, 0.3])]))
        # hemmed border
        c.drawPath(cloth, stroke(hexc("#d8d0c0"), w * 0.03, a=0.9))
        if stain > 0:
            sc = mid + np.array([w * 0.02, hgt * 0.42])
            for k in range(11):
                off = np.array([r.normal(0, 0.09), r.normal(0, 0.07)]) * w
                rad = w * r.uniform(0.05, 0.13) * (0.6 + 0.5 * stain)
                c.drawCircle(*(sc + off), rad, rgrad(sc + off, rad, [(0, [0.1, 0.07, 0.05, 0.8 * stain]), (0.55, [0.18, 0.13, 0.08, 0.5 * stain]),
                                                                    (1, [0.3, 0.24, 0.16, 0])]))
            # grey-brown halo where the soot soaked in
            c.drawCircle(*sc, w * 0.3, rgrad(sc, w * 0.3, [(0, [0.35, 0.28, 0.18, 0.3 * stain]), (1, [0.35, 0.28, 0.18, 0])]))
            for k in range(70):
                off = np.array([r.normal(0, 0.16), r.normal(0, 0.12)]) * w
                c.drawCircle(*(sc + off), w * r.uniform(0.002, 0.009), fill(hexc("#140d08"), 0.7 * stain))
    c.drawPath(cloth, stroke(hexc("#5f574c"), lw, a=0.8))
    return cloth
