"""Characters for THE GREAT SMOG.

ALBERT HOLLIS - fictional London bus conductor, ~38 (dramatised character).
  narrow long face, hollow cheeks, tired heavy-lidded hazel eyes, short dark
  brown hair, small clipped moustache, navy uniform, peaked cap with brass
  badge, leather ticket bag on a strap, white handkerchief.
EDIE HOLLIS - his wife (~34): pinned 1950s waves, green cardigan, apron.
JOAN HOLLIS - their daughter (~8): bob with fringe and a red ribbon, knitted cardigan.

Heads are built from 3D landmarks rotated by yaw/pitch/roll and projected, so the
same face keeps its identity at every angle. All drawing is in head units
(1 unit = brow-to-chin distance) scaled to pixels by `s`.
"""
import math
import numpy as np
import skia
from core import *

# ---------------------------------------------------------------- palettes
ALBERT = dict(
    skin=hexc("#e0b394"), skin_sh=hexc("#a8735c"), skin_deep=hexc("#7a4d3d"), cheek=hexc("#d4826f"),
    hair=hexc("#3a281c"), hair_hi=hexc("#6b4f3a"), brow=hexc("#2e1f16"), iris=hexc("#6b4a2b"),
    lips=hexc("#a8655a"), cap=hexc("#1e2638"), cap_hi=hexc("#3a4766"), peak=hexc("#0d0f14"),
    badge=hexc("#c9a24a"), jacket=hexc("#1c2436"), jacket_hi=hexc("#34405c"), shirt=hexc("#e8e2d2"),
    tie=hexc("#202634"), leather=hexc("#6b4026"), leather_hi=hexc("#9a6238"), button=hexc("#b8963f"),
    face_w=0.92, jaw=0.9, moustache=True, nose_len=1.08, age=1.0, eye_s=1.0, chin=1.0, mouth_y=0.45,
)
EDIE = dict(
    skin=hexc("#ecc2a4"), skin_sh=hexc("#b8836a"), skin_deep=hexc("#8a5a48"), cheek=hexc("#e39a86"),
    hair=hexc("#5a3826"), hair_hi=hexc("#8e5f3e"), brow=hexc("#4a2e20"), iris=hexc("#4f6a5a"),
    lips=hexc("#b4545a"), face_w=0.98, jaw=0.92, moustache=False, nose_len=0.9, age=0.45, eye_s=1.05, chin=0.97,
    mouth_y=0.43,
)
JOAN = dict(
    skin=hexc("#f2cdb2"), skin_sh=hexc("#c49074"), skin_deep=hexc("#93624f"), cheek=hexc("#ee9c8a"),
    hair=hexc("#7a4e2e"), hair_hi=hexc("#a87448"), brow=hexc("#6a4228"), iris=hexc("#4a6d86"),
    lips=hexc("#c86e6e"), face_w=1.1, jaw=1.06, moustache=False, nose_len=0.7, age=0.0, eye_s=1.22, chin=0.86,
    mouth_y=0.4,
)

DEFAULT_EXPR = dict(blink=0.0, lid=0.25, squint=0.0, brow_in=0.0, brow_up=0.0, brow_sad=0.3, eye_x=0.0, eye_y=0.0,
                    mouth_open=0.0, mouth_wide=0.0, frown=0.15, pucker=0.0, irritation=0.0, tears=0.0,
                    nostril=0.0, cheek_raise=0.0, jaw_drop=0.0, smile=0.0)


def E(**kw):
    e = dict(DEFAULT_EXPR)
    e.update(kw)
    return e


class Proj:
    """3D head landmark -> 2D screen projection"""

    def __init__(self, cx, cy, s, yaw=0.0, pitch=0.0, roll=0.0):
        self.cx, self.cy, self.s = cx, cy, s
        self.yaw, self.pitch, self.roll = yaw, pitch, roll
        cy_, sy_ = math.cos(yaw), math.sin(yaw)
        cp, sp = math.cos(pitch), math.sin(pitch)
        cr, sr = math.cos(roll), math.sin(roll)
        Ry = np.array([[cy_, 0, sy_], [0, 1, 0], [-sy_, 0, cy_]])
        Rx = np.array([[1, 0, 0], [0, cp, -sp], [0, sp, cp]])
        Rz = np.array([[cr, -sr, 0], [sr, cr, 0], [0, 0, 1]])
        self.R = Rz @ Rx @ Ry

    def p3(self, x, y, z):
        v = self.R @ np.array([x, y, z], float)
        return v

    def __call__(self, x, y, z=0.0):
        v = self.p3(x, y, z)
        return np.array([self.cx + v[0] * self.s, self.cy + v[1] * self.s])

    def depth(self, x, y, z):
        return self.p3(x, y, z)[2]

    def fx(self):
        """horizontal foreshortening for features on the face plane"""
        return max(0.25, math.cos(self.yaw))


def _face_outline(pr, d, jaw_drop=0.0):
    """silhouette of face + jaw for the current yaw (left side uses far/near logic)"""
    fw, jw, ch = d["face_w"], d["jaw"], d.get("chin", 1.0)
    jd = jaw_drop * 0.06
    rings = [  # (x, y, z_front, z_side)
        (0.36 * fw, -0.30, 0.20, -0.05), (0.38 * fw, -0.12, 0.22, -0.05), (0.39 * fw, 0.06, 0.20, -0.02),
        (0.375 * fw * jw, 0.24 * ch, 0.16, -0.02), (0.34 * fw * jw, 0.42 * ch + jd * 0.5, 0.12, 0.0),
        (0.26 * fw * jw, 0.59 * ch + jd, 0.26, 0.10), (0.13 * jw, 0.685 * ch + jd, 0.36, 0.30)]
    right, left = [], []
    for x, y, zf, zs in rings:
        a = pr(x, y, zf); b = pr(x * 0.97, y, zs)
        right.append(a if a[0] - pr.cx > b[0] - pr.cx else b)
        a = pr(-x, y, zf); b = pr(-x * 0.97, y, zs)
        left.append(a if a[0] - pr.cx < b[0] - pr.cx else b)
    chin = pr(0, 0.71 * ch + jd, 0.40)
    top_r = pr(0.33 * fw, -0.55, 0.05)
    top_l = pr(-0.33 * fw, -0.55, 0.05)
    crown = pr(0, -0.68, 0.10)
    pts = [crown, top_r] + right + [chin] + left[::-1] + [top_l]
    return pts


def draw_eye(c, pr, side, d, e, light, s, cyl=1.0):
    """side: +1 right of face (viewer's left when facing camera is -x)"""
    ex, ey, ez = 0.205 * side, 0.0, 0.44
    ctr = pr(ex, ey, ez)
    # visibility / foreshortening of the eye depending on how far it is turned
    turn = math.cos(pr.yaw + side * 0.35) if True else 1.0
    fx = max(0.35, min(1.0, turn * 1.1))
    w = 0.165 * s * fx * d.get("eye_s", 1.0) ** 0.35
    h = 0.072 * s * d.get("eye_s", 1.0) ** 1.6
    rot = math.degrees(pr.roll)
    blink = clamp(e["blink"])
    lid = clamp(e["lid"] + e["squint"] * 0.5 + blink)
    lower = clamp(e["squint"] * 0.55 + e["cheek_raise"] * 0.3)
    open_top = 1.0 - lid * 0.95
    open_bot = 1.0 - lower * 0.6
    irritated = clamp(e["irritation"])
    with xform(c, ctr[0], ctr[1], rot):
        # eye socket shading (tired, sunken)
        c.drawOval(skia.Rect(-w * 1.25, -h * 1.9, w * 1.25, h * 1.9),
                   rgrad((0, h * 0.2), w * 1.3, [(0, list(d["skin_sh"][:3]) + [0.0]), (0.55, list(d["skin_sh"][:3]) + [0.35]),
                                                (1, list(d["skin_sh"][:3]) + [0.0])], scale=(1, 0.85)))
        # under-eye bags: two soft crescents
        bag = skia.Path()
        bag.moveTo(-w * 0.85, h * 0.55)
        bag.cubicTo(-w * 0.4, h * 1.55, w * 0.4, h * 1.55, w * 0.9, h * 0.45)
        c.drawPath(bag, stroke(mix(d["skin_sh"], d["skin_deep"], 0.4), max(1, 0.012 * s), a=0.55 * d.get("age", 1), blur=0.004 * s))
        bag2 = skia.Path()
        bag2.moveTo(-w * 0.6, h * 1.25)
        bag2.cubicTo(-w * 0.2, h * 2.0, w * 0.3, h * 1.95, w * 0.7, h * 1.15)
        if d.get("age", 1) > 0.6:
            c.drawPath(bag2, stroke(d["skin_sh"], max(1, 0.008 * s), a=0.25, blur=0.005 * s))
        # eye opening (almond)
        top_y = -h * open_top
        bot_y = h * 0.75 * open_bot
        corner_in = (-w * side * 1.0, h * 0.08)
        corner_out = (w * side * 1.0, -h * 0.05 + h * 0.15 * e["brow_sad"])
        L, R = (corner_out, corner_in) if side < 0 else (corner_in, corner_out)
        L = np.array(L) if side > 0 else np.array(corner_out)
        a, b = np.array([-w, h * 0.05]), np.array([w, h * 0.02])
        opening = skia.Path()
        opening.moveTo(*a)
        opening.cubicTo(-w * 0.5, top_y * 1.25, w * 0.45, top_y * 1.3, *b)
        opening.cubicTo(w * 0.45, bot_y * 1.2, -w * 0.5, bot_y * 1.25, *a)
        opening.close()
        if open_top > 0.06:
            sclera = mix(hexc("#f4ebe4"), hexc("#ecbcb4"), irritated * 0.8)
            c.drawPath(opening, fill(sclera))
            with clip_to(c, opening):
                # red veins / irritation at the corners
                if irritated > 0:
                    for k, xx in enumerate((-0.75, 0.75)):
                        c.drawCircle(w * xx, h * 0.1, w * 0.5, rgrad((w * xx, h * 0.1), w * 0.5,
                                     [(0, [0.85, 0.35, 0.32, 0.55 * irritated]), (1, [0.85, 0.35, 0.32, 0])]))
                # iris + pupil
                ix = e["eye_x"] * w * 0.42
                iy = e["eye_y"] * h * 0.5 + h * 0.05
                ir = h * 1.05
                c.drawCircle(ix, iy, ir, rgrad((ix, iy), ir, [(0, shade(d["iris"], 1.35)), (0.7, d["iris"]),
                                                             (1, shade(d["iris"], 0.55))]))
                c.drawCircle(ix, iy, ir * 0.45, fill(hexc("#120b08")))
                # upper-lid shadow on the eyeball
                c.drawRect(skia.Rect(-w * 1.2, top_y * 1.4, w * 1.2, top_y * 1.4 + h * 0.9),
                           lgrad((0, top_y), (0, top_y + h * 0.9), [(0, [0.25, 0.12, 0.08, 0.55]), (1, [0.25, 0.12, 0.08, 0])]))
                # catchlight (from key light)
                lx, ly = light.get("key_dir", (-0.6, -0.6))
                c.drawCircle(ix + lx * ir * 0.38, iy + ly * ir * 0.38, ir * 0.2, fill(hexc("#fffaf0"), 0.9))
                if e["tears"] > 0:
                    c.drawRect(skia.Rect(-w, bot_y * 0.7, w, bot_y * 1.2), fill(hexc("#f8f2e8"), 0.35 * e["tears"]))
            # lash line / upper lid crease
            ln = skia.Path()
            ln.moveTo(*a)
            ln.cubicTo(-w * 0.5, top_y * 1.25, w * 0.45, top_y * 1.3, *b)
            c.drawPath(ln, stroke(hexc("#1a0f0a"), max(1.2, 0.016 * s)))
            low = skia.Path()
            low.moveTo(-w * 0.85, h * 0.2)
            low.cubicTo(-w * 0.4, bot_y * 1.25, w * 0.45, bot_y * 1.2, w * 0.9, h * 0.15)
            c.drawPath(low, stroke(mix(d["skin_deep"], hexc("#cc4444"), irritated * 0.5), max(1, 0.007 * s), a=0.8))
        else:
            ln = skia.Path()
            ln.moveTo(*a)
            ln.cubicTo(-w * 0.4, h * 0.45, w * 0.4, h * 0.45, *b)
            c.drawPath(ln, stroke(hexc("#1a0f0a"), max(1.2, 0.016 * s)))
        # heavy upper lid fold (the 'tired' look)
        fold_y = top_y * 1.25 - h * (0.55 - 0.25 * lid)
        fold = skia.Path()
        fold.moveTo(-w * 1.05, h * 0.0)
        fold.cubicTo(-w * 0.55, fold_y - h * 0.4, w * 0.5, fold_y - h * 0.45, w * 1.1, -h * 0.05)
        c.drawPath(fold, stroke(d["skin_deep"], max(1, 0.010 * s), a=0.25 + 0.45 * d.get("age", 1), blur=0.002 * s))


def draw_head(c, cx, cy, s, d, e, yaw=0.0, pitch=0.0, roll=0.0, light=None, cap=True, hair_style="short",
              outline=True, details=1.0):
    """Draw a head. (cx, cy) = point between the eyes. s = px per head unit."""
    light = light or {}
    key = light.get("key", hexc("#ffd9a8"))
    key_dir = np.array(light.get("key_dir", (-0.6, -0.6)), float)
    rim = light.get("rim", hexc("#ffb060"))
    rim_a = light.get("rim_a", 0.6)
    amb = light.get("amb", 1.0)
    pr = Proj(cx, cy, s, yaw, pitch, roll)
    lw = max(1.2, 0.013 * s) if outline else 0
    skin = shade(d["skin"], amb) if amb < 1 else d["skin"]

    # ------------------------------------------------ neck
    nw = 0.21 if d.get("moustache") else 0.17
    n1_ = pr(-nw, 0.45, 0.0); n2_ = pr(nw, 0.45, 0.0)
    neck = poly([n1_, n2_, pr(nw * 1.12, 1.05, 0.0), pr(-nw * 1.12, 1.05, 0.0)])
    c.drawPath(neck, fill(shade(d["skin_sh"], amb)))
    with clip_to(c, neck):
        c.drawPath(neck, lgrad(pr(0, 0.6, 0), pr(0, 0.85, 0), [(0, [0.25, 0.12, 0.08, 0.6]), (1, [0.25, 0.12, 0.08, 0])]))

    # ------------------------------------------------ hair behind / ears
    if hair_style == "waves":  # Edie
        back = spline([pr(-0.48, -0.25, -0.1), pr(-0.44, -0.7, 0.0), pr(0, -0.86, 0.1), pr(0.44, -0.7, 0.0),
                       pr(0.5, -0.2, -0.1), pr(0.46, 0.25, -0.2), pr(0.3, 0.42, -0.3), pr(-0.3, 0.42, -0.3),
                       pr(-0.46, 0.25, -0.2)])
        c.drawPath(back, fill(d["hair"]))
    elif hair_style == "bob":  # Joan
        back = spline([pr(-0.5, -0.2, -0.1), pr(-0.46, -0.72, 0.0), pr(0, -0.9, 0.1), pr(0.46, -0.72, 0.0),
                       pr(0.52, -0.15, -0.1), pr(0.5, 0.35, -0.1), pr(0.3, 0.46, -0.2), pr(-0.3, 0.46, -0.2),
                       pr(-0.5, 0.35, -0.1)])
        c.drawPath(back, fill(d["hair"]))
    for side in (-1, 1):
        if pr.depth(0.38 * side, 0.1, -0.05) < -0.2 and abs(pr.yaw) > 0.3:
            continue
        ec = pr(0.385 * d["face_w"] * side, 0.13, -0.04)
        ear = spline([ec + np.array([0, -0.12 * s]), ec + np.array([0.06 * s * side * pr.fx(), -0.09 * s]),
                      ec + np.array([0.065 * s * side * pr.fx(), 0.05 * s]), ec + np.array([0.02 * s * side, 0.13 * s]),
                      ec + np.array([-0.02 * s * side, 0.02 * s])])
        c.drawPath(ear, fill(skin))
        c.drawPath(ear, fill(d["skin_sh"], 0.45))
        if lw:
            c.drawPath(ear, stroke(INK, lw * 0.8))

    # ------------------------------------------------ face shape
    outline_pts = _face_outline(pr, d, e["jaw_drop"])
    face = spline(outline_pts, True, 0.55)
    c.drawPath(face, fill(skin))
    with clip_to(c, face):
        # key-light falloff across the face (form shading)
        kd = key_dir / (np.linalg.norm(key_dir) + 1e-9)
        a = np.array([cx, cy]) + kd * 0.55 * s
        b = np.array([cx, cy]) - kd * 0.55 * s
        c.drawPaint(lgrad(a, b, [(0, list(key[:3]) + [0.18]), (0.45, [0, 0, 0, 0]),
                                 (1, list(d["skin_sh"][:3]) + [0.75])]))
        # cheek hollows (narrow, gaunt face)
        for side in (-1, 1):
            hc = pr(0.27 * side, 0.32, 0.25)
            c.drawOval(skia.Rect(hc[0] - 0.1 * s, hc[1] - 0.16 * s, hc[0] + 0.1 * s, hc[1] + 0.16 * s),
                       rgrad(hc, 0.16 * s, [(0, list(d["skin_sh"][:3]) + [0.45 * d.get("age", 1)]), (1, list(d["skin_sh"][:3]) + [0])],
                             scale=(0.65, 1.0)))
            cb = pr(0.25 * side, 0.12, 0.33)  # cold-flushed cheek
            c.drawCircle(cb[0], cb[1], 0.13 * s, rgrad(cb, 0.13 * s, [(0, list(d["cheek"][:3]) + [0.32]), (1, list(d["cheek"][:3]) + [0])]))
        # jaw underside shadow
        jl = pr(0, 0.62, 0.3)
        c.drawOval(skia.Rect(jl[0] - 0.42 * s, jl[1] - 0.05 * s, jl[0] + 0.42 * s, jl[1] + 0.3 * s),
                   fill(d["skin_deep"], 0.35, blur=0.04 * s))
        # brow-ridge / eye socket band shade
        bs = pr(0, -0.05, 0.42)
        c.drawOval(skia.Rect(bs[0] - 0.45 * s, bs[1] - 0.06 * s, bs[0] + 0.45 * s, bs[1] + 0.1 * s),
                   fill(d["skin_sh"], 0.25, blur=0.05 * s))
        # stubble shadow (end of a long shift)
        if d.get("moustache"):
            st_ = pr(0, 0.5, 0.42)
            c.drawOval(skia.Rect(st_[0] - 0.34 * s, st_[1] - 0.1 * s, st_[0] + 0.34 * s, st_[1] + 0.25 * s),
                       fill(hexc("#5a4a44"), 0.16, blur=0.05 * s))
        # forehead tension lines
        if (e["brow_in"] > 0.2 or e["brow_up"] > 0.3) and d.get("age", 1) > 0.3:
            k = max(e["brow_in"], e["brow_up"]) * d.get("age", 1)
            for j in range(2):
                fl = skia.Path()
                p0 = pr(-0.16, -0.2 - j * 0.06, 0.45); p1 = pr(0, -0.22 - j * 0.06 - 0.02 * e["brow_up"], 0.5)
                p2 = pr(0.16, -0.2 - j * 0.06, 0.45)
                fl.moveTo(*p0); fl.quadTo(*p1, *p2)
                c.drawPath(fl, stroke(d["skin_deep"], max(1, 0.007 * s), a=0.35 * k, blur=0.002 * s))
        # vertical frown creases between brows
        if e["brow_in"] > 0.15:
            for side in (-1, 1):
                fc = skia.Path(); q0 = pr(0.035 * side, -0.14, 0.5); q1 = pr(0.025 * side, -0.07, 0.5)
                fc.moveTo(*q0); fc.lineTo(*q1)
                c.drawPath(fc, stroke(d["skin_deep"], max(1, 0.008 * s), a=0.5 * e["brow_in"], blur=0.002 * s))

    with clip_to(c, face):
        # ------------------------------------------------ eyes
        for side in (-1, 1):
            draw_eye(c, pr, side, d, e, light, s)

        # ------------------------------------------------ brows
        for side in (-1, 1):
            inner_up = e["brow_sad"] * 0.05 + e["brow_up"] * 0.05 - e["brow_in"] * 0.035
            outer_up = e["brow_up"] * 0.04 - e["brow_sad"] * 0.02
            pi = pr(0.075 * side, -0.115 - inner_up + e["brow_in"] * 0.01, 0.5)
            pm = pr(0.19 * side, -0.15 - (inner_up + outer_up) * 0.5 - 0.01, 0.48)
            po = pr(0.3 * side, -0.115 - outer_up, 0.4)
            pi = pi + np.array([-side * e["brow_in"] * 0.02 * s, 0])
            th = 0.028 * s * (1.1 if d.get("moustache") else 0.75)
            br = skia.Path()
            br.moveTo(*(pi + [0, th * 0.6])); br.quadTo(*(pm + [0, th * 0.2]), *(po + [0, th * 0.1]))
            br.quadTo(*(pm - [0, th * 0.9]), *(pi - [0, th * 0.5])); br.close()
            c.drawPath(br, fill(d["brow"]))
            c.drawPath(br, stroke(d["brow"], max(1, 0.006 * s), a=0.6, blur=0.003 * s))

        # ------------------------------------------------ nose
        nl = d["nose_len"]
        top = pr(0, -0.02, 0.5); tip = pr(0, 0.27 * nl, 0.62); base = pr(0, 0.31 * nl, 0.55)
        side_dir = 1 if pr.yaw >= 0 else -1
        # shadow side of nose (away from key light)
        sh_side = 1 if key_dir[0] < 0 else -1
        ns = skia.Path()
        ns.moveTo(*pr(0.035 * sh_side, 0.0, 0.5))
        ns.cubicTo(*pr(0.06 * sh_side, 0.12, 0.55), *pr(0.07 * sh_side, 0.22, 0.56), *pr(0.065 * sh_side, 0.3 * nl, 0.52))
        ns.lineTo(*pr(0.0, 0.3 * nl, 0.6)); ns.lineTo(*pr(0.0, 0.0, 0.52)); ns.close()
        c.drawPath(ns, fill(d["skin_sh"], 0.55, blur=0.012 * s))
        # nose bridge line and tip
        nb = skia.Path()
        nb.moveTo(*pr(-0.03 * side_dir, 0.02, 0.5))
        nb.cubicTo(*pr(-0.045 * side_dir, 0.14, 0.58), *pr(-0.035 * side_dir, 0.2, 0.6), *pr(-0.02 * side_dir, 0.25 * nl, 0.62))
        c.drawPath(nb, stroke(d["skin_deep"], max(1, 0.008 * s), a=0.35, blur=0.002 * s))
        # nostrils + alae
        fl = 1 + e["nostril"] * 0.35
        for side in (-1, 1):
            al = pr(0.06 * side * fl, 0.285 * nl, 0.52)
            ala = skia.Path()
            ala.moveTo(*pr(0.03 * side, 0.24 * nl, 0.58))
            ala.cubicTo(*(al + [0.03 * s * side, -0.03 * s]), *(al + [0.03 * s * side, 0.03 * s]), *pr(0.025 * side, 0.315 * nl, 0.56))
            c.drawPath(ala, stroke(d["skin_deep"], max(1, 0.011 * s), a=0.75))
            nh = pr(0.035 * side * fl, 0.305 * nl, 0.55)
            c.drawOval(skia.Rect(nh[0] - 0.022 * s * fl, nh[1] - 0.011 * s, nh[0] + 0.022 * s * fl, nh[1] + 0.011 * s),
                       fill(hexc("#3a1f16"), 0.85))
        c.drawCircle(*(tip + [key_dir[0] * 0.02 * s - 0.0, -0.015 * s]), 0.022 * s, fill(hexc("#fff2e4"), 0.35, blur=0.012 * s))

        # ------------------------------------------------ mouth
        mo = e["mouth_open"] + e["jaw_drop"] * 0.6
        mw = 0.12 * (1 + e["mouth_wide"] * 0.3 - e["pucker"] * 0.35) * (0.8 if d.get("age", 1) < 0.2 else 1.0)
        my = d.get("mouth_y", 0.45) + e["jaw_drop"] * 0.03
        frown = e["frown"] - e["smile"]
        ml, mr = pr(-mw, my + frown * 0.03, 0.47), pr(mw, my + frown * 0.03, 0.47)
        mtop, mbot = pr(0, my - 0.008 - mo * 0.025, 0.53), pr(0, my + 0.01 + mo * 0.09, 0.53)
        if mo > 0.05:
            mouth = skia.Path()
            mouth.moveTo(*ml)
            mouth.cubicTo(*(mtop + [-mw * 0.6 * s, 0]), *(mtop + [mw * 0.6 * s, 0]), *mr)
            mouth.cubicTo(*(mbot + [mw * 0.6 * s, 0]), *(mbot + [-mw * 0.6 * s, 0]), *ml)
            mouth.close()
            c.drawPath(mouth, fill(hexc("#2a0f0c")))
            with clip_to(c, mouth):
                tt = pr(0, my - 0.005, 0.5)
                c.drawRect(skia.Rect(tt[0] - mw * s, tt[1] - 0.02 * s, tt[0] + mw * s, tt[1] + 0.016 * s), fill(hexc("#d8d0c0"), 0.7))
                tg = pr(0, my + 0.06 + mo * 0.06, 0.5)
                c.drawOval(skia.Rect(tg[0] - mw * 0.6 * s, tg[1] - 0.03 * s, tg[0] + mw * 0.6 * s, tg[1] + 0.04 * s), fill(hexc("#7a3a35")))
            c.drawPath(mouth, stroke(d["lips"], max(1, 0.012 * s), a=0.9))
        else:
            ml_ = skia.Path()
            ml_.moveTo(*ml)
            ml_.cubicTo(*(mtop + [-mw * 0.5 * s, 0.006 * s]), *(mtop + [mw * 0.5 * s, 0.006 * s]), *mr)
            c.drawPath(ml_, stroke(hexc("#4a2420"), max(1.2, 0.013 * s)))
            lip = pr(0, my + 0.035, 0.52)
            c.drawOval(skia.Rect(lip[0] - mw * 0.7 * s, lip[1] - 0.018 * s, lip[0] + mw * 0.7 * s, lip[1] + 0.018 * s),
                       fill(d["lips"], 0.45, blur=0.01 * s))
        # nasolabial folds (deeper with tension)
        for side in (-1, 1):
            nf = skia.Path()
            nf.moveTo(*pr(0.085 * side, 0.27, 0.5))
            nf.quadTo(*pr(0.15 * side, 0.38, 0.45), *pr(0.15 * side * (1 + e["mouth_wide"] * 0.2), 0.5 + mo * 0.03, 0.42))
            c.drawPath(nf, stroke(d["skin_deep"], max(1, 0.01 * s), a=(0.35 + 0.25 * e["squint"]) * d.get("age", 1), blur=0.004 * s))
        # moustache: small, clipped
        if d.get("moustache"):
            mc = pr(0, 0.375 * nl + 0.01, 0.56)
            mwid = 0.115 * pr.fx()
            ms = skia.Path()
            ms.moveTo(*pr(-mwid, 0.4, 0.5))
            ms.cubicTo(*pr(-0.06, 0.34, 0.56), *pr(-0.02, 0.34, 0.57), *pr(0, 0.355, 0.57))
            ms.cubicTo(*pr(0.02, 0.34, 0.57), *pr(0.06, 0.34, 0.56), *pr(mwid, 0.4, 0.5))
            ms.cubicTo(*pr(0.06, 0.415, 0.55), *pr(-0.06, 0.415, 0.55), *pr(-mwid, 0.4, 0.5))
            ms.close()
            c.drawPath(ms, fill(d["hair"]))
            with clip_to(c, ms):
                for k in range(14):
                    xx = -mwid + 2 * mwid * k / 13
                    a_ = pr(xx, 0.35, 0.56); b_ = pr(xx * 1.05, 0.42, 0.55)
                    c.drawLine(*a_, *b_, stroke(d["hair_hi"], max(0.8, 0.004 * s), a=0.5))

    # ------------------------------------------------ rim light + outline
    if rim_a > 0:
        rd = -key_dir if light.get("rim_dir") is None else np.array(light["rim_dir"], float)
        rd = rd / (np.linalg.norm(rd) + 1e-9)
        with clip_to(c, face):
            off = rd * 0.035 * s
            inner = skia.Path(face)
            inner.offset(-off[0], -off[1])
            p2 = skia.Op(face, inner, skia.PathOp.kDifference_PathOp)
            c.drawPath(p2, fill(rim, rim_a, blur=0.01 * s, blend=skia.BlendMode.kScreen))
    if lw:
        c.drawPath(face, stroke(INK, lw))
    # ------------------------------------------------ hair (front) and cap
    if hair_style == "short":
        for side in (-1, 1):  # temples + sideburns under the cap
            if pr.depth(0.37 * side, -0.1, 0.05) < -0.25:
                continue
            tb = spline([pr(0.27 * side, -0.34, 0.32), pr(0.385 * side * d["face_w"], -0.3, 0.12),
                         pr(0.39 * side * d["face_w"], 0.02, 0.02), pr(0.355 * side * d["face_w"], 0.08, 0.05),
                         pr(0.33 * side, -0.18, 0.2)], True, 0.5)
            c.drawPath(tb, fill(d["hair"]))
            c.drawPath(tb, fill(d["hair_hi"], 0.25, blur=0.01 * s))
    elif hair_style == "waves":
        fr = spline([pr(-0.47, -0.05, 0.0), pr(-0.5, -0.5, 0.1), pr(-0.3, -0.82, 0.3), pr(0.05, -0.9, 0.35),
                     pr(0.38, -0.78, 0.3), pr(0.5, -0.45, 0.1), pr(0.48, -0.05, 0.0), pr(0.4, -0.2, 0.25),
                     pr(0.3, -0.36, 0.4), pr(0.12, -0.38, 0.5), pr(-0.05, -0.31, 0.5), pr(-0.2, -0.36, 0.45),
                     pr(-0.38, -0.25, 0.3)], True, 0.5)
        c.drawPath(fr, fill(d["hair"]))
        with clip_to(c, fr):
            c.drawPaint(lgrad(pr(-0.3, -0.8, 0.3), pr(0.3, -0.2, 0.4), [(0, list(d["hair_hi"][:3]) + [0.6]), (1, [0, 0, 0, 0.25])]))
            for k in range(7):  # set waves (finger waves of the period)
                wv = skia.Path(); y0 = -0.78 + k * 0.075
                wv.moveTo(*pr(-0.5, y0 + 0.08, 0.2)); wv.cubicTo(*pr(-0.2, y0 - 0.06, 0.45), *pr(0.05, y0 + 0.1, 0.5), *pr(0.5, y0 - 0.02, 0.2))
                c.drawPath(wv, stroke(d["hair_hi"], max(1, 0.012 * s), a=0.5))
                c.drawPath(wv, stroke(shade(d["hair"], 0.6), max(1, 0.006 * s), a=0.5))
        if lw:
            c.drawPath(fr, stroke(INK, lw))
    elif hair_style == "bob":
        fr = spline([pr(-0.52, 0.12, -0.05), pr(-0.54, -0.45, 0.1), pr(-0.32, -0.85, 0.3), pr(0, -0.92, 0.35),
                     pr(0.32, -0.85, 0.3), pr(0.54, -0.45, 0.1), pr(0.52, 0.12, -0.05), pr(0.44, 0.0, 0.2),
                     pr(0.42, -0.2, 0.3), pr(0.25, -0.24, 0.45), pr(0.0, -0.22, 0.52), pr(-0.25, -0.24, 0.45),
                     pr(-0.42, -0.2, 0.3), pr(-0.44, 0.0, 0.2)], True, 0.45)
        c.drawPath(fr, fill(d["hair"]))
        with clip_to(c, fr):
            c.drawPaint(lgrad(pr(-0.3, -0.85, 0.3), pr(0.2, -0.1, 0.4), [(0, list(d["hair_hi"][:3]) + [0.55]), (1, [0, 0, 0, 0.2])]))
            for k in range(16):
                xx = -0.45 + k * 0.06
                c.drawLine(*pr(xx * 0.8, -0.8, 0.4), *pr(xx, -0.22, 0.5), stroke(d["hair_hi"], max(1, 0.006 * s), a=0.35))
        if lw:
            c.drawPath(fr, stroke(INK, lw))
        rb = pr(0.36, -0.55, 0.35)  # red ribbon
        bow = spline([rb, rb + np.array([0.09 * s, -0.06 * s]), rb + np.array([0.1 * s, 0.05 * s]), rb,
                      rb + np.array([-0.08 * s, 0.06 * s]), rb + np.array([-0.09 * s, -0.05 * s])], True, 0.4)
        c.drawPath(bow, fill(hexc("#b8262c")))
        if lw:
            c.drawPath(bow, stroke(INK, lw * 0.7))
    if cap:
        draw_cap(c, pr, d, s, key_dir, light)

    return pr, face


def draw_cap(c, pr, d, s, key_dir, light):
    """London conductor's peaked cap: navy crown, black glossy peak, brass badge."""
    band_y0, band_y1 = -0.34, -0.47
    crown_top = -0.78
    fw = d["face_w"]
    crown = spline([pr(-0.45 * fw, band_y1, 0.0), pr(-0.52 * fw, -0.62, -0.05), pr(-0.4, crown_top, 0.05),
                    pr(0, crown_top - 0.05, 0.22), pr(0.4, crown_top, 0.05), pr(0.52 * fw, -0.62, -0.05),
                    pr(0.45 * fw, band_y1, 0.0), pr(0.43 * fw, band_y0, 0.05), pr(0, band_y0 + 0.02, 0.52),
                    pr(-0.43 * fw, band_y0, 0.05)], True, 0.45)
    c.drawPath(crown, fill(d["cap"]))
    with clip_to(c, crown):
        c.drawPaint(lgrad(pr(0, crown_top, 0.2), pr(0, band_y0, 0.4), [(0, list(d["cap_hi"][:3]) + [0.6]), (0.6, [0, 0, 0, 0])]))
        band = spline([pr(-0.5 * fw, band_y1, 0.05), pr(0, band_y1 + 0.01, 0.55), pr(0.5 * fw, band_y1, 0.05),
                       pr(0.45 * fw, band_y0, 0.05), pr(0, band_y0 + 0.02, 0.52), pr(-0.45 * fw, band_y0, 0.05)], True, 0.5)
        c.drawPath(band, fill(shade(d["cap"], 0.6)))
        if light.get("rim_a", 0.6) > 0:
            c.drawPath(crown, stroke(light.get("rim", hexc("#ffb060")), 0.03 * s, a=0.35 * light.get("rim_a", 0.6), blur=0.012 * s))
    c.drawPath(crown, stroke(INK, max(1.2, 0.013 * s)))
    # badge
    bc = pr(0, -0.5, 0.52)
    bw = 0.07 * s * pr.fx()
    c.drawOval(skia.Rect(bc[0] - bw, bc[1] - 0.045 * s, bc[0] + bw, bc[1] + 0.045 * s), fill(d["badge"]))
    c.drawOval(skia.Rect(bc[0] - bw * 0.6, bc[1] - 0.025 * s, bc[0] + bw * 0.6, bc[1] + 0.025 * s), fill(shade(d["badge"], 0.6)))
    c.drawCircle(bc[0] - bw * 0.4, bc[1] - 0.02 * s, 0.012 * s, fill(hexc("#fff4c8"), 0.9))
    # peak (visor): glossy black, casts the shadow over the eyes
    peak = spline([pr(-0.42 * fw, band_y0 + 0.01, 0.12), pr(-0.3, band_y0 + 0.04, 0.55), pr(0, band_y0 + 0.07, 0.72),
                   pr(0.3, band_y0 + 0.04, 0.55), pr(0.42 * fw, band_y0 + 0.01, 0.12), pr(0.3, band_y0 - 0.005, 0.42),
                   pr(0, band_y0 + 0.0, 0.52), pr(-0.3, band_y0 - 0.005, 0.42)], True, 0.5)
    c.drawPath(peak, fill(d["peak"]))
    with clip_to(c, peak):
        hl = pr(-0.12, band_y0 + 0.04, 0.62)
        c.drawOval(skia.Rect(hl[0] - 0.18 * s, hl[1] - 0.02 * s, hl[0] + 0.18 * s, hl[1] + 0.015 * s), fill(hexc("#8a94a8"), 0.5, blur=0.01 * s))
    c.drawPath(peak, stroke(INK, max(1.2, 0.012 * s)))


def peak_shadow(c, pr, s, face, strength=0.5):
    """the peak's soft shadow over forehead and eyes (call after draw_head)"""
    with clip_to(c, face):
        top = pr(0, -0.32, 0.5)
        c.drawRect(skia.Rect(top[0] - s, top[1], top[0] + s, top[1] + 0.33 * s),
                   lgrad((0, top[1]), (0, top[1] + 0.33 * s), [(0, [0.08, 0.04, 0.03, strength]), (1, [0.08, 0.04, 0.03, 0])]))


# ====================================================================== hands
def draw_hand(c, x, y, s, ang, d, pose="fist", side=1, light_a=0.0, curl=0.6, outline=True):
    """Stylised but anatomical hand. (x, y) = wrist. ang = direction of the hand (deg). s = hand length px."""
    sk, sh = d["skin"], d["skin_sh"]
    lw = max(1.0, 0.03 * s) if outline else 0
    with xform(c, x, y, ang):
        # palm along +x axis
        palm = spline([(0, -0.22 * s), (0.42 * s, -0.27 * s), (0.55 * s, -0.12 * s * side), (0.55 * s, 0.2 * s),
                       (0.38 * s, 0.28 * s), (0, 0.22 * s)], True, 0.5)
        fingers = []
        if pose == "open":
            offs = [(-0.2, 0.38, 0), (-0.07, 0.44, 0), (0.06, 0.41, 0), (0.18, 0.33, 0)]
            for oy, L, _ in offs:
                b = np.array([0.52 * s, oy * s])
                bend = 0.15 * curl
                m_ = b + np.array([L * 0.5 * s, oy * 0.15 * s + bend * s * 0.2])
                tip = b + np.array([L * s * (1 - bend * 0.3), oy * 0.35 * s + bend * s * 0.5])
                fingers.append((b, m_, tip))
        else:  # fist / gripping (fingers curl under, knuckles visible)
            offs = [-0.19, -0.065, 0.06, 0.17]
            for oy in offs:
                b = np.array([0.5 * s, oy * s])
                m_ = b + np.array([0.16 * s, 0.03 * s])
                tip = b + np.array([0.12 * s, 0.17 * s * curl + 0.04 * s])
                fingers.append((b, m_, tip))
        c.drawPath(palm, fill(sk))
        with clip_to(c, palm):
            c.drawPaint(lgrad((0, -0.3 * s), (0, 0.3 * s), [(0, list(shade(sk, 1.1)[:3]) + [1]), (1, list(sh[:3]) + [1])]))
        if lw:
            c.drawPath(palm, stroke(INK, lw))
        fw_ = 0.068 * s
        for i, (b, m_, tip) in enumerate(fingers):
            seg1 = capsule(b, m_, fw_ * (1.05 - i * 0.06), fw_ * 0.95)
            seg2 = capsule(m_, tip, fw_ * 0.95, fw_ * 0.8)
            for sg in (seg1, seg2):
                c.drawPath(sg, fill(sk))
                c.drawPath(sg, fill(sh, 0.35))
                if lw:
                    c.drawPath(sg, stroke(INK, lw * 0.85))
            c.drawCircle(*(m_ + [0, -fw_ * 0.3]), fw_ * 0.35, fill(hexc("#fff0e0"), 0.25, blur=fw_ * 0.3))
        # thumb
        tb = np.array([0.18 * s, -0.22 * s * side])
        tt = tb + (np.array([0.36 * s, -0.12 * s * side]) if pose == "open" else np.array([0.38 * s, 0.02 * s * side]))
        th = capsule(tb, tt, 0.085 * s, 0.07 * s)
        c.drawPath(th, fill(sk))
        c.drawPath(th, fill(shade(sk, 1.08), 0.5))
        if lw:
            c.drawPath(th, stroke(INK, lw * 0.85))
        if light_a > 0:
            c.drawPath(palm, fill(hexc("#ffb060"), light_a, blend=skia.BlendMode.kScreen, blur=0.05 * s))


def handkerchief(c, x, y, s, t, stain=0.0, open_=0.0, ang=0.0, seed=3, light=1.0):
    """white cotton handkerchief bunched in a hand; open_ 0..1 unfolds it to show the soot stain"""
    r = rng(seed)
    with xform(c, x, y, ang):
        n = 14
        pts = []
        for k in range(n):
            a = 2 * math.pi * k / n
            rad = s * (0.42 + 0.25 * open_) * (0.85 + 0.25 * r.random() + 0.06 * math.sin(t * 3 + k))
            pts.append((math.cos(a) * rad * (1.2 + 0.4 * open_), math.sin(a) * rad * (0.8 + 0.3 * open_)))
        cloth = spline(pts, True, 0.55)
        base = mix(hexc("#f3efe6"), hexc("#bdb6a8"), 1 - light)
        c.drawPath(cloth, fill(base))
        with clip_to(c, cloth):
            for k in range(7):  # folds
                f0 = np.array([r.uniform(-0.5, 0.5) * s, r.uniform(-0.4, 0.4) * s])
                f1 = f0 + np.array([r.uniform(-0.6, 0.6) * s, r.uniform(-0.25, 0.25) * s])
                fp = skia.Path(); fp.moveTo(*f0); fp.quadTo(*((f0 + f1) / 2 + [0, 0.08 * s]), *f1)
                c.drawPath(fp, stroke(hexc("#8f8678"), 0.05 * s, a=0.35, blur=0.03 * s))
            c.drawPaint(lgrad((0, -s), (0, s), [(0, [1, 1, 1, 0.0]), (1, [0.35, 0.3, 0.25, 0.35])]))
            if stain > 0:
                # soot: irregular dark blot with feathered, fibrous edges and speckles
                sc = np.array([0.08 * s, 0.05 * s])
                for k in range(9):
                    off = np.array([r.normal(0, 0.12), r.normal(0, 0.09)]) * s * (0.6 + open_)
                    rad = s * r.uniform(0.08, 0.2) * (0.5 + 0.7 * stain)
                    c.drawCircle(*(sc + off), rad, rgrad(sc + off, rad, [(0, [0.12, 0.09, 0.07, 0.75 * stain]),
                                                                          (0.6, [0.2, 0.15, 0.1, 0.45 * stain]),
                                                                          (1, [0.3, 0.25, 0.18, 0])]))
                for k in range(40):
                    off = np.array([r.normal(0, 0.22), r.normal(0, 0.16)]) * s * (0.6 + open_)
                    c.drawCircle(*(sc + off), s * r.uniform(0.004, 0.018), fill(hexc("#1a120c"), 0.6 * stain))
        c.drawPath(cloth, stroke(hexc("#6f675c"), max(1, 0.025 * s), a=0.8))


# ====================================================================== bodies
def conductor_torso(c, cx, cy, s, d, t, breath=0.0, shoulder=0.0, lean=0.0, light=None, bag=True, rim_a=0.5,
                    rim=None):
    """navy conductor's jacket from mid-chest up, seen from the front. (cx, cy) = base of neck. s = shoulder half-width px."""
    rim = rim if rim is not None else hexc("#ffb060")
    sh_y = cy + s * (0.18 - 0.06 * shoulder - 0.03 * breath)
    with xform(c, cx, cy, lean):
        body = spline([(-0.18 * s, -0.05 * s), (-0.75 * s, sh_y - cy + 0.02 * s), (-1.05 * s, 0.35 * s),
                       (-1.12 * s, 1.6 * s), (1.12 * s, 1.6 * s), (1.05 * s, 0.35 * s), (0.75 * s, sh_y - cy + 0.02 * s),
                       (0.18 * s, -0.05 * s)], True, 0.35)
        c.drawPath(body, fill(d["jacket"]))
        with clip_to(c, body):
            c.drawPaint(lgrad((0, -0.2 * s), (0, 1.6 * s), [(0, list(d["jacket_hi"][:3]) + [0.5]), (1, [0, 0, 0, 0.3])]))
            # shirt + tie V
            v = poly([(-0.2 * s, -0.08 * s), (0.2 * s, -0.08 * s), (0.02 * s, 0.75 * s), (-0.02 * s, 0.75 * s)])
            c.drawPath(v, fill(d["shirt"]))
            tie = poly([(-0.06 * s, 0.02 * s), (0.06 * s, 0.02 * s), (0.08 * s, 0.75 * s), (-0.08 * s, 0.75 * s)])
            c.drawPath(tie, fill(d["tie"]))
            # lapels
            for side in (-1, 1):
                lap = poly([(0.2 * side * s, -0.08 * s), (0.42 * side * s, 0.2 * s), (0.3 * side * s, 0.35 * s),
                            (0.05 * side * s, 0.8 * s)])
                c.drawPath(lap, fill(shade(d["jacket"], 1.15)))
                c.drawPath(lap, stroke(INK, max(1, 0.012 * s), a=0.7))
            for k in range(3):
                c.drawCircle(0.12 * s, (0.9 + 0.28 * k) * s, 0.035 * s, fill(d["button"]))
            # breathing fold creases
            for side in (-1, 1):
                fp = skia.Path(); fp.moveTo(side * 0.7 * s, (0.4 + breath * 0.03) * s)
                fp.quadTo(side * 0.45 * s, (0.55 + breath * 0.04) * s, side * 0.5 * s, 0.9 * s)
                c.drawPath(fp, stroke(shade(d["jacket"], 0.55), 0.025 * s, a=0.7, blur=0.01 * s))
            if bag:  # leather strap across the chest
                strap = poly([(-0.8 * s, 0.1 * s), (-0.68 * s, 0.05 * s), (0.85 * s, 1.5 * s), (0.7 * s, 1.6 * s)])
                c.drawPath(strap, fill(d["leather"]))
                c.drawPath(strap, stroke(d["leather_hi"], 0.01 * s, a=0.6))
            c.drawPath(body, stroke(rim, 0.05 * s, a=rim_a * 0.6, blur=0.02 * s))
        c.drawPath(body, stroke(INK, max(1.2, 0.02 * s)))


def coat_figure(c, x, y, h, t, *, seed=0, walk=0.0, coat="#2b2a2c", hat="bowler", scarf="#6b2e2a", facing=1,
                alpha=1.0, light=None, carry=None, sil=False):
    """Background pedestrian in a wool coat and hat. (x, y) = feet on ground, h = height px. walk = cycle speed."""
    r = rng(seed)
    cc = hexc(coat)
    ph = t * walk * 2 * math.pi + r.uniform(0, 6)
    sw = math.sin(ph) * (0.22 if walk > 0 else 0.0)
    bob = abs(math.cos(ph)) * 0.012 * h if walk > 0 else 0
    s = h
    with layer(c, alpha) if alpha < 1 else _null():
        with xform(c, x, y - bob, 0, facing, 1):
            # legs (trousers) with knee bend, shoes
            for k, ph_off in ((0, 0), (1, math.pi)):
                a = math.sin(ph + ph_off) * (0.22 if walk > 0 else 0.0)
                hip = np.array([0.0, -0.47 * s])
                knee = hip + np.array([math.sin(a) * 0.25 * s, math.cos(a) * 0.25 * s])
                kb = max(0.0, -math.sin(ph + ph_off + 0.6)) * 0.25 if walk > 0 else 0
                foot = knee + np.array([math.sin(a - kb) * 0.24 * s, math.cos(a - kb) * 0.24 * s])
                lc = shade(hexc("#1e1d20"), 0.9 + 0.2 * k)
                c.drawPath(capsule(hip, knee, 0.045 * s, 0.04 * s), fill(lc))
                c.drawPath(capsule(knee, foot, 0.04 * s, 0.035 * s), fill(lc))
                c.drawPath(capsule(foot - [0.02 * s, 0], foot + [0.07 * s, 0.01 * s], 0.025 * s), fill(hexc("#0c0a09")))
            # coat body (A-line, below the knee)
            coat_p = spline([(-0.12 * s, -0.82 * s), (0.12 * s, -0.82 * s), (0.17 * s, -0.6 * s), (0.2 * s + sw * 0.05 * s, -0.25 * s),
                             (-0.17 * s + sw * 0.05 * s, -0.25 * s), (-0.16 * s, -0.6 * s)], True, 0.3)
            c.drawPath(coat_p, fill(cc))
            with clip_to(c, coat_p):
                c.drawPaint(lgrad((-0.2 * s, 0), (0.2 * s, 0), [(0, list(shade(cc, 1.25)[:3]) + [1]), (1, list(shade(cc, 0.7)[:3]) + [1])]))
                c.drawLine(0.02 * s, -0.8 * s, 0.03 * s, -0.25 * s, stroke(shade(cc, 0.6), 0.01 * s))
            # arms swing opposite to legs
            for k in (0, 1):
                a = -math.sin(ph + k * math.pi) * (0.25 if walk > 0 else 0.05)
                sh_ = np.array([0.0, -0.78 * s])
                el = sh_ + np.array([math.sin(a) * 0.2 * s, math.cos(a) * 0.2 * s])
                hd = el + np.array([math.sin(a * 1.4) * 0.18 * s, math.cos(a * 1.4) * 0.18 * s])
                c.drawPath(capsule(sh_, el, 0.05 * s, 0.045 * s), fill(shade(cc, 0.9 + 0.15 * k)))
                c.drawPath(capsule(el, hd, 0.045 * s, 0.04 * s), fill(shade(cc, 0.9 + 0.15 * k)))
                c.drawCircle(*hd, 0.03 * s, fill(hexc("#c49a80") if not sil else cc))
            if carry == "newspaper":
                c.drawRect(skia.Rect(0.05 * s, -0.55 * s, 0.17 * s, -0.4 * s), fill(hexc("#d8d0bc")))
            # scarf, head, hat
            c.drawPath(rrect(-0.08 * s, -0.86 * s, 0.17 * s, 0.07 * s, 0.03 * s), fill(hexc(scarf)))
            c.drawCircle(0.01 * s, -0.92 * s, 0.065 * s, fill(hexc("#c9a088") if not sil else cc))
            c.drawCircle(-0.015 * s, -0.92 * s, 0.065 * s, fill(hexc("#2a1d16"), 0.25))
            if hat == "bowler":
                c.drawOval(skia.Rect(-0.1 * s, -0.975 * s, 0.11 * s, -0.95 * s), fill(hexc("#121012")))
                c.drawPath(spline([(-0.065 * s, -0.96 * s), (-0.06 * s, -1.03 * s), (0.0, -1.055 * s), (0.065 * s, -1.03 * s),
                                   (0.07 * s, -0.96 * s)], True, 0.5), fill(hexc("#121012")))
            elif hat == "trilby":
                c.drawOval(skia.Rect(-0.11 * s, -0.975 * s, 0.12 * s, -0.948 * s), fill(hexc("#3a3430")))
                c.drawPath(rrect(-0.06 * s, -1.05 * s, 0.13 * s, 0.09 * s, 0.03 * s), fill(hexc("#3a3430")))
                c.drawRect(skia.Rect(-0.06 * s, -0.985 * s, 0.07 * s, -0.97 * s), fill(hexc("#181412")))
            elif hat == "headscarf":
                c.drawPath(spline([(-0.08 * s, -0.88 * s), (-0.07 * s, -0.98 * s), (0.0, -1.0 * s), (0.08 * s, -0.97 * s),
                                   (0.08 * s, -0.88 * s), (0.0, -0.86 * s)], True, 0.5), fill(hexc(scarf)))
            elif hat == "flatcap":
                c.drawPath(spline([(-0.07 * s, -0.95 * s), (-0.06 * s, -1.0 * s), (0.02 * s, -1.02 * s), (0.13 * s, -0.96 * s),
                                   (0.0, -0.94 * s)], True, 0.5), fill(hexc("#4a4238")))
            if light is not None:  # rim light from a lamp behind/side
                lx = light
                c.drawPath(coat_p, stroke(hexc("#ffb15a"), 0.012 * s, a=0.5 * lx, blur=0.006 * s))


class _null:
    def __enter__(self):
        return self

    def __exit__(self, *a):
        pass
