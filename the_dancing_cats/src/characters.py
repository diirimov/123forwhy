"""Character rigs: humans (1950s coastal Japan) and cats. Drawn in local units, lit, shaded."""
import math
import numpy as np
import skia
from engine import (paint, linear, radial, poly, smooth, ellipse, tapered, blob, mixc, shade, rgb, col,
                    tremor, vnoise1, clamp, lerp)

# --------------------------------------------------------------------------- #
# Wardrobe presets
# --------------------------------------------------------------------------- #
SKIN = ["#c99470", "#bf8762", "#d2a07c", "#b37b58"]
KINDS = {
    #             top           bottom      hair      extra
    "fisherman": dict(top="#4d6a86", bottom="#2e3138", hair="#17140f", hairstyle="crop", band="#e8e2d2",
                      sleeves="rolled", boots="#1b1b1d"),
    "fisherman2": dict(top="#d8d0bc", bottom="#3a3f4a", hair="#17140f", hairstyle="crop", band=None,
                       sleeves="rolled", boots="#1b1b1d"),
    "woman": dict(top="#3c4660", bottom="#3c4660", hair="#120f0c", hairstyle="bun", kimono=True,
                  apron="#e9e4d6", obi="#7a3b32"),
    "woman2": dict(top="#5b4a5e", bottom="#5b4a5e", hair="#120f0c", hairstyle="bun", kimono=True,
                   apron=None, obi="#c9b48a", pattern="kasuri"),
    "old_woman": dict(top="#3b3a3c", bottom="#3b3a3c", hair="#9b9a96", hairstyle="bun", kimono=True,
                      apron=None, obi="#5c4b3a", hunch=0.12),
    "man": dict(top="#e6e1d6", bottom="#34363d", hair="#14110d", hairstyle="short", sleeves="long"),
    "old_man": dict(top="#5d5a50", bottom="#3a372f", hair="#a8a59c", hairstyle="short", sleeves="long", hunch=0.08),
    "child": dict(top="#b9c6cf", bottom="#2f3a52", hair="#100d0a", hairstyle="bob", sleeves="short", child=True),
    "girl": dict(top="#c7a0a0", bottom="#7a4b4b", hair="#100d0a", hairstyle="bob", sleeves="short", child=True,
                 skirt=True),
    "doctor": dict(top="#eeeeea", bottom="#2f3136", hair="#151210", hairstyle="short", sleeves="long", coat=True,
                   glasses=True),
    "nurse": dict(top="#f0efea", bottom="#f0efea", hair="#120f0c", hairstyle="bun", sleeves="short", kimono=True,
                  apron=None, obi=None, cap=True),
    "suit": dict(top="#2b2d33", bottom="#2b2d33", hair="#14110d", hairstyle="short", sleeves="long", suit=True,
                 hat="#3a3630"),
    "patient": dict(top="#c9c6b8", bottom="#c9c6b8", hair="#14110d", hairstyle="short", kimono=True, apron=None,
                    obi="#8c8574", yukata=True),
}

EXPR = {
    "neutral": dict(brow=0.0, eye=1.0, mcurve=0.0, mopen=0.0),
    "worried": dict(brow=0.6, eye=1.08, mcurve=-0.3, mopen=0.05),
    "fear": dict(brow=0.95, eye=1.35, mcurve=-0.2, mopen=0.45),
    "shock": dict(brow=1.0, eye=1.45, mcurve=-0.1, mopen=0.7),
    "pain": dict(brow=0.8, eye=0.35, mcurve=-0.6, mopen=0.3, squeeze=1.0),
    "grief": dict(brow=1.0, eye=0.6, mcurve=-0.75, mopen=0.1, tears=1.0),
    "focus": dict(brow=-0.35, eye=0.85, mcurve=-0.1, mopen=0.0),
    "blank": dict(brow=0.2, eye=0.8, mcurve=-0.15, mopen=0.12, vacant=1.0),
}


def blend_expr(a, b, t):
    A, B = EXPR[a] if isinstance(a, str) else a, EXPR[b] if isinstance(b, str) else b
    keys = set(A) | set(B)
    return {k: lerp(A.get(k, 0.0), B.get(k, 0.0), t) for k in keys}


def rot(v, a):
    c, s = math.cos(a), math.sin(a)
    return (v[0] * c - v[1] * s, v[0] * s + v[1] * c)


def add(a, b):
    return (a[0] + b[0], a[1] + b[1])


def limb_dir(a):
    """angle 0 = straight down, positive = towards screen right."""
    return (math.sin(a), math.cos(a))


class Shader:
    """Light model for a shot: key direction, key colour, ambient/shadow colour, fog."""

    def __init__(self, light=(-0.7, -0.7), key="#fff2dc", shadow="#1a2230", rim="#cfe0ff", fog=None, fogt=0.0,
                 rim_a=0.55, shade_a=0.5):
        self.l = np.array(light, float) / (np.linalg.norm(light) + 1e-9)
        self.key, self.shadow, self.rim, self.fog, self.fogt = key, shadow, rim, fog, fogt
        self.rim_a, self.shade_a = rim_a, shade_a

    def c(self, c):
        return mixc(c, self.fog, self.fogt) if self.fog is not None and self.fogt > 0 else rgb(c)

    def fill(self, canvas, path, base, rim=True, shade_k=1.0, flat=False):
        b = self.c(base)
        canvas.drawPath(path, paint(b))
        if flat:
            return
        r = path.getBounds()
        cx, cy = r.centerX(), r.centerY()
        ext = max(r.width(), r.height()) * 0.55 + 1e-3
        lx, ly = self.l
        p0 = (cx + lx * ext, cy + ly * ext)
        p1 = (cx - lx * ext, cy - ly * ext)
        sh = self.c(mixc(self.shadow, b * 0.4, 0.3))
        canvas.drawPath(path, paint(shader=linear(p0, p1, [sh, sh, sh], [0, 0.5, 1], [0, 0.0, self.shade_a * shade_k])))
        if rim:
            rc = self.c(self.rim)
            canvas.drawPath(path, paint(shader=linear(p0, p1, [rc, rc, rc], [0, 0.16, 0.4], [self.rim_a, 0.12, 0])))


# --------------------------------------------------------------------------- #
# HUMAN
# --------------------------------------------------------------------------- #
class Human:
    def __init__(self, kind="man", seed=0, skin=None, **over):
        self.kind = kind
        self.k = dict(KINDS[kind]); self.k.update(over)
        r = np.random.default_rng(seed)
        self.skin = skin or SKIN[seed % len(SKIN)]
        self.seed = seed
        self.child = self.k.get("child", False)
        self.headk = 1.32 if self.child else 1.0
        self.blink_off = r.random() * 3


def default_pose():
    return dict(lean=0.0, hip_dx=0.0, crouch=0.0, head_tilt=0.0, turn=0.0, look=(0.0, 0.0),
                armL=(0.12, -0.05), armR=(-0.12, 0.05), legL=(0.03, 0.0), legR=(-0.03, 0.0),
                expr="neutral", blink=0.0, handL_open=0.5, handR_open=0.5, sway=0.0)


def draw_human(canvas, x, y, scale, hum: Human, pose=None, sh: Shader = None, face_detail=True, flip=False):
    """Draw at feet position (x,y) with `scale` px per body-height. Returns joints in screen coords."""
    P = default_pose()
    if pose:
        P.update(pose)
    sh = sh or Shader()
    K = hum.k
    hk = 0.82 if hum.child else 1.0
    canvas.save()
    canvas.translate(x, y)
    canvas.scale(-scale if flip else scale, scale)

    lean = P["lean"] + P["sway"]
    hunch = K.get("hunch", 0.0)
    hip = (P["hip_dx"], -0.50 * hk + P["crouch"])
    def T(v, a=lean):
        return add(hip, rot(v, a))
    neck = T((0, -0.315 * hk))
    shL, shR = T((-0.1 * hk, -0.28 * hk)), T((0.1 * hk, -0.28 * hk))
    head_c = add(neck, rot((0, -0.085 * hk - 0.004), lean + P["head_tilt"] + hunch * 0.6))
    head_c = (head_c[0], head_c[1] + hunch * 0.06)
    hr = 0.058 * hum.headk * (1.04 if hum.child else 1.0)

    def leg(hipx, a):
        a1, a2 = a
        h0 = T((hipx * hk, 0), lean * 0.35)
        kn = add(h0, tuple(0.245 * hk * v for v in limb_dir(a1)))
        an = add(kn, tuple(0.245 * hk * v for v in limb_dir(a1 + a2)))
        return h0, kn, an

    def arm(shp, a):
        a1, a2 = a
        el = add(shp, tuple(0.16 * hk * v for v in limb_dir(a1)))
        wr = add(el, tuple(0.145 * hk * v for v in limb_dir(a1 + a2)))
        hd = add(wr, tuple(0.045 * hk * v for v in limb_dir(a1 + a2 * 1.1)))
        return el, wr, hd

    LL = leg(-0.048, P["legL"]); LR = leg(0.048, P["legR"])
    AL = arm(shL, P["armL"]); AR = arm(shR, P["armR"])

    bottom = K["bottom"]; top = K["top"]
    # ---- legs ----
    for (h0, kn, an) in (LL, LR):
        if not K.get("kimono"):
            canvas.drawPath(tapered([h0, kn, an], 0.085 * hk, 0.062 * hk), paint(sh.c(bottom)))
            sh.fill(canvas, tapered([h0, kn, an], 0.085 * hk, 0.062 * hk), bottom, rim=True)
        else:
            canvas.drawPath(tapered([kn, an], 0.05 * hk, 0.04 * hk), paint(sh.c(shade(hum.skin, -0.2))))
        foot = K.get("boots") or ("#2a221c" if not K.get("kimono") else "#d9d3c4")
        fp = ellipse(an[0] + 0.012, an[1] + 0.004, 0.045 * hk, 0.02 * hk)
        sh.fill(canvas, fp, foot, rim=False)
    # ---- kimono / skirt body ----
    if K.get("kimono") or K.get("skirt"):
        hemL = (LL[2][0] - 0.03, LL[2][1] - (0.03 if K.get("kimono") else 0.2))
        hemR = (LR[2][0] + 0.03, LR[2][1] - (0.03 if K.get("kimono") else 0.2))
        waistL, waistR = T((-0.095 * hk, -0.02)), T((0.095 * hk, -0.02))
        sk = smooth([waistL, T((-0.105 * hk, 0.06)), (hemL[0] - 0.012, hemL[1]), ((hemL[0] + hemR[0]) / 2, max(hemL[1], hemR[1]) + 0.005),
                     (hemR[0] + 0.012, hemR[1]), T((0.105 * hk, 0.06)), waistR], closed=True, tension=0.35)
        sh.fill(canvas, sk, bottom)
        # fold lines
        for fx in (-0.03, 0.025):
            a0 = T((fx, 0.05)); a1 = ((hemL[0] + hemR[0]) / 2 + fx * 1.4, max(hemL[1], hemR[1]) - 0.01)
            canvas.drawPath(tapered([a0, a1], 0.004, 0.009), paint(sh.c(shade(bottom, -0.35)), 0.6))
        if K.get("pattern") == "kasuri":
            r = np.random.default_rng(hum.seed)
            canvas.save(); canvas.clipPath(sk, doAntiAlias=True)
            bb = sk.getBounds()
            for _ in range(26):
                px, py = r.uniform(bb.left(), bb.right()), r.uniform(bb.top(), bb.bottom())
                canvas.drawPath(poly([(px - .008, py), (px, py - .006), (px + .008, py), (px, py + .006)]),
                                paint(sh.c(shade(bottom, 0.35)), 0.55))
            canvas.restore()
    # ---- neck (under the collar) ----
    sh.fill(canvas, tapered([add(neck, rot((0, 0.03), lean)), add(neck, rot((0, -0.06), lean + P["head_tilt"]))], 0.048 * hk, 0.044 * hk),
            shade(hum.skin, -0.12), rim=False)
    # ---- torso ----
    wa = 0.088 * hk
    torso = smooth([T((-0.112 * hk, -0.285 * hk)), T((-0.03, -0.318 * hk)), T((0.03, -0.318 * hk)), T((0.112 * hk, -0.285 * hk)),
                    T((0.1 * hk, -0.15 * hk)), T((wa, 0.0)), T((0.0, 0.012)), T((-wa, 0.0)), T((-0.1 * hk, -0.15 * hk))],
                   closed=True, tension=0.3)
    sh.fill(canvas, torso, top)
    if K.get("coat"):   # doctor's coat flaps to the knee
        flap = smooth([T((-0.1, -0.1)), T((-0.115, 0.12)), T((-0.11, 0.245)), T((0.11, 0.245)), T((0.115, 0.12)), T((0.1, -0.1))],
                      closed=True, tension=0.25)
        sh.fill(canvas, flap, top)
        canvas.drawPath(tapered([T((0.0, -0.3)), T((0.0, 0.24))], 0.004), paint(sh.c("#b9b9b4")))
        canvas.drawPath(poly([T((-0.03, -0.317)), T((0, -0.23)), T((0.03, -0.317))]), paint(sh.c("#2f3136")))
    if K.get("suit"):
        canvas.drawPath(poly([T((-0.035, -0.317)), T((0, -0.19)), T((0.035, -0.317))]), paint(sh.c("#e8e4da")))
        canvas.drawPath(poly([T((-0.008, -0.3)), T((0.008, -0.3)), T((0.012, -0.2)), T((0, -0.18)), T((-0.012, -0.2))]),
                        paint(sh.c("#5a2b2b")))
    if K.get("kimono"):
        # collar V
        canvas.drawPath(tapered([T((-0.045, -0.315)), T((0.02, -0.17))], 0.018, 0.014), paint(sh.c(shade(top, -0.25))))
        canvas.drawPath(tapered([T((0.045, -0.315)), T((-0.005, -0.2))], 0.018, 0.014), paint(sh.c(shade(top, 0.25))))
        if K.get("apron"):
            ap = smooth([T((-0.09, -0.29)), T((0.09, -0.29)), T((0.1, -0.05)), T((0.1, 0.2)), T((-0.1, 0.2)), T((-0.1, -0.05))],
                        closed=True, tension=0.2)
            sh.fill(canvas, ap, K["apron"])
        if K.get("obi"):
            ob = poly([T((-0.094, -0.085)), T((0.094, -0.085)), T((0.096, -0.03)), T((-0.096, -0.03))])
            sh.fill(canvas, ob, K["obi"])
    if K.get("cap"):
        pass
    # ---- arms ----
    sleeve = top
    for side, (shp, (el, wr, hd)) in (("L", (shL, AL)), ("R", (shR, AR))):
        if K.get("sleeves") == "rolled":
            sh.fill(canvas, tapered([shp, el], 0.07 * hk, 0.058 * hk), sleeve)
            sh.fill(canvas, tapered([el, wr], 0.046 * hk, 0.036 * hk), hum.skin)
        elif K.get("sleeves") == "short":
            sh.fill(canvas, tapered([shp, el], 0.07 * hk, 0.06 * hk), sleeve)
            sh.fill(canvas, tapered([add(shp, (0, 0.06)), el, wr], 0.044 * hk, 0.034 * hk), hum.skin)
        elif K.get("kimono"):
            sh.fill(canvas, tapered([el, wr], 0.038 * hk, 0.032 * hk), hum.skin)
            cuff = (el[0] + (wr[0] - el[0]) * 0.45, el[1] + (wr[1] - el[1]) * 0.45)
            drop = smooth([add(shp, (0, -0.02)), add(el, (0.03 if side == "R" else -0.03, 0.0)), add(cuff, (0.0, 0.035)),
                           add(cuff, (0.0, -0.02)), add(shp, (0.03 if side == "L" else -0.03, 0.04))], closed=True, tension=0.25)
            sh.fill(canvas, drop, sleeve)
            canvas.drawPath(tapered([add(el, (0, -0.02)), add(cuff, (0, 0.02))], 0.004), paint(sh.c(shade(sleeve, -0.35)), 0.6))
        else:
            sh.fill(canvas, tapered([shp, el, wr], 0.07 * hk, 0.05 * hk), sleeve)
        # hand
        draw_hand(canvas, wr, hd, hum, sh, scale, side, P.get("hand" + side + "_open", 0.5))
    # ---- head ----
    draw_head(canvas, head_c, hr, lean + P["head_tilt"] + hunch, hum, P, sh, scale, face_detail)
    canvas.restore()

    def S(p):
        return (x + (-p[0] if flip else p[0]) * scale, y + p[1] * scale)
    return dict(handL=S(AL[2]), handR=S(AR[2]), wristL=S(AL[1]), wristR=S(AR[1]), head=S(head_c),
                head_r=hr * scale, hip=S(hip), neck=S(neck), elbowL=S(AL[0]), elbowR=S(AR[0]))


def draw_head(canvas, c, r, ang, hum, P, sh, scale, detail=True):
    K = hum.k
    canvas.save()
    canvas.translate(*c)
    canvas.rotate(math.degrees(ang))
    turn = clamp(P["turn"], -1, 1)
    rx, ry = r, r * 1.22
    hair = K["hair"]
    style = K["hairstyle"]
    # back hair (bun / bob volume)
    if style == "bun":
        sh.fill(canvas, ellipse(-turn * rx * 0.2, -ry * 0.95, rx * 0.55, ry * 0.42), hair, shade_k=0.8)
    if style == "bob":
        sh.fill(canvas, smooth([(-rx * 1.08, -ry * 0.3), (-rx * 1.05, ry * 0.45), (rx * 1.05, ry * 0.45), (rx * 1.08, -ry * 0.3),
                                (rx * 0.8, -ry * 1.1), (-rx * 0.8, -ry * 1.1)], tension=0.4), hair)
    # ears
    for sx in (-1, 1):
        ex = sx * rx * (0.98 - 0.25 * sx * turn)
        sh.fill(canvas, ellipse(ex, ry * 0.08, rx * 0.16, ry * 0.2), shade(hum.skin, -0.08), rim=False)
    # face
    face = smooth([(0, -ry), (rx * 0.92, -ry * 0.45), (rx * 0.94, ry * 0.12), (rx * 0.72, ry * 0.62), (rx * 0.3, ry * 0.95), (0, ry * 1.0),
                   (-rx * 0.3, ry * 0.95), (-rx * 0.72, ry * 0.62), (-rx * 0.94, ry * 0.12), (-rx * 0.92, -ry * 0.45)], tension=0.55)
    sh.fill(canvas, face, hum.skin)
    px = r * scale
    E = P["expr"] if isinstance(P["expr"], dict) else EXPR[P["expr"]]
    fx = turn * rx * 0.32
    if detail and px > 7:
        lx, ly = P["look"]
        blink = clamp(P.get("blink", 0.0))
        eo = E.get("eye", 1.0) * (1 - blink)
        sk = hum.skin
        for sx in (-1, 1):
            ex = fx + sx * rx * 0.37 * (1 - 0.22 * sx * turn)
            ey = -ry * 0.02
            ew, eh = rx * 0.24, ry * 0.085 * eo
            if px > 22:
                canvas.drawPath(ellipse(ex, ey - ry * 0.05, ew * 1.35, ry * 0.15), paint(sh.c(shade(sk, -0.22)), 0.35, blur=px * 0.03))
            if eh > 0.0015:
                eye = smooth([(ex - sx * ew, ey + eh * 0.15), (ex - sx * ew * 0.35, ey - eh), (ex + sx * ew * 0.45, ey - eh * 0.9),
                              (ex + sx * ew, ey - eh * 0.1), (ex + sx * ew * 0.35, ey + eh * 0.75), (ex - sx * ew * 0.45, ey + eh * 0.7)], tension=0.5)
                canvas.drawPath(eye, paint(sh.c("#ddd6ca" if not E.get("vacant") else "#d2cdc2")))
                canvas.save(); canvas.clipPath(eye, doAntiAlias=True)
                ir = ew * (0.5 if not E.get("vacant") else 0.4)
                ix, iy = ex + lx * ew * 0.4, ey + ly * eh * 0.3 - eh * 0.1
                canvas.drawCircle(ix, iy, ir, paint(shader=radial((ix, iy), ir, ["#120c08", "#3b281a", "#24170f"], [0.3, 0.75, 1])))
                if px > 14:
                    canvas.drawCircle(ix - ir * 0.32, iy - ir * 0.32, ir * 0.2, paint("#ffffff", 0.8))
                canvas.drawPath(eye, paint("#000000", 0.25, stroke=eh * 0.9, blur=0))   # lid shadow on eyeball
                canvas.restore()
                canvas.drawPath(smooth([(ex - sx * ew * 1.08, ey + eh * 0.25), (ex - sx * ew * 0.35, ey - eh * 1.02), (ex + sx * ew * 0.45, ey - eh * 0.92),
                                        (ex + sx * ew * 1.05, ey - eh * 0.05)], closed=False), paint("#17100c", 0.95, stroke=max(0.004, ry * 0.022)))
                if px > 30:   # lid crease + lower lid
                    canvas.drawPath(smooth([(ex - sx * ew * 0.8, ey - eh * 1.25), (ex + sx * ew * 0.2, ey - eh * 1.65), (ex + sx * ew * 0.9, ey - eh * 1.0)], closed=False),
                                    paint(sh.c(shade(sk, -0.35)), 0.45, stroke=ry * 0.008))
                    canvas.drawPath(smooth([(ex - sx * ew * 0.7, ey + eh * 0.8), (ex + sx * ew * 0.3, ey + eh * 0.95), (ex + sx * ew * 0.9, ey + eh * 0.25)], closed=False),
                                    paint(sh.c(shade(sk, -0.3)), 0.35, stroke=ry * 0.006))
            else:
                canvas.drawPath(smooth([(ex - ew, ey), (ex, ey + ry * 0.02 * (1 + E.get("squeeze", 0))), (ex + ew, ey)], closed=False),
                                paint("#1a120e", 0.9, stroke=ry * 0.022))
            b = E.get("brow", 0.0)
            by = ey - ry * (0.19 + 0.04 * E.get("eye", 1.0))
            inner = (fx + sx * rx * 0.1, by - ry * 0.1 * b + ry * 0.04 * E.get("squeeze", 0))
            outer = (fx + sx * rx * 0.6, by + ry * 0.04 * b + ry * 0.02)
            bc = "#6d6a64" if K["hair"] == "#9b9a96" else shade(K["hair"], 0.12)
            canvas.drawPath(tapered([inner, ((inner[0] + outer[0]) / 2, min(inner[1], outer[1]) - ry * 0.03), outer], ry * 0.042, ry * 0.016),
                            paint(sh.c(bc), 0.92))
            if E.get("tears", 0) > 0 and px > 30:
                canvas.drawPath(tapered([(ex + sx * ew * 0.1, ey + eh + ry * 0.02), (ex + sx * ew * 0.2, ey + ry * 0.36)], ry * 0.022, ry * 0.01),
                                paint("#d8e6f0", 0.5 * E["tears"]))
        # nose: bridge shadow, tip, nostrils
        if px > 30:
            canvas.drawPath(tapered([(fx - rx * 0.06, -ry * 0.05), (fx - rx * 0.09, ry * 0.25)], rx * 0.09, rx * 0.05), paint(sh.c(shade(sk, -0.25)), 0.35, blur=px * 0.02))
            canvas.drawPath(ellipse(fx + rx * 0.02, ry * 0.27, rx * 0.13, ry * 0.06), paint(sh.c(shade(sk, 0.12)), 0.5, blur=px * 0.015))
            for sx in (-1, 1):
                canvas.drawPath(ellipse(fx + sx * rx * 0.07, ry * 0.33, rx * 0.04, ry * 0.018), paint(sh.c(shade(sk, -0.55)), 0.7))
        else:
            canvas.drawPath(smooth([(fx + rx * 0.02, ry * 0.08), (fx + rx * 0.08, ry * 0.3), (fx - rx * 0.05, ry * 0.33)], closed=False),
                            paint(sh.c(shade(sk, -0.35)), 0.6, stroke=ry * 0.025))
        # mouth / lips
        mo, mc = E.get("mopen", 0.0), E.get("mcurve", 0.0)
        my = ry * 0.55
        mw = rx * 0.27
        lipc = mixc(sk, "#9a5550", 0.45)
        if mo > 0.08:
            mp = smooth([(fx - mw, my - mc * ry * 0.04), (fx, my - ry * 0.035), (fx + mw, my - mc * ry * 0.04),
                         (fx + mw * 0.45, my + ry * 0.2 * mo), (fx - mw * 0.45, my + ry * 0.2 * mo)], tension=0.5)
            canvas.drawPath(mp, paint("#1e0d0b"))
            if px > 40:
                canvas.save(); canvas.clipPath(mp, doAntiAlias=True)
                canvas.drawRect(skia.Rect.MakeLTRB(fx - mw, my - ry * 0.05, fx + mw, my - ry * 0.005), paint("#d8d0c4", 0.8))
                canvas.restore()
                canvas.drawPath(mp, paint(sh.c(lipc), 0.9, stroke=ry * 0.03))
        else:
            if px > 30:
                up = smooth([(fx - mw, my - mc * ry * 0.06), (fx - mw * 0.3, my - ry * 0.045), (fx, my - ry * 0.03), (fx + mw * 0.3, my - ry * 0.045),
                             (fx + mw, my - mc * ry * 0.06), (fx, my + ry * 0.005)], tension=0.4)
                canvas.drawPath(up, paint(sh.c(shade(lipc, -0.15))))
                lo = smooth([(fx - mw * 0.85, my - mc * ry * 0.05), (fx, my + ry * 0.0), (fx + mw * 0.85, my - mc * ry * 0.05), (fx + mw * 0.4, my + ry * 0.08),
                             (fx - mw * 0.4, my + ry * 0.08)], tension=0.5)
                canvas.drawPath(lo, paint(sh.c(lipc)))
            canvas.drawPath(smooth([(fx - mw, my - mc * ry * 0.06), (fx, my + mc * ry * 0.03), (fx + mw, my - mc * ry * 0.06)], closed=False),
                            paint("#3a1c19", 0.85, stroke=ry * (0.012 if px > 30 else 0.03)))
        if px > 40:
            canvas.drawPath(ellipse(fx, my + ry * 0.17, mw * 0.6, ry * 0.045), paint(sh.c(shade(sk, -0.2)), 0.3, blur=px * 0.03))
            for sx in (-1, 1):   # cheek light + nasolabial hint
                canvas.drawPath(ellipse(fx + sx * rx * 0.5, ry * 0.25, rx * 0.22, ry * 0.12), paint(sh.c(mixc(sk, "#d08a7a", 0.3)), 0.25, blur=px * 0.06))
                canvas.drawPath(smooth([(fx + sx * rx * 0.2, ry * 0.3), (fx + sx * rx * 0.33, ry * 0.48)], closed=False),
                                paint(sh.c(shade(sk, -0.3)), 0.25, stroke=ry * 0.012, blur=px * 0.01))
        if K.get("glasses") and px > 10:
            for sx in (-1, 1):
                canvas.drawCircle(fx + sx * rx * 0.38, -ry * 0.02, rx * 0.25, paint("#202020", 0.9, stroke=ry * 0.035))
            canvas.drawLine(fx - rx * 0.13, -ry * 0.04, fx + rx * 0.13, -ry * 0.04, paint("#202020", 0.9, stroke=ry * 0.03))
    # front hair
    if style in ("crop", "short"):
        hp_ = smooth([(-rx * 0.98, -ry * 0.15), (-rx * 0.95, -ry * 0.7), (-rx * 0.4, -ry * 1.1), (rx * 0.4, -ry * 1.1),
                      (rx * 0.95, -ry * 0.7), (rx * 0.98, -ry * 0.15), (rx * 0.7, -ry * 0.55), (fx + rx * 0.2, -ry * 0.62),
                      (-rx * 0.7, -ry * 0.55)], tension=0.45)
        sh.fill(canvas, hp_, hair)
    elif style == "bun":
        hp_ = smooth([(-rx * 1.0, -ry * 0.1), (-rx * 0.95, -ry * 0.75), (0, -ry * 1.12), (rx * 0.95, -ry * 0.75), (rx * 1.0, -ry * 0.1),
                      (rx * 0.75, -ry * 0.5), (fx + rx * 0.05, -ry * 0.72), (-rx * 0.75, -ry * 0.5)], tension=0.45)
        sh.fill(canvas, hp_, hair)
        if px > 25:
            for k in range(5):
                a0 = -2.6 + k * 0.28
                canvas.drawPath(smooth([(math.cos(a0) * rx * 0.25, -ry * 0.98), (math.cos(a0) * rx * 0.6, -ry * 0.85), (math.cos(a0) * rx * 0.9, -ry * 0.5)], closed=False),
                                paint(sh.c(shade(hair, 0.25)), 0.35, stroke=ry * 0.02))
    elif style == "bob":
        hp_ = smooth([(-rx * 1.05, ry * 0.2), (-rx * 1.0, -ry * 0.8), (0, -ry * 1.12), (rx * 1.0, -ry * 0.8), (rx * 1.05, ry * 0.2),
                      (rx * 0.85, ry * 0.15), (rx * 0.8, -ry * 0.38), (fx, -ry * 0.42), (-rx * 0.8, -ry * 0.38), (-rx * 0.85, ry * 0.15)], tension=0.4)
        sh.fill(canvas, hp_, hair)
    if K.get("band"):
        canvas.drawPath(tapered([(-rx * 1.0, -ry * 0.45), (0, -ry * 0.58), (rx * 1.0, -ry * 0.45)], ry * 0.13), paint(sh.c(K["band"])))
    if K.get("hat"):
        sh.fill(canvas, ellipse(0, -ry * 0.72, rx * 1.55, ry * 0.16), K["hat"])
        sh.fill(canvas, smooth([(-rx * 0.85, -ry * 0.72), (-rx * 0.8, -ry * 1.3), (rx * 0.8, -ry * 1.3), (rx * 0.85, -ry * 0.72)], tension=0.3), K["hat"])
        canvas.drawPath(poly([(-rx * 0.84, -ry * 0.82), (rx * 0.84, -ry * 0.82), (rx * 0.84, -ry * 0.92), (-rx * 0.84, -ry * 0.92)]), paint(sh.c("#1b1a18")))
    if K.get("cap"):
        sh.fill(canvas, smooth([(-rx * 0.8, -ry * 0.85), (-rx * 0.6, -ry * 1.25), (rx * 0.6, -ry * 1.25), (rx * 0.8, -ry * 0.85)], tension=0.3), "#f4f3ee")
    canvas.restore()


def draw_hand(canvas, wr, hd, hum, sh, scale, side, opn=0.5):
    ang = math.atan2(hd[1] - wr[1], hd[0] - wr[0])
    ca, sa = math.cos(ang), math.sin(ang)
    def L(u, v):  # local hand frame: u along forearm, v sideways
        return (wr[0] + ca * u - sa * v, wr[1] + sa * u + ca * v)
    sgn = 1 if side == "R" else -1
    palm = smooth([L(0.0, -0.016), L(0.035, -0.02), L(0.075 + 0.01 * opn, -0.012), L(0.08, 0.008), L(0.04, 0.02), L(0.0, 0.016)],
                  tension=0.45)
    sh.fill(canvas, palm, hum.skin, shade_k=0.6)
    canvas.drawPath(tapered([L(0.012, sgn * 0.016), L(0.035, sgn * (0.03 + 0.012 * opn)), L(0.05, sgn * (0.032 + 0.014 * opn))], 0.012, 0.009),
                    paint(sh.c(shade(hum.skin, -0.05))))
    if scale > 700:
        for fi in range(4):
            v = -0.012 + fi * 0.008
            canvas.drawPath(tapered([L(0.05, v), L(0.075 + 0.025 * opn - 0.004 * abs(fi - 1.5), v * (1 + opn * 0.6))], 0.0075, 0.0065),
                            paint(sh.c(shade(hum.skin, -0.04 - 0.02 * fi))))
            canvas.drawLine(*L(0.05, v), *L(0.06, v), paint(sh.c(shade(hum.skin, -0.3)), 0.4, stroke=0.0015))


# --------------------------------------------------------------------------- #
# Human motion helpers (pathological movement, never comedic)
# --------------------------------------------------------------------------- #
def idle_pose(t, seed=0, amt=1.0):
    return dict(sway=0.012 * amt * math.sin(t * 1.3 + seed), head_tilt=0.03 * vnoise1(t, seed, 0.4),
                turn=0.25 * vnoise1(t, seed + 3, 0.25), blink=blink(t, seed),
                armL=(0.1 + 0.02 * math.sin(t * 1.1 + seed), -0.08), armR=(-0.1 - 0.02 * math.sin(t * 1.2 + seed), 0.08))


def blink(t, seed=0, period=3.1):
    ph = (t + seed * 0.77) % period
    return clamp(1 - abs(ph - 0.08) / 0.08) if ph < 0.16 else 0.0


def ataxic(t, sev, seed=0, acc=0.0):
    """Sway + tremor + jerks: the 'wrong dance'. sev 0..1, acc = beat accent envelope."""
    return dict(
        sway=sev * (0.09 * vnoise1(t, seed, 0.9) + 0.03 * math.sin(t * 2.7 + seed)) + 0.05 * acc * sev,
        head_tilt=sev * (0.16 * vnoise1(t, seed + 5, 1.6) + tremor(t, 0.025, seed, 5.5)) - 0.12 * acc * sev,
        armL=(0.25 * sev + 0.12 + tremor(t, 0.10 * sev, seed + 1, 8.5), -0.5 * sev + tremor(t, 0.18 * sev, seed + 2, 9.3) - 0.3 * acc * sev),
        armR=(-0.25 * sev - 0.12 + tremor(t, 0.10 * sev, seed + 3, 8.1), 0.5 * sev + tremor(t, 0.18 * sev, seed + 4, 9.7) + 0.3 * acc * sev),
        legL=(0.06 + 0.1 * sev * vnoise1(t, seed + 6, 1.2), 0.15 * sev * max(0, vnoise1(t, seed + 7, 1.5))),
        legR=(-0.06 + 0.1 * sev * vnoise1(t, seed + 8, 1.2), -0.15 * sev * max(0, vnoise1(t, seed + 9, 1.4))),
        crouch=0.04 * sev * (1 + vnoise1(t, seed + 10, 0.8)),
    )


def walk_pose(t, speed=1.0, seed=0, stagger=0.0):
    ph = t * 2 * math.pi * 1.1 * speed + seed
    s = math.sin(ph)
    st = stagger * vnoise1(t, seed, 1.4)
    return dict(legL=(0.22 * s + st * 0.2, max(0, -s) * 0.35), legR=(-0.22 * s + st * 0.2, -max(0, s) * 0.35),
                armL=(0.1 - 0.18 * s, -0.12), armR=(-0.1 - 0.18 * s, 0.12), crouch=0.012 * abs(math.cos(ph)) + 0.05 * stagger,
                sway=0.02 * math.cos(ph) + 0.12 * st, head_tilt=0.05 * st)


# --------------------------------------------------------------------------- #
# CAT (side view)
# --------------------------------------------------------------------------- #
CAT_COATS = {
    "tabby": dict(base="#8a7f72", dark="#3e3832", belly="#cfc6b8", stripes=True),
    "gray": dict(base="#7c8089", dark="#3b3e45", belly="#b9bcc2", stripes=False),
    "black": dict(base="#24221f", dark="#0e0d0c", belly="#3a3733", stripes=False),
    "calico": dict(base="#e3dccf", dark="#3a2f27", belly="#f1ece2", patches=["#c27a3d", "#2a2420"]),
    "ginger": dict(base="#b77a45", dark="#6a3d1f", belly="#e6c9a5", stripes=True),
}


def cat_pose():
    return dict(pitch=0.0, roll=0.0, crouch=0.0, head=(0.0, 0.0), head_yaw=0.0, legs=(0.0, 0.0, 0.0, 0.0),
                knees=(0.0, 0.0, 0.0, 0.0), tail=(0.6, 0.4), spin=0.0, mouth=0.0, eye=1.0, sit=0.0, lie=0.0,
                ears=0.0)


def draw_cat(canvas, x, y, scale, coat="tabby", pose=None, sh: Shader = None, facing=1, seed=0, eyeshine=0.0):
    """x,y = ground point under the body centre. scale = px per body length (nose->tail root)."""
    P = cat_pose()
    if pose:
        P.update(pose)
    sh = sh or Shader()
    C = CAT_COATS[coat]
    canvas.save()
    canvas.translate(x, y)
    sx = facing * (0.25 + 0.75 * abs(math.cos(P["spin"]))) * (1 if math.cos(P["spin"]) >= 0 else -1)
    canvas.scale(scale * sx, scale)
    # lying on side: rotate around ground contact
    if P["lie"]:
        canvas.translate(0, 0)
        canvas.rotate(-math.degrees(P["lie"]) * 1.0)
    canvas.rotate(math.degrees(P["pitch"]))
    sit = P["sit"]
    by = -0.42 + P["crouch"] + 0.12 * sit
    roll = P["roll"]
    # body anchor points
    chest = (0.25, by - 0.02 - 0.12 * sit)
    rump = (-0.26, by + 0.02 + 0.1 * sit)
    sho = (0.22, by + 0.02 - 0.08 * sit)
    hipj = (-0.24, by + 0.04 + 0.12 * sit)
    # legs (far pair first, darker)
    lp, kn = P["legs"], P["knees"]
    def front_leg(base, a, k, w):
        k1 = add(base, (math.sin(a) * 0.2, 0.2 * math.cos(a)))
        p1 = add(k1, (math.sin(a + k) * 0.21, 0.21 * math.cos(a + k)))
        return [base, k1, p1], w
    def hind_leg(base, a, k, w):
        k1 = add(base, (math.sin(a + 0.5) * 0.17, 0.17 * math.cos(a + 0.5)))
        h1 = add(k1, (math.sin(a - 0.8 + k) * 0.15, 0.15 * math.cos(a - 0.8 + k)))
        p1 = add(h1, (math.sin(a + 0.2) * 0.13, 0.13 * math.cos(a + 0.2)))
        return [base, k1, h1, p1], w
    groundy = 0.0
    far = [front_leg(add(sho, (-0.03, 0)), lp[1], kn[1], 0.075), hind_leg(add(hipj, (0.02, 0)), lp[3], kn[3], 0.085)]
    near = [front_leg(sho, lp[0], kn[0], 0.08), hind_leg(hipj, lp[2], kn[2], 0.095)]
    if sit > 0.5:
        near[1] = ([hipj, add(hipj, (0.12, 0.08 - by * 0.0)), add(hipj, (0.16, -by - 0.02))], 0.13)
    for pts, w in far:
        canvas.drawPath(tapered(pts, w, w * 0.55), paint(sh.c(shade(C["base"], -0.35))))
        canvas.drawPath(ellipse(pts[-1][0] + 0.02, pts[-1][1], 0.04, 0.022), paint(sh.c(shade(C["base"], -0.3))))
    # tail
    t0, t1 = P["tail"]
    tb = add(rump, (-0.02, -0.05))
    tail = [tb]
    for i in range(1, 9):
        u = i / 8
        a = -1.9 + t0 * u * 2.2 + t1 * math.sin(u * 3.0)
        tail.append(add(tail[-1], (math.cos(a) * 0.075, math.sin(a) * 0.075)))
    tp = tapered(tail, 0.07, 0.04)
    sh.fill(canvas, tp, C["base"])
    if C.get("stripes"):
        for i in range(2, 8, 2):
            canvas.drawCircle(*tail[i], 0.03, paint(sh.c(C["dark"]), 0.6))
    # body
    body = smooth([chest, add(chest, (0.08, 0.1)), add(sho, (0.02, 0.18)), (0.0, by + 0.15 - roll * 0.03),
                   add(hipj, (-0.02, 0.16)), add(rump, (-0.07, 0.03)), add(rump, (-0.02, -0.11)), (0.0, by - 0.14 + 0.03 * sit),
                   add(chest, (-0.05, -0.12))], tension=0.5)
    sh.fill(canvas, body, C["base"])
    canvas.save(); canvas.clipPath(body, doAntiAlias=True)
    canvas.drawPath(ellipse(0.0, by + 0.17, 0.32, 0.08), paint(sh.c(C["belly"]), 0.75, blur=scale * 0.02))
    if C.get("stripes"):
        for i in range(7):
            sxp = -0.26 + i * 0.075
            canvas.drawPath(tapered([(sxp, by - 0.15), (sxp + 0.03, by - 0.02), (sxp + 0.01, by + 0.08)], 0.028, 0.006),
                            paint(sh.c(C["dark"]), 0.55))
    if C.get("patches"):
        canvas.drawPath(blob(-0.12, by - 0.07, 0.12, 0.07, 0.3, 10, seed), paint(sh.c(C["patches"][0]), 0.9))
        canvas.drawPath(blob(0.1, by - 0.09, 0.08, 0.05, 0.3, 10, seed + 1), paint(sh.c(C["patches"][1]), 0.9))
    canvas.restore()
    for pts, w in near:
        lg = tapered(pts, w, w * 0.55)
        sh.fill(canvas, lg, C["base"], shade_k=0.8)
        canvas.drawPath(ellipse(pts[-1][0] + 0.025, pts[-1][1] - 0.005, 0.045, 0.024), paint(sh.c(shade(C["belly"], -0.1))))
    # head
    hx, hy = P["head"]
    hc = add(chest, (0.13 + hx, -0.13 + hy - 0.05 * sit))
    yaw = P["head_yaw"]
    draw_cat_head(canvas, hc, 0.13, P, C, sh, scale, yaw, eyeshine)
    canvas.restore()


def draw_cat_head(canvas, hc, r, P, C, sh, scale, yaw=0.0, eyeshine=0.0):
    canvas.save()
    canvas.translate(*hc)
    canvas.rotate(math.degrees(P["head"][1] * 1.5 if False else 0) + math.degrees(P.get("head_rot", 0.0)))
    ea = P["ears"]
    # ears
    for e, (ex, k) in enumerate(((-0.05 - 0.04 * yaw, 0.85), (0.06 + 0.02 * yaw, 1.0))):
        tip = (ex + 0.02 - 0.05 * ea, -r * 1.75 + 0.05 * ea)
        ear = poly([(ex - 0.06, -r * 0.6), tip, (ex + 0.06, -r * 0.75)])
        sh.fill(canvas, ear, C["base"] if e else shade(C["base"], -0.2))
        canvas.drawPath(poly([(ex - 0.03, -r * 0.7), (tip[0], tip[1] + 0.04), (ex + 0.035, -r * 0.8)]), paint(sh.c("#8c6a62"), 0.6))
    head = smooth([(-r * 0.95, -r * 0.1), (-r * 0.6, -r * 0.85), (r * 0.4, -r * 0.9), (r * 1.0, -r * 0.3), (r * 1.35, r * 0.15),
                   (r * 1.15, r * 0.55), (r * 0.3, r * 0.8), (-r * 0.7, r * 0.6)], tension=0.5)
    sh.fill(canvas, head, C["base"])
    if C.get("stripes"):
        for k in range(3):
            canvas.drawPath(tapered([(-r * 0.2 + k * r * 0.25, -r * 0.85), (-r * 0.1 + k * r * 0.22, -r * 0.45)], r * 0.12, r * 0.03),
                            paint(sh.c(C["dark"]), 0.55))
    # muzzle
    canvas.drawPath(ellipse(r * 1.0, r * 0.3, r * 0.42, r * 0.32), paint(sh.c(C["belly"]), 0.65, blur=scale * 0.01))
    canvas.drawPath(poly([(r * 1.3, r * 0.05), (r * 1.42, r * 0.12), (r * 1.3, r * 0.22)]), paint("#4a2c2c"))
    if P["mouth"] > 0.05:
        canvas.drawPath(smooth([(r * 1.25, r * 0.45), (r * 0.9, r * 0.55 + r * 0.35 * P["mouth"]), (r * 0.7, r * 0.5)]), paint("#3a1616"))
    # eye
    eo = P["eye"]
    ex, ey = r * 0.62, -r * 0.18
    if eo > 0.05:
        ep = smooth([(ex - r * 0.25, ey), (ex, ey - r * 0.2 * eo), (ex + r * 0.25, ey - r * 0.02), (ex, ey + r * 0.16 * eo)], tension=0.5)
        canvas.drawPath(ep, paint(sh.c("#c9b84a")))
        canvas.drawPath(ep, paint(shader=radial((ex, ey), r * 0.3, ["#e8de86", "#a89a2c"])))
        pw = r * (0.05 + 0.13 * P.get("pupil", 0.2))
        canvas.drawPath(ellipse(ex + r * 0.04, ey, pw, r * 0.17 * eo), paint("#090807"))
        canvas.drawCircle(ex - r * 0.06, ey - r * 0.07, r * 0.045, paint("#ffffff", 0.9))
        if eyeshine > 0:
            canvas.drawCircle(ex, ey, r * 0.5, paint("#e9f3c8", 0.35 * eyeshine, blur=scale * 0.03))
        canvas.drawPath(ep, paint("#15110d", 1, stroke=r * 0.06))
    else:
        canvas.drawLine(ex - r * 0.22, ey, ex + r * 0.22, ey + r * 0.03, paint("#15110d", 1, stroke=r * 0.06))
    # whiskers
    for k in range(3):
        canvas.drawPath(smooth([(r * 1.1, r * 0.35 + k * r * 0.07), (r * 1.6, r * 0.2 + k * r * 0.18), (r * 2.0, r * 0.25 + k * r * 0.3)], closed=False),
                        paint("#e9e5dc", 0.55, stroke=r * 0.018))
    canvas.restore()


def cat_walk(t, speed=1.0, seed=0, ataxia=0.0, acc=0.0):
    """Gait with optional ataxia: legs misplace, body rolls, head jerks on accents."""
    ph = t * 2 * math.pi * 1.6 * speed + seed
    a = 0.45
    jitter = ataxia * 0.35
    legs = (a * math.sin(ph) + jitter * vnoise1(t, seed, 3), a * math.sin(ph + math.pi) + jitter * vnoise1(t, seed + 1, 3),
            a * math.sin(ph + math.pi) + jitter * vnoise1(t, seed + 2, 3), a * math.sin(ph) + jitter * vnoise1(t, seed + 3, 3))
    knees = tuple(-0.5 * max(0, math.cos(ph + k * math.pi)) - 0.3 * ataxia * max(0, vnoise1(t, seed + 9 + k, 2.2)) for k in range(4))
    return dict(legs=legs, knees=knees, pitch=0.04 * math.sin(ph * 2) + ataxia * 0.12 * vnoise1(t, seed + 4, 1.3),
                crouch=0.02 * abs(math.sin(ph)) + ataxia * 0.08 * max(0, vnoise1(t, seed + 5, 1.1)),
                head=(0.02 * math.sin(ph) + 0.05 * acc, ataxia * 0.04 * vnoise1(t, seed + 6, 4) - 0.06 * acc),
                head_rot=ataxia * 0.35 * vnoise1(t, seed + 7, 2.5) - 0.55 * acc * ataxia,
                tail=(0.6 + 0.3 * math.sin(t * 2 + seed) + ataxia * 0.5 * vnoise1(t, seed + 8, 2), 0.4 + ataxia * 0.6 * vnoise1(t, seed + 11, 1.7)),
                ears=0.4 * ataxia + 0.5 * acc, pupil=0.3 + 0.6 * ataxia)


# --------------------------------------------------------------------------- #
# Cat face close-up (front view) for emotional shots
# --------------------------------------------------------------------------- #
def draw_cat_face(canvas, cx, cy, s, coat="tabby", sh: Shader = None, pupil=0.5, eye_open=1.0, tilt=0.0,
                  ears=0.0, look=(0.0, 0.0), tremble=(0.0, 0.0), shine=0.0, mouth=0.0):
    sh = sh or Shader()
    C = CAT_COATS[coat]
    canvas.save()
    canvas.translate(cx + tremble[0], cy + tremble[1])
    canvas.rotate(tilt)
    canvas.scale(s, s)
    # ears
    for sx in (-1, 1):
        tip = (sx * (0.62 + 0.15 * ears), -0.95 + 0.25 * ears)
        ear = smooth([(sx * 0.25, -0.55), tip, (sx * 0.8, -0.2)], tension=0.2)
        sh.fill(canvas, ear, C["base"])
        canvas.drawPath(smooth([(sx * 0.33, -0.5), (tip[0] * 0.92, tip[1] * 0.88), (sx * 0.7, -0.25)], tension=0.2), paint(sh.c("#8a6a63"), 0.7))
        for k in range(4):
            canvas.drawLine(sx * (0.45 + 0.04 * k), -0.45, tip[0] * 0.85, tip[1] * 0.85 + 0.05 * k, paint("#efe9df", 0.35, stroke=0.008))
    head = smooth([(0, -0.62), (0.55, -0.5), (0.85, -0.05), (0.75, 0.38), (0.35, 0.62), (0, 0.68), (-0.35, 0.62), (-0.75, 0.38),
                   (-0.85, -0.05), (-0.55, -0.5)], tension=0.55)
    sh.fill(canvas, head, C["base"])
    canvas.save(); canvas.clipPath(head, doAntiAlias=True)
    rng = np.random.default_rng(3)
    # fur strands
    for _ in range(420):
        a = rng.uniform(0, 2 * math.pi); rr = rng.uniform(0.05, 0.85)
        px, py = math.cos(a) * rr * 0.85, math.sin(a) * rr * 0.65
        d = (px * 0.08, py * 0.08 + 0.02)
        canvas.drawLine(px, py, px + d[0], py + d[1], paint(shade(C["base"], rng.uniform(-0.3, 0.3)), 0.35, stroke=0.007))
    if C.get("stripes"):
        for k in range(-2, 3):
            canvas.drawPath(tapered([(k * 0.1, -0.62), (k * 0.07, -0.32)], 0.06, 0.01), paint(sh.c(C["dark"]), 0.6))
        for sx in (-1, 1):
            for k in range(3):
                canvas.drawPath(tapered([(sx * 0.85, -0.1 + k * 0.12), (sx * 0.55, -0.05 + k * 0.1)], 0.045, 0.008), paint(sh.c(C["dark"]), 0.55))
    canvas.drawPath(ellipse(0, 0.33, 0.42, 0.3), paint(sh.c(C["belly"]), 0.75, blur=s * 0.04))
    canvas.restore()
    # eyes
    for sx in (-1, 1):
        ex, ey = sx * 0.33, -0.1
        eh = 0.17 * eye_open
        ep = smooth([(ex - sx * 0.2, ey + 0.02), (ex, ey - eh), (ex + sx * 0.19, ey - 0.03), (ex, ey + eh * 0.9)], tension=0.55)
        canvas.drawPath(ep, paint(shader=radial((ex, ey), 0.22, ["#efe58e", "#b8a838", "#6f6a24"], [0, 0.7, 1])))
        canvas.save(); canvas.clipPath(ep, doAntiAlias=True)
        pw = 0.025 + 0.13 * pupil
        canvas.drawPath(ellipse(ex + look[0] * 0.05, ey + look[1] * 0.04, pw, 0.17), paint("#060505"))
        canvas.drawCircle(ex - 0.06, ey - 0.06, 0.03, paint("#ffffff", 0.95))
        canvas.drawCircle(ex + 0.05, ey + 0.05, 0.012, paint("#ffffff", 0.6))
        if shine:
            canvas.drawCircle(ex, ey, 0.2, paint("#dfe8ee", 0.25 * shine, blur=s * 0.04))
        canvas.restore()
        canvas.drawPath(ep, paint("#120e0a", 1, stroke=0.022))
    # nose + mouth
    canvas.drawPath(smooth([(-0.07, 0.17), (0.07, 0.17), (0.0, 0.25)], tension=0.3), paint("#7a4a48"))
    canvas.drawPath(smooth([(0, 0.25), (0, 0.32), (-0.1, 0.36 + mouth * 0.1)], closed=False), paint("#2a1a18", stroke=0.016))
    canvas.drawPath(smooth([(0, 0.32), (0.1, 0.36 + mouth * 0.1)], closed=False), paint("#2a1a18", stroke=0.016))
    if mouth > 0.1:
        canvas.drawPath(ellipse(0, 0.4, 0.07, 0.05 * mouth * 2), paint("#3a1414"))
    for sx in (-1, 1):
        for k in range(4):
            canvas.drawPath(smooth([(sx * 0.18, 0.3 + k * 0.03), (sx * 0.6, 0.22 + k * 0.08), (sx * 1.05, 0.2 + k * 0.15)], closed=False),
                            paint("#f2eee6", 0.6, stroke=0.007))
    canvas.restore()
