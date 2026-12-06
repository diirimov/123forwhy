"""V2 character renderer: anatomical limb silhouettes (seamless joints), cel shading + rim light,
illustrated faces (blink, eye tracking, expressions), layered medieval costumes with secondary motion,
detachable pieces and the flesh->skeleton transformation."""
import math
from core import *
from core import _hash
import rig2
from rig2 import solve
import rig as oldrig
import skel

LIGHT = dict(dx=-0.55, dy=-0.85, rim='#c8d6ff', rim_a=0.55, shade='#000000', shade_a=0.28, warm=0.0)


def set_light(dx=-0.55, dy=-0.85, rim='#c8d6ff', rim_a=0.55, shade_a=0.28):
    LIGHT.update(dx=dx, dy=dy, rim=rim, rim_a=rim_a, shade_a=shade_a)


class Ctx:
    """per-draw context: outline width in local units and frame"""
    def __init__(self, frame, scale):
        self.frame = frame
        self.ow = clamp(3.6 / max(scale, 0.05), 2.0, 14.0)
        self.scale = scale


# ------------------------------------------------------------------ shape helpers
def seg_shape(a, b, widths):
    """smooth tapered limb segment from a to b; widths sampled evenly along the segment (half-widths)."""
    d = ang(a, b)
    L = dist(a, b) + 1e-6
    ux, uy = math.cos(d), math.sin(d)
    nx, ny = -uy, ux
    n = len(widths)
    left, right = [], []
    for i, w in enumerate(widths):
        u = i / (n - 1)
        px, py = a[0] + ux * L * u, a[1] + uy * L * u
        left.append((px + nx * w, py + ny * w))
        right.append((px - nx * w, py - ny * w))
    p = skia.Path()
    p.moveTo(*left[0])
    pts = left
    for i in range(1, len(pts)):
        m = mid(pts[i - 1], pts[i])
        p.quadTo(pts[i - 1][0], pts[i - 1][1], m[0], m[1]) if i > 1 else p.lineTo(*m)
    p.lineTo(*left[-1])
    w1 = widths[-1]
    p.arcTo(skia.Rect.MakeLTRB(b[0] - w1, b[1] - w1, b[0] + w1, b[1] + w1), math.degrees(d) + 90, -180, False)
    pts = right[::-1]
    for i in range(1, len(pts)):
        m = mid(pts[i - 1], pts[i])
        p.quadTo(pts[i - 1][0], pts[i - 1][1], m[0], m[1]) if i > 1 else p.lineTo(*m)
    p.lineTo(*right[0])
    w0 = widths[0]
    p.arcTo(skia.Rect.MakeLTRB(a[0] - w0, a[1] - w0, a[0] + w0, a[1] + w0), math.degrees(d) - 90, -180, False)
    p.close()
    return p


def union(*ps):
    out = ps[0]
    for q in ps[1:]:
        r = skia.Op(out, q, skia.PathOp.kUnion_PathOp)
        if r is not None:
            out = r
    return out


def shaded(c, path, col, X, shade=1.0, rim=1.0, outline=True, alpha=1.0, light_k=None):
    """cel shading: core shadow on the side away from light, rim light on the lit edge."""
    if alpha <= 0.003:
        return
    if alpha < 0.999:
        c.saveLayerAlpha(None, int(alpha * 255))
    c.drawPath(path, fill(col))
    k = light_k or X.ow * 4.0
    dx, dy = LIGHT['dx'], LIGHT['dy']
    if shade > 0:
        q = skia.Path(path)
        q.offset(dx * k, dy * k)
        sh = skia.Op(path, q, skia.PathOp.kDifference_PathOp)
        if sh is not None:
            c.drawPath(sh, fill('#1a0f1c', LIGHT['shade_a'] * shade))
    if rim > 0 and LIGHT['rim_a'] > 0:
        q = skia.Path(path)
        q.offset(-dx * k * 0.35, -dy * k * 0.35)
        rm = skia.Op(path, q, skia.PathOp.kDifference_PathOp)
        if rm is not None:
            c.drawPath(rm, fill(LIGHT['rim'], LIGHT['rim_a'] * rim))
    if outline:
        c.drawPath(path, stroke(INK, X.ow))
    if alpha < 0.999:
        c.restore()


def limb(c, a, j, b, w, col, X, alpha=1.0, shade=1.0):
    """w = (w_root, w_mid1, w_joint, w_mid2, w_end) half-widths; seamless union of two segments"""
    s1 = seg_shape(a, j, [w[0], w[0] * 0.98 + w[1] * 0.02, w[1], (w[1] + w[2]) / 2, w[2]])
    s2 = seg_shape(j, b, [w[2], w[3], (w[3] + w[4]) / 2, w[4]])
    p = union(s1, s2)
    shaded(c, p, col, X, shade=shade, alpha=alpha)
    return p


# ------------------------------------------------------------------ hands & feet
def hand(c, wr, a, col, X, curl=0.35, s=1.0, grip=False, alpha=1.0):
    with Save(c):
        c.translate(*wr)
        c.rotate(math.degrees(a))
        palm = smooth_poly([(-4 * s, -12 * s), (24 * s, -15 * s), (36 * s, -9 * s), (38 * s, 9 * s), (24 * s, 14 * s),
                            (-4 * s, 11 * s)], True, 0.5)
        parts = [palm]
        for i, off in enumerate((-1.5, -0.5, 0.5, 1.5)):
            base = (34 * s, off * 6.5 * s)
            aa = off * 0.12
            pts = [base]
            ls = [15 * s, 11 * s, 8 * s] if i in (1, 2) else [12 * s, 9 * s, 7 * s]
            for k, sl in enumerate(ls):
                aa += curl * (0.9 if grip else 0.55)
                pts.append((pts[-1][0] + math.cos(aa) * sl, pts[-1][1] + math.sin(aa) * sl))
            parts.append(seg_shape(pts[0], pts[1], [3.9 * s, 3.8 * s, 3.6 * s]))
            parts.append(seg_shape(pts[1], pts[2], [3.6 * s, 3.4 * s]))
            parts.append(seg_shape(pts[2], pts[3], [3.3 * s, 3.0 * s]))
        th = [(8 * s, -10 * s)]
        aa = -1.0
        for sl in (13 * s, 10 * s):
            aa += 0.4 * curl
            th.append((th[-1][0] + math.cos(aa) * sl, th[-1][1] + math.sin(aa) * sl))
        parts.append(seg_shape(th[0], th[1], [5 * s, 4.4 * s]))
        parts.append(seg_shape(th[1], th[2], [4.2 * s, 3.6 * s]))
        shaded(c, union(*parts), col, X, 0.8, 0.5, alpha=alpha)


def shoe(c, ank, toe, col, X, pointy=0.3, alpha=1.0):
    d = ang(ank, toe)
    L = dist(ank, toe)
    with Save(c):
        c.translate(*ank)
        c.rotate(math.degrees(d))
        sp = smooth_poly([(-16, -14), (L * 0.5, -12), (L + 18 * pointy * 2, -2 - 6 * pointy), (L + 4, 10),
                          (L * 0.4, 14), (-14, 12)], True, 0.5)
        shaded(c, sp, col, X, 0.8, 0.6, alpha=alpha)


# ------------------------------------------------------------------ face
def face(c, hc, hang, S, ch, X, ex, yaw=0.0, t=0.0, alpha=1.0):
    """illustrated medieval face. ex: fear, joy, anger, sad, smug, surprise, mouth, trance, blink, lookx, looky"""
    skin = ch['skin']
    fear, joy, anger = ex.get('fear', 0), ex.get('joy', 0), ex.get('anger', 0)
    sad, smug, surp = ex.get('sad', 0), ex.get('smug', 0), ex.get('surprise', 0)
    mo, trance = ex.get('mouth', 0), ex.get('trance', 0)
    bl = clamp(ex.get('blink', 0))
    lx, ly = ex.get('lookx', 0), ex.get('looky', 0)
    fx = yaw * 0.22 * S
    kw = 1 - 0.3 * abs(yaw)
    F = ch.get('face', {})
    jaw_w = F.get('jaw', 0.27)
    chin = F.get('chin', 0.47)
    if alpha < 0.999:
        c.saveLayerAlpha(None, int(alpha * 255))
    with Save(c):
        c.translate(*hc)
        c.rotate(math.degrees(hang))
        # ears
        for s in (-1, 1):
            if s * yaw > 0.6:
                continue
            ex_ = s * 0.36 * S * kw + fx * 0.15
            ep = smooth_poly([(ex_, -0.08 * S), (ex_ + s * 0.07 * S, -0.03 * S), (ex_ + s * 0.06 * S, 0.1 * S),
                              (ex_, 0.12 * S)], True, 0.5)
            shaded(c, ep, skin, X, 0.6, 0.3)
        # head shape
        def side(s):
            sq = kw * (1 - 0.15 * max(0, s * yaw))
            return [(s * 0.34 * S * sq, -0.28 * S), (s * 0.37 * S * sq, 0.0), (s * 0.33 * S * sq, 0.16 * S),
                    (s * jaw_w * S * sq, 0.33 * S), (s * 0.12 * S * sq + fx * 0.4, chin * S * 0.96)]
        pts = [(fx * 0.2, -0.52 * S)] + side(1) + [(fx * 0.55, chin * S)] + side(-1)[::-1]
        hd = smooth_poly(pts, True, 0.55)
        shaded(c, hd, skin, X, 1.0, 0.6, light_k=0.09 * S)
        with Save(c):
            c.clipPath(hd, doAntiAlias=True)
            # cheeks & nose warmth
            for s in (-1, 1):
                c.drawPath(ellipse(s * 0.2 * S * kw + fx, 0.13 * S, 0.08 * S, 0.05 * S),
                           fill('#d0645a', 0.18 + 0.1 * joy, blur=0.03 * S))
            # age lines
            age = F.get('age', 0)
            if age > 0:
                for k in range(3):
                    yy = -0.32 * S + k * 0.045 * S - fear * 0.02 * S
                    lp_ = P()
                    lp_.moveTo(-0.16 * S + fx, yy)
                    lp_.quadTo(fx, yy - 0.02 * S, 0.16 * S + fx, yy)
                    c.drawPath(lp_, stroke(INK, X.ow * 0.35, 0.35 * age))
            # stubble
            if F.get('stubble'):
                c.drawPath(ellipse(fx * 0.6, 0.3 * S, 0.27 * S, 0.17 * S), fill('#3a2a22', 0.22, blur=0.02 * S))
        # eyes
        ew = 0.085 * S * (1 + 0.15 * surp + 0.12 * fear)
        eh = 0.05 * S * (1 + 0.6 * surp + 0.45 * fear - 0.3 * smug - 0.25 * trance)
        for s in (-1, 1):
            sq = 1 - 0.45 * max(0, s * yaw)
            ex_, ey_ = s * 0.145 * S * kw + fx, -0.04 * S
            w_ = ew * sq
            eye = smooth_poly([(ex_ - w_, ey_ + 0.005 * S), (ex_ - w_ * 0.3, ey_ - eh), (ex_ + w_ * 0.5, ey_ - eh * 0.9),
                               (ex_ + w_, ey_), (ex_ + w_ * 0.3, ey_ + eh * 0.75), (ex_ - w_ * 0.4, ey_ + eh * 0.7)],
                              True, 0.5) if s > 0 else smooth_poly(
                [(ex_ + w_, ey_ + 0.005 * S), (ex_ + w_ * 0.3, ey_ - eh), (ex_ - w_ * 0.5, ey_ - eh * 0.9),
                 (ex_ - w_, ey_), (ex_ - w_ * 0.3, ey_ + eh * 0.75), (ex_ + w_ * 0.4, ey_ + eh * 0.7)], True, 0.5)
            c.drawPath(eye, fill('#f4eee2'))
            with Save(c):
                c.clipPath(eye, doAntiAlias=True)
                ir = 0.036 * S * (1 - 0.25 * fear)
                ix = ex_ + clamp(lx, -1, 1) * w_ * 0.45 + yaw * w_ * 0.3
                iy = ey_ + clamp(ly, -1, 1) * eh * 0.4
                c.drawPath(ellipse(ix, iy, ir, ir), fill(ch.get('iris', '#4a3a2a')))
                c.drawPath(ellipse(ix, iy, ir * 0.5, ir * 0.5), fill('#0e0808'))
                c.drawPath(ellipse(ix - ir * 0.35, iy - ir * 0.4, ir * 0.28, ir * 0.28), fill('#ffffff', 0.9))
                # upper lid shadow
                c.drawPath(ellipse(ex_, ey_ - eh * 1.2, w_ * 1.3, eh * 0.7), fill('#000000', 0.12))
                # eyelid closing (blink / trance / smug)
                lid = clamp(bl + 0.35 * trance + 0.3 * smug + 0.25 * sad)
                if lid > 0.01:
                    c.drawRect(skia.Rect.MakeLTRB(ex_ - w_ * 1.2, ey_ - eh * 1.3, ex_ + w_ * 1.2,
                                                  ey_ - eh * 1.3 + (eh * 2.2) * lid), fill(skin))
                    c.drawLine(ex_ - w_, ey_ - eh * 1.3 + (eh * 2.2) * lid, ex_ + w_, ey_ - eh * 1.3 + (eh * 2.2) * lid,
                               stroke(INK, X.ow * 0.6))
            # upper lid line (thicker) + lash
            ul = P()
            if s > 0:
                ul.moveTo(ex_ - w_, ey_)
                ul.cubicTo(ex_ - w_ * 0.4, ey_ - eh * 1.25, ex_ + w_ * 0.5, ey_ - eh * 1.15, ex_ + w_ * 1.1, ey_ + 0.004 * S)
            else:
                ul.moveTo(ex_ + w_, ey_)
                ul.cubicTo(ex_ + w_ * 0.4, ey_ - eh * 1.25, ex_ - w_ * 0.5, ey_ - eh * 1.15, ex_ - w_ * 1.1, ey_ + 0.004 * S)
            c.drawPath(ul, stroke(INK, X.ow * 0.9))
            ll = P()
            ll.moveTo(ex_ - w_ * 0.8, ey_ + eh * 0.5)
            ll.quadTo(ex_, ey_ + eh * 1.05, ex_ + w_ * 0.8, ey_ + eh * 0.5)
            c.drawPath(ll, stroke('#5a3a30', X.ow * 0.35, 0.7))
            # brow: fear raises inner end; anger lowers inner end; sad tilts
            by = ey_ - eh - 0.05 * S - 0.03 * S * (surp + fear)
            inner = by + 0.035 * S * (anger + smug * 0.5) - 0.04 * S * (fear + sad)
            outer = by - 0.01 * S * anger + 0.015 * S * sad
            bp = P()
            bp.moveTo(ex_ - s * w_ * 1.05, inner if True else by)
            bp.quadTo(ex_, by - 0.025 * S, ex_ + s * w_ * 1.2, outer)
            c.drawPath(bp, stroke(ch.get('brow', ch.get('hair', '#3a2a1a')), X.ow * F.get('brow_w', 1.6)))
            c.drawPath(bp, stroke(INK, X.ow * 0.45, 0.6))
        # nose
        nt = F.get('nose', 'straight')
        nx_ = fx * 1.35
        np_ = P()
        if nt == 'hook':
            np_.moveTo(nx_ - 0.01 * S, -0.02 * S)
            np_.cubicTo(nx_ + 0.07 * S, 0.02 * S, nx_ + 0.08 * S, 0.15 * S, nx_ + 0.02 * S, 0.18 * S)
        elif nt == 'broad':
            np_.moveTo(nx_ - 0.015 * S, 0.0)
            np_.quadTo(nx_ + 0.03 * S, 0.12 * S, nx_ + 0.06 * S, 0.15 * S)
        else:
            np_.moveTo(nx_ - 0.005 * S, -0.02 * S)
            np_.quadTo(nx_ + 0.035 * S, 0.1 * S, nx_ + 0.035 * S, 0.15 * S)
        c.drawPath(np_, stroke(INK, X.ow * 0.6))
        nw = 0.06 * S * (1.3 if nt == 'broad' else 1.0)
        nb = P()
        nb.moveTo(nx_ - nw, 0.15 * S)
        nb.quadTo(nx_ - nw * 0.3, 0.2 * S, nx_ + nw * 0.4, 0.17 * S)
        c.drawPath(nb, stroke(INK, X.ow * 0.55))
        c.drawPath(ellipse(nx_ + 0.01 * S, 0.2 * S, 0.05 * S, 0.012 * S), fill('#000000', 0.15))
        # mouth
        my = 0.29 * S
        mw = 0.1 * S * (1 + 0.25 * joy + 0.15 * fear)
        mx = fx * 0.9
        o = clamp(mo + surp * 0.6 + fear * 0.25)
        curve = 0.035 * S * (joy + smug * 0.6 - sad - fear * 0.6 - anger * 0.5)
        if o > 0.12:
            top = my - 0.012 * S + curve * 0.2
            bot = my + 0.02 * S + o * 0.09 * S
            mp = smooth_poly([(mx - mw, my - curve * 0.6), (mx, top), (mx + mw, my - curve * 0.6), (mx, bot)], True, 0.6)
            c.drawPath(mp, fill('#3a1216'))
            with Save(c):
                c.clipPath(mp, doAntiAlias=True)
                c.drawRect(skia.Rect.MakeLTRB(mx - mw, top - 0.02 * S, mx + mw, top + 0.025 * S), fill('#efe8da'))
                if fear > 0.3 or anger > 0.3:
                    c.drawRect(skia.Rect.MakeLTRB(mx - mw, bot - 0.025 * S, mx + mw, bot + 0.02 * S), fill('#efe8da'))
                c.drawPath(ellipse(mx, bot, mw * 0.5, 0.02 * S), fill('#a04048', 0.8))
            c.drawPath(mp, stroke(INK, X.ow * 0.6))
        else:
            mp = P()
            mp.moveTo(mx - mw, my - curve * 0.8)
            mp.quadTo(mx, my + curve, mx + mw, my - curve * 0.8)
            c.drawPath(mp, stroke(INK, X.ow * 0.75))
            lip = P()
            lip.moveTo(mx - mw * 0.5, my + 0.03 * S)
            lip.quadTo(mx, my + 0.045 * S, mx + mw * 0.5, my + 0.03 * S)
            c.drawPath(lip, stroke('#7a3a34', X.ow * 0.4, 0.6))
        # facial hair
        bd = F.get('beard')
        hc_ = ch.get('hair', '#3a2a1a')
        bc = F.get('beard_col', hc_)
        if bd in ('full', 'long'):
            ln = 0.75 if bd == 'long' else 0.6
            bpth = smooth_poly([(-0.33 * S * kw + fx * 0.3, 0.05 * S), (-0.3 * S * kw + fx * 0.4, 0.3 * S),
                                (-0.16 * S + fx * 0.6, ln * S), (fx * 0.7, (ln + 0.06) * S), (0.16 * S + fx * 0.6, ln * S),
                                (0.3 * S * kw + fx * 0.4, 0.3 * S), (0.33 * S * kw + fx * 0.3, 0.05 * S),
                                (0.2 * S + fx, 0.25 * S), (mx + mw * 1.1, my + 0.03 * S), (mx, my + 0.05 * S + o * 0.09 * S),
                                (mx - mw * 1.1, my + 0.03 * S), (-0.2 * S + fx, 0.25 * S)], True, 0.45)
            shaded(c, bpth, bc, X, 0.8, 0.5)
            for k in range(9):
                xx = -0.2 * S + k * 0.05 * S + fx * 0.6
                c.drawLine(xx, 0.38 * S, xx + 0.01 * S, (ln - 0.05) * S, stroke(INK, X.ow * 0.3, 0.4))
        if bd in ('full', 'long', 'mustache', 'goatee'):
            for s in (-1, 1):
                m = P()
                m.moveTo(mx, my - 0.05 * S)
                m.cubicTo(mx + s * 0.06 * S, my - 0.08 * S, mx + s * 0.13 * S, my - 0.05 * S,
                          mx + s * 0.17 * S, my + (0.0 if bd == 'mustache' else 0.03) * S)
                c.drawPath(m, stroke(INK, X.ow * 2.6))
                c.drawPath(m, stroke(bc, X.ow * 1.6))
        if bd == 'goatee':
            g = smooth_poly([(mx - 0.06 * S, my + 0.06 * S), (mx + 0.06 * S, my + 0.06 * S), (mx, chin * S + 0.08 * S)])
            shaded(c, g, bc, X, 0.5, 0.3)
        if F.get('double_chin'):
            dc = P()
            dc.moveTo(-0.12 * S + fx * 0.5, chin * S + 0.02 * S)
            dc.quadTo(fx * 0.6, chin * S + 0.07 * S, 0.12 * S + fx * 0.5, chin * S + 0.02 * S)
            c.drawPath(dc, stroke(INK, X.ow * 0.5, 0.6))
    if alpha < 0.999:
        c.restore()


# ------------------------------------------------------------------ hair & headwear
def hair_back(c, hc, hang, S, ch, X, yaw):
    st = ch.get('hairstyle')
    if st in (None, 'bald') or ch.get('hat') in ('kerchief', 'hood'):
        return
    hcol = ch.get('hair', '#3a2a1a')
    with Save(c):
        c.translate(*hc)
        c.rotate(math.degrees(hang))
        if st in ('long', 'bob', 'woman'):
            ln = {'long': 0.55, 'bob': 0.32, 'woman': 0.7}[st]
            hp = smooth_poly([(-0.42 * S, -0.1 * S), (-0.38 * S, -0.5 * S), (0, -0.62 * S), (0.38 * S, -0.5 * S),
                              (0.42 * S, -0.1 * S), (0.4 * S, ln * S), (-0.4 * S, ln * S)], True, 0.5)
            shaded(c, hp, hcol, X, 0.9, 0.4)


def hair_front(c, hc, hang, S, ch, X, yaw, t):
    st = ch.get('hairstyle')
    hcol = ch.get('hair', '#3a2a1a')
    fx = yaw * 0.15 * S
    with Save(c):
        c.translate(*hc)
        c.rotate(math.degrees(hang))
        if st == 'tonsure':
            for s in (-1, 1):
                hp = smooth_poly([(s * 0.38 * S, 0.05 * S), (s * 0.4 * S, -0.25 * S), (s * 0.22 * S, -0.42 * S),
                                  (s * 0.25 * S, -0.3 * S), (s * 0.3 * S, -0.05 * S)], True, 0.5)
                shaded(c, hp, hcol, X, 0.6, 0.4)
            c.drawPath(ellipse(fx * 0.3, -0.44 * S, 0.22 * S, 0.08 * S), fill('#f0c8a8', 0.5))
        elif st in ('short', 'long', 'bob', 'curly'):
            fr = smooth_poly([(-0.4 * S, -0.05 * S), (-0.38 * S, -0.42 * S), (-0.1 * S, -0.6 * S), (0.2 * S, -0.58 * S),
                              (0.4 * S, -0.4 * S), (0.4 * S, -0.05 * S), (0.33 * S, -0.25 * S), (0.1 * S + fx, -0.36 * S),
                              (-0.15 * S + fx, -0.32 * S), (-0.33 * S, -0.22 * S)], True, 0.45)
            shaded(c, fr, hcol, X, 0.9, 0.5)
            for k in range(6):
                q = P()
                q.moveTo(-0.25 * S + k * 0.1 * S, -0.52 * S)
                q.quadTo(-0.2 * S + k * 0.1 * S, -0.42 * S, -0.22 * S + k * 0.1 * S + fx * 0.5, -0.33 * S)
                c.drawPath(q, stroke(INK, X.ow * 0.35, 0.45))
        elif st == 'woman':
            pass


def headwear(c, hc, hang, S, ch, X, yaw, t, sway=0.0, alpha=1.0, off=None):
    hw = ch.get('hat')
    if not hw or alpha <= 0:
        return
    col = ch.get('hatc', '#5a1a24')
    fx = yaw * 0.12 * S
    with Save(c):
        if off is not None:
            c.translate(off[0], off[1])
            c.rotate(math.degrees(off[2]), hc[0], hc[1] - 0.4 * S)
        c.translate(*hc)
        c.rotate(math.degrees(hang))
        if alpha < 0.999:
            c.saveLayerAlpha(None, int(alpha * 255))
        if hw == 'chaperon':
            tail = P()
            tail.moveTo(0.35 * S, -0.45 * S)
            tail.cubicTo(0.75 * S - sway * 0.3 * S, -0.3 * S, 0.7 * S - sway * 0.5 * S, 0.25 * S,
                         0.5 * S - sway * 0.6 * S, 0.62 * S)
            c.drawPath(tail, stroke(INK, 0.17 * S + X.ow * 2))
            c.drawPath(tail, stroke(col, 0.17 * S))
            cp = smooth_poly([(-0.46 * S, -0.2 * S), (-0.44 * S, -0.55 * S), (-0.1 * S, -0.78 * S), (0.3 * S, -0.72 * S),
                              (0.5 * S, -0.5 * S), (0.48 * S, -0.2 * S), (0.2 * S, -0.3 * S), (-0.2 * S, -0.3 * S)], True, 0.5)
            shaded(c, cp, col, X, 1, 0.5)
            roll = smooth_poly([(-0.5 * S, -0.3 * S), (0.5 * S, -0.3 * S), (0.48 * S, -0.16 * S), (-0.48 * S, -0.16 * S)], True, 0.5)
            shaded(c, roll, tohex(col, '#000000', 0.25), X, 0.8, 0.5)
        elif hw == 'straw':
            br = ellipse(fx * 0.3, -0.38 * S, 0.68 * S, 0.14 * S)
            shaded(c, br, '#cfa956', X, 0.6, 0.5)
            cr = smooth_poly([(-0.32 * S, -0.4 * S), (-0.27 * S, -0.7 * S), (0.27 * S, -0.72 * S), (0.32 * S, -0.4 * S)], True, 0.5)
            shaded(c, cr, '#c39a46', X, 0.8, 0.5)
            for k in range(11):
                c.drawLine(-0.6 * S + k * 0.12 * S, -0.4 * S, -0.55 * S + k * 0.115 * S, -0.3 * S,
                           stroke('#8a6a28', X.ow * 0.35, 0.8))
            c.drawRect(skia.Rect.MakeXYWH(-0.3 * S, -0.5 * S, 0.6 * S, 0.07 * S), fill('#6a2a1a'))
        elif hw == 'kettle':  # guard's kettle helmet
            br = ellipse(0, -0.34 * S, 0.62 * S, 0.12 * S)
            shaded(c, br, '#8a939e', X, 0.6, 0.8)
            dm = smooth_poly([(-0.4 * S, -0.36 * S), (-0.34 * S, -0.68 * S), (0, -0.8 * S), (0.34 * S, -0.68 * S),
                              (0.4 * S, -0.36 * S)], True, 0.5)
            shaded(c, dm, '#9aa3ae', X, 0.8, 0.9)
        elif hw == 'beret':
            br = smooth_poly([(-0.45 * S, -0.3 * S), (-0.36 * S, -0.62 * S), (0.2 * S, -0.7 * S), (0.55 * S, -0.45 * S),
                              (0.35 * S, -0.3 * S)], True, 0.5)
            shaded(c, br, col, X, 0.9, 0.5)
        elif hw == 'kerchief':
            kp = smooth_poly([(-0.44 * S, 0.1 * S), (-0.42 * S, -0.4 * S), (0, -0.6 * S), (0.42 * S, -0.4 * S),
                              (0.44 * S, 0.1 * S), (0.36 * S, -0.2 * S), (0, -0.4 * S), (-0.36 * S, -0.2 * S)], True, 0.5)
            shaded(c, kp, col, X, 0.8, 0.5)
            knot = smooth_poly([(0.3 * S, 0.0), (0.55 * S - sway * 0.2 * S, 0.25 * S), (0.42 * S, 0.3 * S)], True, 0.4)
            shaded(c, knot, col, X, 0.8, 0.4)
        elif hw == 'hood':
            hd = smooth_poly([(-0.52 * S, 0.6 * S), (-0.54 * S, -0.3 * S), (0, -0.72 * S), (0.54 * S, -0.3 * S),
                              (0.52 * S, 0.6 * S), (0.36 * S, 0.12 * S), (0.33 * S, -0.34 * S), (0, -0.5 * S),
                              (-0.33 * S, -0.34 * S), (-0.36 * S, 0.12 * S)], True, 0.5)
            shaded(c, hd, col, X, 0.9, 0.5)
        elif hw == 'crown':
            skel.draw_crown(c, (0, -0.5 * S), 0.0, 0.0052 * S, X.frame)
        if alpha < 0.999:
            c.restore()


# ------------------------------------------------------------------ garments
def robe_path(J, b, length, flare, sway, belly=0.0, top='shoulder'):
    shL, shR, hipL, hipR = J['shL'], J['shR'], J['hipL'], J['hipR']

    def hemp(hip, knee, ank, u):
        return mid(hip, knee, u * 2) if u <= 0.5 else mid(knee, ank, (u - 0.5) * 2)
    hL = hemp(hipL, J['kneeL'], J['ankL'], length)
    hR = hemp(hipR, J['kneeR'], J['ankR'], length)
    fl = (20 + 70 * length) * flare
    wL = mid(shL, hipL, 0.62)
    wR = mid(shR, hipR, 0.62)
    hy = max(hL[1], hR[1])
    cx = mid(hL, hR)[0]
    pts = []
    if top == 'shoulder':
        pts += [add(shL, (4, -10)), add(J['neck'], (0, -2)), add(shR, (-4, -10)), add(shR, (12, 38))]
    else:  # waist
        pts += [add(wL, (-6, 0)), add(wR, (6, 0))]
    pts += [add(wR, (belly * 0.8 + 4, 0)), add(hipR, (belly * 0.35 + 16, 14)),
            (hR[0] + fl + sway, hR[1] + 6), (cx + fl * 0.4 + sway * 1.1, hy + 16), (cx - fl * 0.4 + sway * 1.1, hy + 16),
            (hL[0] - fl + sway, hL[1] + 6), add(hipL, (-belly * 0.35 - 16, 14)), add(wL, (-belly * 0.8 - 4, 0))]
    if top == 'shoulder':
        pts += [add(shL, (-12, 38))]
    return smooth_poly(pts, True, 0.38), (hL, hR, hy)


def folds(c, J, hems, X, sway, col='#000000', n=5, a=0.22):
    hL, hR, hy = hems
    for k in range(n):
        u = (k + 0.5) / n
        top = mid(J['hipL'], J['hipR'], u)
        bot = (lerp(hL[0] - 40, hR[0] + 40, u) + sway, hy + 6)
        fp = P()
        fp.moveTo(top[0], top[1] - 30)
        fp.quadTo(lerp(top[0], bot[0], 0.5) + sway * 0.3, lerp(top[1], bot[1], 0.5), bot[0], bot[1])
        c.drawPath(fp, stroke(col, X.ow * 0.8, a))


# ------------------------------------------------------------------ CAST
def F_(**kw):
    return kw


CAST = {
    'king': dict(body=rig2.body(shw=104, hipw=60, belly=36, thigh=220, shin=215), skin='#e3b08e', hair='#d8d2c8',
                 hairstyle='long', iris='#3a5a7a',
                 face=F_(beard='long', beard_col='#e6e0d6', age=1.0, nose='straight', jaw=0.28, brow_w=2.0),
                 hose='#5a1420', shoe='#2a160e', robe=('#9c1a2a', 1.0, 1.1), trim='#f6f1e6', ermine=True,
                 sleeve='#9c1a2a', cape=('#7a1220', '#d9a93b'), chain=True, hat='crown'),
    'guard': dict(body=rig2.body(shw=104, hipw=54), skin='#d6a07c', hair='#4a3020', hairstyle='short', iris='#3a2a1a',
                  face=F_(beard='mustache', nose='broad', jaw=0.3, stubble=True), hose='#3a3a44', shoe='#2a1a10',
                  tunic=('#7a1f2b', 0.42), tabard=GOLD, sleeve='#5a5a66', hat='kettle'),
    'knight': dict(body=rig2.body(shw=112, hipw=56), skin='#dca782', hair='#6b3f22', hairstyle='short', iris='#2a5a3a',
                   face=F_(beard='goatee', nose='straight', jaw=0.31), hose='#5a4a3a', shoe='#3a2a1c',
                   tunic=('#c9b48a', 0.45), sleeve='#c9b48a', armor=True, tabard='#a0141f'),
    'merchant': dict(body=rig2.body(shw=104, hipw=70, belly=70, thigh=210, shin=205), skin='#efc09c', hair='#2a1a12',
                     hairstyle='short', iris='#3a2a1a',
                     face=F_(beard='mustache', nose='hook', double_chin=True, jaw=0.32, age=0.4),
                     hose='#5a1626', shoe='#1d120c', robe=('#2f6b45', 0.62, 1.0), trim='#7a4b2a', sleeve='#2f6b45',
                     hat='chaperon', hatc='#7a1f2b', purse=True, rings=True, chain=True),
    'priest': dict(body=rig2.body(shw=94, hipw=50, thigh=245, shin=240, torso=330), skin='#e4b392', hair='#9a948c',
                   hairstyle='tonsure', iris='#5a5a6a', face=F_(nose='straight', age=0.6, jaw=0.25),
                   hose='#2a2420', shoe='#1a1410', robe=('#26222a', 1.0, 0.9), sleeve='#26222a', surplice=True,
                   cross=True),
    'peasant': dict(body=rig2.body(shw=98, hipw=48), skin='#c98f68', hair='#5a3a1e', hairstyle='curly', iris='#3a2a1a',
                    face=F_(nose='broad', stubble=True, jaw=0.29), hose='#8a7458', shoe='#3b2a1c',
                    tunic=('#7a5a3a', 0.45), patches=True, sleeve='#6b4e33', hat='straw', rope=True),
    'peasant_w': dict(body=rig2.body(shw=90, hipw=56, thigh=225, shin=220, torso=300), skin='#e8b898', hair='#8a4a1a',
                      hairstyle='woman', iris='#2a4a2a', face=F_(nose='straight', jaw=0.24, chin=0.44, brow_w=1.2),
                      hose='#5a4a3a', shoe='#3b2a1c', robe=('#4a6a3a', 0.95, 1.0), sleeve='#4a6a3a', apron=True,
                      hat='kerchief', hatc='#c9b48a'),
    'painter': dict(body=rig2.body(shw=96, hipw=52), skin='#e0aa86', hair='#3a2a1a', hairstyle='short', iris='#3a2a1a',
                    face=F_(beard='full', beard_col='#4a3020', nose='straight', jaw=0.28, age=0.3), hose='#3a3040',
                    shoe='#2a1a10', tunic=('#8a7a62', 0.5), smock=True, sleeve='#8a7a62', hat='beret', hatc='#3a2448'),
    'noble': dict(body=rig2.body(shw=102, hipw=52), skin='#ebbf9d', hair='#3a2414', hairstyle='bob', iris='#2a3a5a',
                  face=F_(beard='goatee', nose='straight', jaw=0.27), hose='#1a1a24', shoe='#120c0a',
                  tunic=('#24457a', 0.38), trim=GOLD, sleeve='#2e5a9e', puff=True, hat='beret', hatc='#5a1626'),
    'woman': dict(body=rig2.body(shw=88, hipw=56, thigh=225, shin=220, torso=300), skin='#eec3a3', hair='#6a3a1a',
                  hairstyle='woman', iris='#3a4a6a', face=F_(nose='straight', jaw=0.24, chin=0.44, brow_w=1.2),
                  hose='#3f5a3a', shoe='#2a1a10', robe=('#6a2a3a', 1.0, 1.0), sleeve='#6a2a3a', hat='kerchief',
                  hatc='#efe8d6'),
}


# ------------------------------------------------------------------ main draw
def adapt_old(J, p, b):
    """map v2 joints/pose to the v1 skeleton drawer"""
    oj = dict(pel=J['pel'], hipL=J['hipL'], hipR=J['hipR'], neck=J['neck'], chest=J['chest'], shL=J['shL'],
              shR=J['shR'], headc=J['headc'], hang=J['hang'])
    for s in ('L', 'R'):
        oj['knee' + s], oj['ank' + s], oj['foot' + s] = J['knee' + s], J['ank' + s], J['toe' + s]
        oj['elb' + s], oj['wr' + s], oj['hand%sa' % s] = J['elb' + s], J['wr' + s], J['ha' + s]
    op = dict(oldrig.NEUTRAL)
    op.update(px=p['px'], py=p['py'], lean=p['lean'], twist=p['twist'] + p['yaw'] * 0.5, hip=p['hip'], head=p['head'],
              turn=clamp(p['hturn'] + p['yaw'], -1, 1), jaw=p['jaw'], curl=p['curl'])
    opr = oldrig.props(thigh=b['thigh'], shin=b['shin'], torso=b['torso'], shw=b['shw'], hipw=b['hipw'],
                       uarm=b['uarm'], farm=b['farm'], head=b['head'] * 0.95)
    return oj, op, opr


def draw(c, ch, p, t, X, ex=None, prev=None, strip=None, xform=0.0, hold=None, armor_off=None, props=None):
    """ch: CAST entry. p: rig2 pose. prev: pose at t-0.08 (secondary motion). strip: dict piece->alpha (1 = worn).
    xform: 0 human -> 1 skeleton. hold: callable(c, J) drawing a held prop after the arms."""
    b = ch['body']
    J = solve(p, b)
    ex = dict(ex or {})
    ex.setdefault('lookx', p['lookx'])
    ex.setdefault('looky', p['looky'])
    strip = strip or {}
    S = b['head']
    yaw = J['yaw']
    sway = 0.0
    if prev is not None:
        Jp = solve(prev, b)
        sway = clamp((Jp['pel'][0] - J['pel'][0]) * 1.6, -90, 90)
    sway += 6 * math.sin(t * 2.3 + _hash(len(ch.get('skin', '')), 1) * 6)
    flesh = 1 - xform
    if xform > 0:
        oj, op, opr = adapt_old(J, p, b)
        skel.draw_skeleton(c, oj, opr, op, X.frame, eyes='pale', grin=1.0)
        if flesh <= 0.01:
            return J
    if flesh < 0.999:
        c.saveLayerAlpha(None, int(flesh * 255))
    far = 'R' if yaw > 0.25 else ('L' if yaw < -0.25 else None)
    # --- cape (behind)
    if ch.get('cape') and strip.get('cape', 1) > 0:
        cc, lin = ch['cape']
        hem = []
        for i in range(9):
            u = i / 8
            x0 = lerp(J['shL'][0] - 120, J['shR'][0] + 120, u)
            wv = math.sin(t * 3 + u * 5) * 10
            hem.append((x0 + sway * 1.3 + wv, -25 + 16 * (i % 2) + wv * 0.5))
        cp = smooth_poly([add(J['shL'], (-10, -14)), add(J['shR'], (10, -14))] + hem[::-1], True, 0.4)
        shaded(c, cp, cc, X, 1.0, 0.4, alpha=strip.get('cape', 1))
    # --- legs
    order = ['L', 'R'] if far != 'L' else ['R', 'L']
    if far == 'R':
        order = ['R', 'L']
    if far == 'L':
        order = ['L', 'R']
    for s in order:
        hip, kn, an, toe = J['hip' + s], J['knee' + s], J['ank' + s], J['toe' + s]
        col = ch['hose']
        limb(c, hip, kn, an, (40, 38, 30, 30, 22), col, X)
        if ch.get('armor') and strip.get('greave' + s, 1) > 0:
            limb(c, hip, kn, an, (40, 40, 33, 32, 25), '#9aa3ae', X, alpha=strip.get('greave' + s, 1))
            c.drawPath(ellipse(kn[0], kn[1], 30, 28), fill('#b8c1cc', strip.get('greave' + s, 1)))
            c.drawPath(ellipse(kn[0], kn[1], 30, 28), stroke(INK, X.ow, strip.get('greave' + s, 1)))
        shoe(c, an, toe, ch['shoe'] if not ch.get('armor') or strip.get('greave' + s, 1) < 0.5 else '#8a939e', X,
             0.6 if ch is CAST.get('noble') else 0.25)
    # --- far arm (behind body when turned)
    def arm(s):
        sh, el, wr = J['sh' + s], J['elb' + s], J['wr' + s]
        sc = ch['sleeve']
        puff = 1.25 if ch.get('puff') else 1.0
        limb(c, sh, el, wr, (40 * puff, 36 * puff, 27, 26, 20), sc, X)
        if ch.get('armor') and strip.get('vamb' + s, 1) > 0:
            a_ = strip.get('vamb' + s, 1)
            limb(c, sh, el, wr, (42, 38, 30, 28, 23), '#9aa3ae', X, alpha=a_)
            c.drawPath(ellipse(sh[0], sh[1] - 6, 50, 40), fill('#a8b1bc', a_))
            c.drawPath(ellipse(sh[0], sh[1] - 6, 50, 40), stroke(INK, X.ow, a_))
        if ch.get('ermine') or ch.get('trim'):
            q = wr
            cuff = seg_shape(mid(el, wr, 0.82), wr, [24, 24])
            shaded(c, cuff, ch.get('trim', '#f6f1e6'), X, 0.5, 0.3)
        gl = ch.get('armor') and strip.get('vamb' + s, 1) > 0.5
        hand(c, wr, J['ha' + s], '#9aa3ae' if gl else ch['skin'], X, p['curl'], 1.15)
        if ch.get('rings') and strip.get('rings', 1) > 0.5:
            rp = add(wr, rot((40, 0), J['ha' + s]))
            c.drawPath(ellipse(rp[0], rp[1], 6, 6), fill(GOLD))
            c.drawPath(ellipse(rp[0], rp[1], 3, 3), fill('#c8303c'))
    if far:
        arm(far)
    # --- torso garments
    belly = b.get('belly', 0)
    if ch.get('robe'):
        rc, ln, fl = ch['robe']
        rp, hems = robe_path(J, b, ln, fl, sway, belly)
        shaded(c, rp, rc, X, 1.0, 0.6)
        with Save(c):
            c.clipPath(rp, doAntiAlias=True)
            folds(c, J, hems, X, sway)
            if ch.get('trim') and ch.get('ermine'):
                c.drawLine(hems[0][0] - 300, hems[2] + 4, hems[1][0] + 300, hems[2] + 4, stroke('#f6f1e6', 40))
                for k in range(14):
                    c.drawPath(ellipse(hems[0][0] - 120 + k * 40, hems[2] + 2, 3, 7), fill('#111111'))
            elif ch.get('trim'):
                c.drawLine(hems[0][0] - 300, hems[2] + 6, hems[1][0] + 300, hems[2] + 6, stroke(ch['trim'], 34))
                c.drawLine(J['neck'][0], J['neck'][1], J['neck'][0], hems[2], stroke(ch['trim'], 22, 0.8))
    if ch.get('tunic'):
        tc, ln = ch['tunic']
        rp, hems = robe_path(J, b, ln, 0.9, sway * 0.7, belly)
        shaded(c, rp, tc, X, 1.0, 0.6)
        with Save(c):
            c.clipPath(rp, doAntiAlias=True)
            folds(c, J, hems, X, sway * 0.7, n=4)
            if ch.get('trim'):
                c.drawLine(hems[0][0] - 300, hems[2] + 2, hems[1][0] + 300, hems[2] + 2, stroke(ch['trim'], 20))
            if ch.get('patches'):
                for (u, v) in ((0.3, 0.55), (0.72, 0.8)):
                    q = mid(mid(J['shL'], J['hipL'], v), mid(J['shR'], J['hipR'], v), u)
                    pr_ = skia.Rect.MakeXYWH(q[0] - 24, q[1] - 20, 48, 40)
                    c.drawRect(pr_, fill('#5e4630'))
                    c.drawRect(pr_, stroke(INK, X.ow * 0.6))
                    for k in range(5):
                        c.drawLine(q[0] - 24 + k * 12, q[1] - 22, q[0] - 24 + k * 12, q[1] - 16, stroke(INK, X.ow * 0.4))
    if ch.get('armor') and strip.get('breast', 1) > 0:
        a_ = strip.get('breast', 1)
        bp = smooth_poly([add(J['shL'], (10, -4)), add(J['shR'], (-10, -4)), add(J['shR'], (6, 110)),
                          add(J['hipR'], (14, -50)), add(mid(J['hipL'], J['hipR']), (0, -20)), add(J['hipL'], (-14, -50)),
                          add(J['shL'], (-6, 110))], True, 0.3)
        shaded(c, bp, '#a8b1bc', X, 1.0, 1.0, alpha=a_)
        with Save(c):
            c.saveLayerAlpha(None, int(a_ * 255))
            c.clipPath(bp, doAntiAlias=True)
            n_ = J['neck']
            c.drawLine(n_[0], n_[1] + 10, mid(J['hipL'], J['hipR'])[0], mid(J['hipL'], J['hipR'])[1] - 30,
                       stroke('#6a737e', X.ow))
            c.drawPath(ellipse(n_[0] - 40, n_[1] + 80, 30, 60), fill('#ffffff', 0.3))
            c.restore()
    if ch.get('tabard') and (not ch.get('armor') or strip.get('breast', 1) > 0.5):
        n_ = J['neck']
        tp = poly([add(n_, (-60, 50)), add(n_, (60, 50)), add(mid(J['hipL'], J['hipR']), (55, 70)),
                   add(mid(J['hipL'], J['hipR']), (-55, 70))])
        shaded(c, tp, ch['tabard'], X, 0.8, 0.4)
        if ch.get('armor'):
            c.drawRect(skia.Rect.MakeXYWH(n_[0] - 10, n_[1] + 70, 20, 200), fill('#f0e8d8'))
            c.drawRect(skia.Rect.MakeXYWH(n_[0] - 45, n_[1] + 120, 90, 20), fill('#f0e8d8'))
    if ch.get('surplice'):
        n_ = J['neck']
        sp_ = smooth_poly([add(J['shL'], (-20, 0)), add(J['shR'], (20, 0)), add(J['hipR'], (50, 60)),
                           add(mid(J['hipL'], J['hipR']), (sway * 0.5, 90)), add(J['hipL'], (-50, 60))], True, 0.4)
        shaded(c, sp_, '#efe8da', X, 0.8, 0.5)
        lace = P()
        lace.moveTo(*add(J['hipL'], (-50, 60)))
        lace.quadTo(*add(mid(J['hipL'], J['hipR']), (sway * 0.5, 110)), *add(J['hipR'], (50, 60)))
        c.drawPath(lace, stroke('#cfc6b4', X.ow * 1.5))
    if ch.get('apron'):
        ap = poly([add(mid(J['hipL'], J['hipR']), (-70, -60)), add(mid(J['hipL'], J['hipR']), (70, -60)),
                   add(mid(J['kneeL'], J['kneeR']), (90 + sway, 150)), add(mid(J['kneeL'], J['kneeR']), (-90 + sway, 150))])
        shaded(c, ap, '#e9e2cf', X, 0.7, 0.4)
    if ch.get('smock'):
        for k in range(6):
            q = mid(mid(J['shL'], J['hipL'], 0.3 + 0.12 * k), mid(J['shR'], J['hipR'], 0.5), 0.2 + 0.13 * k)
            c.drawPath(ellipse(q[0], q[1], 9 + 4 * (k % 2), 7), fill(['#b3242f', '#2e56b0', '#e2b13a', '#3a9a5c'][k % 4], 0.85))
    garment = None
    if ch.get('robe'):
        garment = robe_path(J, b, ch['robe'][1], ch['robe'][2], sway, belly)[0]
    elif ch.get('tunic'):
        garment = robe_path(J, b, ch['tunic'][1], 0.9, sway * 0.7, belly)[0]
    if garment is not None:
        c.save()
        c.clipPath(garment, doAntiAlias=True)
    if ch.get('rope') or ch.get('cross') or ch.get('robe') or ch.get('tunic'):
        wl, wr_ = mid(J['shL'], J['hipL'], 0.68), mid(J['shR'], J['hipR'], 0.68)
        bp_ = P()
        bp_.moveTo(wl[0] - 30 - belly, wl[1])
        bp_.quadTo(mid(wl, wr_)[0], mid(wl, wr_)[1] + 10 + belly * 0.3, wr_[0] + 30 + belly, wr_[1])
        if ch.get('rope'):
            c.drawPath(bp_, stroke('#b89a5a', 12))
        elif not ch.get('surplice') and not ch.get('apron'):
            c.drawPath(bp_, stroke(INK, 20))
            c.drawPath(bp_, stroke('#2a1a10', 14))
            bc = mid(wl, wr_)
            c.drawRect(skia.Rect.MakeXYWH(bc[0] - 12, bc[1] - 10 + belly * 0.15, 24, 22), fill(GOLD))
    if garment is not None:
        c.restore()
    if ch.get('purse') and strip.get('purse', 1) > 0.5:
        q = add(mid(J['hipL'], J['hipR'], 0.75), (20 + sway * 0.3, 40))
        pp = smooth_poly([(q[0] - 30, q[1]), (q[0] + 30, q[1]), (q[0] + 36, q[1] + 60), (q[0], q[1] + 74),
                          (q[0] - 36, q[1] + 60)], True, 0.5)
        shaded(c, pp, '#7a4a22', X, 0.8, 0.4)
        c.drawPath(ellipse(q[0], q[1] + 40, 8, 8), fill(GOLD))
    if ch.get('ermine'):
        col = smooth_poly([add(J['shL'], (-26, -12)), add(J['neck'], (0, -12)), add(J['shR'], (26, -12)),
                           add(J['shR'], (8, 66)), add(J['neck'], (0, 96)), add(J['shL'], (-8, 66))], True, 0.45)
        shaded(c, col, '#f6f1e6', X, 0.6, 0.4, alpha=strip.get('robe_trim', 1))
        for k in range(9):
            q = add(J['neck'], ((k - 4) * 28, 22 + (k % 3) * 18))
            c.drawPath(ellipse(q[0], q[1], 3.5, 7), fill('#111111', strip.get('robe_trim', 1)))
    if ch.get('chain') and strip.get('chain', 1) > 0:
        a_ = strip.get('chain', 1)
        n_ = J['neck']
        for k in range(11):
            u = k / 10
            q = add(n_, (lerp(-70, 70, u) + sway * 0.1, 60 + 50 * math.sin(u * math.pi)))
            c.drawPath(ellipse(q[0], q[1], 7, 5), fill(GOLD, a_))
            c.drawPath(ellipse(q[0], q[1], 7, 5), stroke(GOLD_DK, 2, a_))
        q = add(n_, (sway * 0.15, 125))
        c.drawPath(ellipse(q[0], q[1], 18, 18), fill(GOLD, a_))
        c.drawPath(ellipse(q[0], q[1], 18, 18), stroke(INK, X.ow * 0.7, a_))
    if ch.get('cross'):
        n_ = J['neck']
        q = add(n_, (sway * 0.2, 130))
        c.drawLine(n_[0] - 40, n_[1] + 20, q[0], q[1] - 30, stroke('#3a2a1a', 3))
        c.drawLine(n_[0] + 40, n_[1] + 20, q[0], q[1] - 30, stroke('#3a2a1a', 3))
        c.drawRect(skia.Rect.MakeXYWH(q[0] - 6, q[1] - 30, 12, 60), fill('#8a5a2a'))
        c.drawRect(skia.Rect.MakeXYWH(q[0] - 20, q[1] - 16, 40, 12), fill('#8a5a2a'))
    # --- neck & head
    hc, hang = J['headc'], J['hang']
    limb(c, J['neck'], mid(J['neck'], add(hc, (0, S * 0.3)), 0.5), add(hc, (0, S * 0.3)), (33, 31, 30, 30, 30),
         ch['skin'], X)
    hair_back(c, hc, hang, S, ch, X, yaw)
    face(c, hc, hang, S, ch, X, ex, yaw + p['hturn'] * 0.8, t)
    hair_front(c, hc, hang, S, ch, X, yaw, t)
    if ch.get('armor') and strip.get('helm', 1) > 0:
        a_ = strip.get('helm', 1)
        with Save(c):
            c.translate(*hc)
            c.rotate(math.degrees(hang))
            hm = smooth_poly([(-0.42 * S, 0.05 * S), (-0.4 * S, -0.4 * S), (0, -0.62 * S), (0.4 * S, -0.4 * S),
                              (0.42 * S, 0.05 * S), (0.36 * S, -0.1 * S), (0.3 * S, -0.3 * S), (0, -0.38 * S),
                              (-0.3 * S, -0.3 * S), (-0.36 * S, -0.1 * S)], True, 0.5)
            shaded(c, hm, '#a8b1bc', X, 1.0, 1.0, alpha=a_)
            # plume
            pl = P()
            pl.moveTo(0, -0.6 * S)
            pl.cubicTo(-0.1 * S, -0.95 * S, 0.4 * S + sway * 0.5, -1.05 * S, 0.62 * S + sway * 0.8, -0.72 * S)
            c.drawPath(pl, stroke(INK, 0.17 * S, a_))
            c.drawPath(pl, stroke('#b3192a', 0.13 * S, a_))
    hat_alpha = strip.get('hat', 1)
    if ch.get('hat') and hat_alpha > 0:
        headwear(c, hc, hang, S, ch, X, yaw, t, clamp(sway / 60, -1, 1), hat_alpha)
    if far != 'L':
        arm('L')
    if far != 'R':
        arm('R')
    if hold is not None:
        hold(c, J)
    if flesh < 0.999:
        c.restore()
    return J
