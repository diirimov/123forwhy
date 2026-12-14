"""Shared staging kit for V2 shots: figure placement, Death adapter, shadows, silhouettes, fresco look, mourners."""
import math
from core import *
from core import _hash
import rig2, figure as Fg, skel, rig as oldrig
from rig2 import dance, P_, blend, walk

B = bar_t


def BS(bar, step):
    return bar_t(bar, step)


# ------------------------------------------------------------------ figures
def ground_shadow(c, x, y, w, a=0.42, lean=0.0):
    c.drawPath(ellipse(x, y + 4, w, w * 0.15), fill('#05040a', a, blur=w * 0.06))
    if lean:
        with Save(c):
            c.translate(x, y)
            c.skew(lean, 0)
            c.drawPath(ellipse(0, -w * 0.1, w * 0.5, w * 0.08), fill('#05040a', a * 0.4, blur=w * 0.1))


def fig(c, name, x, y, s, t, f, p, ex=None, prev=None, flip=False, shadow=True, ch=None, **kw):
    ch = ch or Fg.CAST[name]
    with Save(c):
        if shadow:
            ground_shadow(c, x, y, 150 * s)
        c.translate(x, y)
        c.scale(-s if flip else s, s)
        X = Fg.Ctx(f, s * kw.pop('zoom', 1.0))
        return Fg.draw(c, ch, p, t, X, ex, prev=prev, **kw)


def dance_fig(c, name, style, x, y, s, t, f, ex=None, delay=0.0, energy=1.0, flip=False, **kw):
    p = dance(style, t, delay, energy)
    pv = dance(style, t - 0.08, delay, energy)
    if 'mod' in kw:
        m = kw.pop('mod')
        p, pv = m(p), m(pv)
    ex = dict(ex or {})
    ex.setdefault('blink', rig2.blink(t, int(x) % 97))
    return fig(c, name, x, y, s, t, f, p, ex, pv, flip, **kw)


def old_pose(p):
    """rig2 pose -> v1 rig pose (Death / skeleton drawers)"""
    o = dict(oldrig.NEUTRAL)
    for k in ('px', 'py', 'lean', 'twist', 'hip', 'head', 'jaw', 'nod', 'shL', 'shR', 'hLx', 'hLy', 'hRx', 'hRy',
              'fLx', 'fLl', 'fLa', 'fRx', 'fRl', 'fRa', 'curl'):
        o[k] = p[k]
    o['turn'] = clamp(p['hturn'] + p['yaw'] * 0.6, -1, 1)
    o['twist'] = clamp(p['twist'] + p['yaw'] * 0.4, -1, 1)
    o['elbdnL'], o['elbdnR'] = p['elbL'], p['elbR']
    o['hLy'] *= 1.08
    o['hRy'] *= 1.08
    return o


def death(c, x, y, s, t, f, p=None, style='fiddler', shadow=True, **kw):
    if p is None:
        p = dance(style, t)
    pv = dance(style, t - 0.12) if style else p
    sway = clamp((pv['px'] - p['px']) * 2.0, -80, 80) + 14 * math.sin(t * 1.7)
    kw.setdefault('sway', sway)
    with Save(c):
        if shadow:
            ground_shadow(c, x, y, 170 * s)
        c.translate(x, y)
        c.scale(s, s)
        return skel.draw_death(c, t, old_pose(p), f, **kw)


def skeleton(c, x, y, s, t, f, p, eyes='pale', flip=False, shadow=True, v=0):
    prs = [oldrig.props(), oldrig.props(thigh=235, shin=225, torso=310, shw=100),
           oldrig.props(thigh=270, shin=260, torso=345, shw=114), oldrig.props(thigh=250, shin=240, torso=330, shw=118)]
    pr = prs[v % 4]
    with Save(c):
        if shadow:
            ground_shadow(c, x, y, 150 * s)
        c.translate(x, y)
        c.scale(-s if flip else s, s)
        op = old_pose(p)
        J = oldrig.solve(op, pr)
        skel.draw_skeleton(c, J, pr, op, f, eyes=eyes)
        return J


# ------------------------------------------------------------------ looks
def silhouette_layer(c, col='#07060c', alpha=1.0):
    p = skia.Paint()
    p.setColorFilter(skia.ColorFilters.Blend(hexc(col, alpha), skia.BlendMode.kSrcIn))
    c.saveLayer(None, p)


def shadow_layer(c, alpha=0.55, blur=6):
    p = skia.Paint()
    p.setColorFilter(skia.ColorFilters.Blend(hexc('#0a0610', alpha), skia.BlendMode.kSrcIn))
    p.setImageFilter(skia.ImageFilters.Blur(blur, blur))
    c.saveLayer(None, p)


FRESCO = [0.55, 0.32, 0.10, 0, 0.10,
          0.45, 0.36, 0.10, 0, 0.07,
          0.30, 0.28, 0.16, 0, 0.03,
          0, 0, 0, 1, 0]


def fresco_layer(c, k=1.0):
    """painted-wall look: muted ochre palette"""
    m = [lerp(a, b, k) for a, b in zip([1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0], FRESCO)]
    p = skia.Paint()
    p.setColorFilter(skia.ColorFilters.Matrix(m))
    c.saveLayer(None, p)


def plaster_cracks(c, rect, seed=3, a=0.5):
    r = rnd(seed)
    x0, y0, w, h = rect
    for k in range(18):
        x, y = r.uniform(x0, x0 + w), r.uniform(y0, y0 + h)
        cp = P()
        cp.moveTo(x, y)
        for j in range(5):
            x += r.uniform(-50, 50)
            y += r.uniform(-30, 60)
            cp.lineTo(x, y)
        c.drawPath(cp, stroke('#3a2a1a', 2, a))
    p = skia.Paint()
    p.setShader(skia.PerlinNoiseShader.MakeFractalNoise(0.02, 0.02, 4, seed))
    p.setAlphaf(0.35)
    p.setBlendMode(skia.BlendMode.kMultiply)
    c.drawRect(skia.Rect.MakeXYWH(*rect), p)


# ------------------------------------------------------------------ mourners (side-view silhouettes)
def mourner(c, x, y, s, phase, candle=True, carry=False, t=0.0):
    bob = abs(math.sin(phase * math.pi)) * 10
    with Save(c):
        c.translate(x, y - bob * s)
        c.scale(s, s)
        # legs under robe hem
        for k in (0, 1):
            a = math.sin(phase * math.pi + k * math.pi) * 0.35
            fx = math.sin(a) * 120
            c.drawLine(0, -200, fx, 0, stroke('#07060c', 28))
        robe = smooth_poly([(-40, -560), (40, -560), (75, -300), (95 + 10 * math.sin(phase * math.pi), -30),
                            (-80 + 10 * math.sin(phase * math.pi), -30), (-60, -300)], True, 0.4)
        c.drawPath(robe, fill('#07060c'))
        hood = smooth_poly([(-55, -560), (-50, -660), (10, -720), (70, -650), (60, -560)], True, 0.5)
        c.drawPath(hood, fill('#07060c'))
        c.drawPath(ellipse(52, -620, 12, 30), fill('#1a1624'))
        if carry:
            c.drawLine(0, -520, 40, -700, stroke('#07060c', 26))
        elif candle:
            c.drawLine(10, -420, 80, -470, stroke('#07060c', 24))
            fl = 1 + 0.2 * noise1(t * 9 + x, 3)
            c.drawPath(ellipse(85, -520, 90 * fl, 90 * fl), fill('#ffb347', 0.25, blur=30))
            c.drawRect(skia.Rect.MakeXYWH(76, -510, 14, 50), fill('#efe6cf'))
            c.drawPath(ellipse(83, -525, 7, 16 * fl), fill('#ffe08a'))


def coffin(c, x, y, s, lid_jolt=0.0):
    with Save(c):
        c.translate(x, y)
        c.scale(s, s)
        cp = poly([(-260, -40), (-200, -90), (240, -80), (270, -30), (240, 10), (-200, 10)])
        c.drawPath(cp, fill('#1a120c'))
        c.drawPath(cp, stroke('#3a2a1a', 4))
        with Save(c):
            c.rotate(-8 * lid_jolt, -200, -90)
            c.drawLine(-200, -90, 240, -80, stroke('#4a3420', 10))
        c.drawRect(skia.Rect.MakeXYWH(-30, -110, 12, 50), fill('#c9a04a'))
        c.drawRect(skia.Rect.MakeXYWH(-46, -96, 44, 12), fill('#c9a04a'))


# ------------------------------------------------------------------ effects
def dust_cloud(c, x, y, t, t0, s=1.0, n=60, seed=0, col='#b8a88a'):
    dt = t - t0
    if dt < 0 or dt > 2.5:
        return
    for k in range(n):
        a = _hash(k, seed) * 2 * math.pi
        sp = (80 + 420 * _hash(k, seed + 1)) * s
        px = x + math.cos(a) * sp * (1 - math.exp(-dt * 2.5)) + math.sin(t * 2 + k) * 20 * s
        py = y + math.sin(a) * sp * 0.5 * (1 - math.exp(-dt * 2.5)) - 120 * s * dt
        r = (8 + 26 * _hash(k, seed + 2)) * s * (1 + dt)
        c.drawPath(ellipse(px, py, r, r), fill(col, 0.5 * clamp(1 - dt / 2.5), blur=r * 0.5))


def sparkle(c, x, y, t, t0, s=1.0, col='#ffe39a', n=12, seed=0, life=0.8):
    dt = t - t0
    if dt < 0 or dt > life:
        return
    for k in range(n):
        a = k * 2 * math.pi / n + _hash(k, seed)
        d = (60 + 240 * ease_out(dt / life)) * s * (0.6 + 0.4 * _hash(k, seed + 1))
        al = 1 - dt / life
        px, py = x + math.cos(a) * d, y + math.sin(a) * d
        c.drawPath(poly([(px, py - 14 * s), (px + 4 * s, py), (px, py + 14 * s), (px - 4 * s, py)]), fill(col, al))


def coins(c, x, y, t, t0, s=1.0, n=30, seed=0, dust_at=None):
    dt = t - t0
    if dt < 0 or dt > 2.4:
        return
    for k in range(n):
        a = -math.pi / 2 + (_hash(k, seed) - 0.5) * 1.8
        v = (700 + 800 * _hash(k, seed + 1)) * s
        px = x + math.cos(a) * v * dt
        py = y + math.sin(a) * v * dt + 1700 * s * dt * dt
        sp = math.cos(dt * 14 + k)
        r = 18 * s
        col = GOLD
        al = 1.0
        if dust_at is not None and t > dust_at:
            g = clamp((t - dust_at) / 0.25)
            col = tohex(GOLD, '#8a8070', g)
            al = 1 - clamp((t - dust_at - 0.15) / 0.3)
            if al <= 0:
                continue
        c.drawPath(ellipse(px, py, r * abs(sp) + 3, r), fill(col, al))
        c.drawPath(ellipse(px, py, r * abs(sp) + 3, r), stroke('#6a4a12', 2.5, al))


def wipe_dark(c, k):
    if k > 0:
        c.drawRect(skia.Rect.MakeXYWH(-5000, -5000, 20000, 20000), fill('#000000', clamp(k)))
