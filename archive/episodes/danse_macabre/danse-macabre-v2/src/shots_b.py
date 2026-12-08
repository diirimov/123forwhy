"""V2 shots 0:31.8 - 1:00 : the priest, the peasants, convergence, the great dance, the transformation,
the moon, and the return into the mural (loop)."""
import math
from core import *
from core import _hash
import env as E1
import env2 as E
from env import Cam, draw_img
import figure as Fg
import rig2
from rig2 import dance, P_, blend, walk, blink
import skel
from kit import *
from shots_a import shake, kick, layer, chest

STYLE_OF = {'king': 'king', 'knight': 'knight', 'merchant': 'merchant', 'priest': 'priest', 'peasant': 'folk',
            'peasant_w': 'folk', 'guard': 'macabre', 'noble': 'macabre', 'woman': 'folk', 'painter': 'folk'}


# ==================================================================== 10. THE PRIEST
def big_bell(c, x, y, ang_, s=1.0):
    with Save(c):
        c.translate(x, y)
        c.rotate(math.degrees(ang_))
        c.drawRect(skia.Rect.MakeXYWH(-30 * s, -40 * s, 60 * s, 50 * s), fill('#3a2414'))
        bp = smooth_poly([(-70 * s, 0), (-100 * s, 160 * s), (-180 * s, 330 * s), (180 * s, 330 * s), (100 * s, 160 * s),
                          (70 * s, 0)], True, 0.3)
        c.drawPath(bp, stroke(INK, 10))
        c.drawPath(bp, lin_grad((-180 * s, 0), (180 * s, 0), ['#8a6a2a', '#d9a93b', '#f3d27a', '#8f6a1c', '#5a4010']))
        c.drawRect(skia.Rect.MakeXYWH(-176 * s, 300 * s, 352 * s, 24 * s), fill('#6a4a14'))
        c.drawPath(ellipse(0, 350 * s, 30 * s, 30 * s), fill('#4a3410'))
        return (x + math.sin(-ang_) * 0, y)


def s10_priest(c, t, f):
    Fg.set_light(dx=0.2, dy=-0.9, rim='#c8d6ff', rim_a=0.7)
    t0 = bar_t(19)
    lt = t - t0
    L = E.belfry()
    turn = smooth(ramp(t, bar_t(20), bar_t(20, 3)))
    cam = Cam(1300 + 60 * turn, 1720 - 40 * lt, 0.86 + 0.05 * lt, 0.0, ref=(1200, 1700))
    layer(c, cam, L['main'], 0.9)
    with Save(c):
        cam.apply(c, 0.9)
        # moonlight shaft through the arch
        c.drawPath(poly([(800, 300), (1600, 300), (2300, 2800), (600, 2800)]), fill('#bcd0ff', 0.07, blur=40))
        E.light_pool(c, 1780, 1500, 900, '#c8d6ff', 0.22)
        E.candle(c, 520, 2140, t, 1.4, 6)
        E.light_pool(c, 520, 2120, 520, '#ffb347', 0.22)
    with Save(c):
        cam.apply(c, 1.0)
        # GIANT SHADOW of Death grows on the wall (rises from below, reaches out on bar 20)
        g = smooth(ramp(t, t0 + 0.2, bar_t(20)))
        reach = smooth(ramp(t, bar_t(20, 4), bar_t(20, 10)))
        if g > 0:
            shadow_layer(c, 0.85 * g, 3)
            pd = dance('fiddler', t)
            pd = blend(pd, P_(fLx=-90, fRx=90, py=30, hLx=-260, hLy=-80, hRx=60, hRy=-300, head=-0.2, jaw=0.6), reach)
            death(c, 1800, 2750 + 500 * (1 - g), 2.1, t, f, pd, style=None, shadow=False, fiddle=reach < 0.5,
                  bowing=reach < 0.5, open_=0.3)
            c.restore()
        # bell swings with the music's bells; rope pulled on the beats
        b = beat(t)
        sw = 0.45 * math.sin(b * math.pi)
        big_bell(c, 1200, 520, sw, 1.2)
        pull = (1 - abs(math.cos(b * math.pi)))
        rope_x = 1180
        dance_ = smooth(ramp(t, bar_t(20, 9), bar_t(20, 12)))
        pp = P_(fLx=-80, fRx=80, py=40 + 40 * pull, hLx=90, hLy=-260 + 160 * pull, hRx=60, hRy=-200 + 160 * pull,
                head=-0.25 + 0.3 * turn, yaw=0.6 * turn, lookx=-0.3 + 1.3 * turn, looky=-0.6 * (1 - turn), curl=1.0)
        if turn > 0:
            pp = blend(pp, P_(fLx=-90, fRx=70, py=60, hLx=70, hLy=110, hRx=-50, hRy=110, head=0.1, yaw=0.5, lookx=1,
                              lean=-0.12, curl=0.2), turn)
        if dance_ > 0:
            pp = blend(pp, dance('priest', t), dance_)
        J = fig(c, 'priest', 1000, 2380, 0.82, t, f, pp,
                dict(fear=0.2 + 0.8 * turn, sad=0.4 * (1 - turn), mouth=0.5 * turn, blink=blink(t, 13)))
        # rope from bell to the hands (until he lets go)
        if turn < 0.5:
            hy = 2380 + 0.82 * J['wrL'][1]
            c.drawLine(rope_x + 300 * sw, 880, 1000 + 0.82 * J['wrL'][0], hy, stroke('#8a6a3a', 9))
        else:
            c.drawLine(rope_x + 300 * sw, 880, rope_x + 260 * sw, 2000, stroke('#8a6a3a', 9))
        # the real Death, backlit in the arch, on the third beat of bar 20
        rev = smooth(ramp(t, bar_t(20, 8), bar_t(20, 10)))
        if rev > 0:
            silhouette_layer(c, '#0a0812', rev)
            death(c, 1250, 1520, 0.62, t, f, None, 'fiddler', shadow=False)
            c.restore()
    return {}


# ==================================================================== 11. THE PEASANTS
def s11_peasant(c, t, f):
    Fg.set_light(dx=-0.6, dy=-0.7, rim='#c8d6ff', rim_a=0.6)
    t0 = bar_t(21)
    lt = t - t0
    L = E.village()
    joined = t >= bar_t(22)
    cam = Cam(1450 + 60 * lt, 1850 + (60 if joined else 0), 0.95 if not joined else 0.85, 0.0, ref=(1300, 1850))
    layer(c, cam, L['sky'], 0.3)
    layer(c, cam, L['main'], 0.8)
    with Save(c):
        cam.apply(c, 0.8)
        E.light_pool(c, 680, 1630, 500, '#ffb347', 0.25)
        E.fog(c, t, 2100, 2600, 6, 0.14)
    with Save(c):
        cam.apply(c, 1.0)
        appear = bar_t(21, 8)
        rise = smooth(ramp(t, bar_t(21, 11), bar_t(21, 14)))
        if not joined:
            # hiding behind the cart, peeking; eyes dart
            look = math.sin(t * 5) if t < appear else 1.0
            pp = P_(py=lerp(300, 40, rise), fLx=-110, fRx=110, hLx=-60 + 200 * rise, hLy=lerp(-150, 80, rise),
                    hRx=60, hRy=-160 + 200 * rise, head=0.1 * look, lookx=look, curl=0.9, yaw=0.3 * rise)
            fig(c, 'peasant', 1400, 2380, 0.82, t, f, pp, dict(fear=0.9 * (1 - rise) + 0.2, joy=0.7 * rise,
                                                                mouth=0.3 * rise, lookx=look, blink=blink(t, 17)))
            hay_cart_ = E.hay_cart
            hay_cart_(c, 1450, 2420, 1.0)
            if t >= appear - 0.05:
                u = ease_out_back(ramp(t, appear, appear + 0.25))
                pd = P_(fLx=-60, fRx=120, py=60, lean=-0.15, hRx=-230, hRy=40, hLx=-80, hLy=250, head=-0.2,
                        hturn=-0.4, curl=0.2, jaw=0.3)
                death(c, 1900 + (1 - u) * 300, 2470, 0.82, t, f, pd, style=None, fiddle=False, bowing=False,
                      eye_glow=0.9)
        else:
            E.hay_cart(c, 1250, 2300, 0.85)
            dance_fig(c, 'peasant', 'folk', 1250, 2560, 0.82, t, f, dict(joy=1.0, mouth=0.6))
            run = smooth(ramp(t, bar_t(22), bar_t(22, 6)))
            dance_fig(c, 'peasant_w', 'folk', lerp(600, 880, run), lerp(2250, 2500, run), 0.78, t, f,
                      dict(joy=0.9, mouth=0.5), delay=0.5)
            death(c, 1720, 2520, 0.8, t, f, None, 'fiddler', eye_glow=0.8)
            E.music_notes(c, t, 1700, 1700, 5, 8)
    return {}


# ==================================================================== 12. CONVERGENCE
def advancing(c, t, f, t0, members, cam_y=1900):
    """dancers advance toward camera down a street"""
    lt = t - t0
    for i, (name, x, y0, s0) in enumerate(members):
        y = y0 + 150 * lt
        s = s0 * (1 + 0.12 * lt)
        style = STYLE_OF.get(name, 'macabre')
        if name == 'skel':
            skeleton(c, x, y, s, t, f, dance('macabre', t, 0.03 * i), v=i)
        elif name == 'death':
            death(c, x, y, s, t, f, None, 'fiddler', eye_glow=0.8)
        else:
            dance_fig(c, name, style, x, y, s, t, f, dict(trance=0.4, joy=0.5, mouth=0.3), delay=0.02 * i)


def s12a_street_king(c, t, f):
    Fg.set_light(dx=0.5, dy=-0.8, rim='#c8d6ff', rim_a=0.6)
    t0 = bar_t(23)
    lt = t - t0
    L = E.paris_street()
    cam = Cam(1400, 1800 - 40 * lt, 0.9, 0.0, ref=(1400, 1450))
    layer(c, cam, L['sky'], 0.3)
    layer(c, cam, L['street'], 0.8)
    with Save(c):
        cam.apply(c, 1.0)
        advancing(c, t, f, t0, [('skel', 1100, 2150, 0.45), ('guard', 1700, 2150, 0.45), ('woman', 1250, 2250, 0.5),
                                ('skel', 1550, 2260, 0.5), ('guard', 1000, 2350, 0.55), ('king', 1420, 2420, 0.62)])
        E.fog(c, t, 2600, 2800, 5, 0.12)
    return {}


def s12b_street_others(c, t, f):
    Fg.set_light(dx=-0.5, dy=-0.8, rim='#c8d6ff', rim_a=0.6)
    t0 = bar_t(23, 8)
    lt = t - t0
    L = E1.street_layers(1)
    cam = Cam(1300, 1900 - 40 * lt, 0.9, 0.0, ref=(1300, 1950))
    layer(c, cam, L['sky'], 0.3)
    layer(c, cam, L['main'], 0.8)
    with Save(c):
        cam.apply(c, 1.0)
        advancing(c, t, f, t0, [('skel', 1000, 2250, 0.45), ('priest', 1600, 2250, 0.48), ('skel', 1350, 2300, 0.48),
                                ('merchant', 950, 2420, 0.58), ('knight', 1650, 2430, 0.58), ('peasant', 1300, 2500, 0.62)])
    return {}


def square_bg(c, cam, t, lit=0.0, bells=0.0):
    L = E1.square_layers()
    with Save(c):
        cam.apply(c, 0.15)
        draw_img(c, L['sky'], 0, 0)
        E.cloud(c, 900 + t * 20, 800, 600, '#3a3a6a', 0.5)
    with Save(c):
        cam.apply(c, 0.45)
        draw_img(c, L['cath'], 0, 0)
        for k, sx in enumerate((-1, 1)):
            E.bell(c, 1700 + sx * 253, 1080, 0.55 * math.sin(beat(t) * math.pi + k * math.pi) * bells, 0.9)
    with Save(c):
        cam.apply(c, 0.7)
        draw_img(c, L['houses'], 0, 0)
        if lit > 0:
            p = skia.Paint()
            p.setAlphaf(clamp(lit))
            c.drawImage(L['houses_lit'], 0, 0, skia.SamplingOptions(), p)
            for k in range(10):
                E.light_pool(c, 300 + k * 320, 1700, 300, '#ffb347', 0.12 * lit)
        for k, bx in enumerate((900, 2500)):
            c.drawLine(bx, 2100, bx, 1300, stroke('#2a1a10', 12))
            E.banner(c, bx + 60, 1320, 110, 380, t * (1 + 0.6 * bells), [BURG, '#2e4a7a'][k], GOLD, k, 1 + bells)
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['ground'], 0, 0)
    return L


def fountain(c, x, y, t, s=1.0):
    with Save(c):
        c.translate(x, y)
        c.scale(s, s)
        c.drawPath(ellipse(0, 0, 420, 110), fill('#5a5466'))
        c.drawPath(ellipse(0, 0, 420, 110), stroke(INK, 8))
        c.drawPath(ellipse(0, -20, 380, 90), fill('#2a4a6a'))
        for k in range(8):
            ph = (t * 0.7 + k / 8) % 1
            c.drawPath(ellipse(0, -20, 380 * ph, 90 * ph), stroke('#9ac0e8', 3, (1 - ph) * 0.7))
        c.drawRect(skia.Rect.MakeXYWH(-420, 0, 840, 120), fill('#6a6476'))
        c.drawRect(skia.Rect.MakeXYWH(-420, 0, 840, 120), stroke(INK, 8))
        for k in range(8):
            c.drawLine(-420 + k * 120, 0, -420 + k * 120, 120, stroke('#3a3644', 4))
        c.drawRect(skia.Rect.MakeXYWH(-50, -380, 100, 380), fill('#6a6476'))
        c.drawRect(skia.Rect.MakeXYWH(-50, -380, 100, 380), stroke(INK, 7))
        c.drawPath(ellipse(0, -380, 180, 46), fill('#5a5466'))
        c.drawPath(ellipse(0, -380, 180, 46), stroke(INK, 7))
        for k in range(14):
            a = k / 14 * 2 * math.pi
            ph = (t * 1.5 + k * 0.13) % 1
            c.drawPath(ellipse(math.cos(a) * 170 * (0.3 + ph), -380 + ph * ph * 380 - 60 * math.sin(ph * math.pi), 6, 9),
                       fill('#bfe0ff', 0.7 * (1 - ph)))


MAIN_CAST = ['king', 'knight', 'merchant', 'priest', 'peasant', 'peasant_w', 'guard']


def crowd_specs(cx, cy, rows=4, per=7, sx=250, sy=150, s0=0.42, skip=None, seed=0):
    kinds = ['skel', 'king', 'skel', 'peasant', 'woman', 'merchant', 'skel', 'guard', 'skel', 'knight', 'peasant_w',
             'priest', 'skel', 'noble', 'skel', 'painter']
    out = []
    for r in range(rows):
        n = per + r
        for k in range(n):
            x = cx + (k - (n - 1) / 2) * sx * (1 + r * 0.12)
            y = cy + r * sy
            if skip and skip(x, y):
                continue
            out.append(dict(kind=kinds[(k * 3 + r * 5 + seed) % len(kinds)], x=x, y=y, s=s0 * (1 + r * 0.2), r=r, k=k))
    return out


def draw_crowd(c, t, f, specs, style='grand', xform_fn=None, delay_fn=None, strip_fn=None, freeze=None):
    for sp in sorted(specs, key=lambda d: d['y']):
        d = delay_fn(sp) if delay_fn else 0.02 * ((sp['k'] + sp['r']) % 3)
        tt = freeze if freeze is not None else t
        xf = xform_fn(sp) if xform_fn else 0.0
        if sp['kind'] == 'skel' or xf >= 1:
            p = dance(style, tt, d)
            skeleton(c, sp['x'], sp['y'], sp['s'], t, f, p, v=sp['k'] + sp['r'], flip=(sp['k'] % 2 == 1))
            continue
        st = style if style == 'grand' else STYLE_OF.get(sp['kind'], 'macabre')
        p = dance(st, tt, d)
        pv = dance(st, tt - 0.08, d)
        ch = Fg.CAST[sp['kind']]
        fig(c, sp['kind'], sp['x'], sp['y'], sp['s'], t, f, p, dict(trance=0.5, joy=0.5, mouth=0.3,
                                                                    blink=rig2.blink(t, sp['k'] * 7 + sp['r'])),
            pv, flip=(sp['k'] % 2 == 1), xform=xf, strip=strip_fn(sp) if strip_fn else None)


def s12c_square_in(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#c8d6ff', rim_a=0.55)
    t0 = bar_t(24)
    lt = t - t0
    cam = Cam(1700, 1900, 0.6 + 0.08 * lt, 0.0, ref=(1700, 1900))
    square_bg(c, cam, t, 0.0, 0.3)
    with Save(c):
        cam.apply(c, 1.0)
        fountain(c, 1700, 2450, t)
        # three streams converge on the fountain
        u = smooth(ramp(t, t0, bar_t(24, 12)))
        specs = []
        for g_, (sx_, sy_) in enumerate(((300, 2350), (3100, 2350), (1700, 3300))):
            for k in range(6):
                tx = 1700 + (g_ - 1) * 500 + (k % 3 - 1) * 200
                ty = 2700 + (k // 3) * 170
                specs.append(dict(kind=(['king', 'skel', 'merchant', 'skel', 'peasant', 'woman'],
                                        ['knight', 'skel', 'priest', 'skel', 'guard', 'peasant_w'],
                                        ['skel', 'noble', 'skel', 'painter', 'skel', 'woman'])[g_][k],
                                  x=lerp(sx_ + (k % 3) * 120, tx, u), y=lerp(sy_ + (k // 3) * 120, ty, u),
                                  s=0.42 + 0.05 * (k // 3), r=k // 3, k=k + g_))
        draw_crowd(c, t, f, specs, 'macabre')
        # Death leaps onto the fountain
        j0, j1 = bar_t(24, 4), bar_t(24, 8)
        v = ramp(t, j0, j1)
        y = lerp(2650, 2070, ease_out(v, 2)) - math.sin(v * math.pi) * 380
        p = dance('fiddler', t)
        if t < j0:
            p.update(py=lerp(40, 170, smooth(ramp(t, t0, j0))))
        elif v < 1:
            p.update(py=-80, fLl=110, fRl=110)
        else:
            p.update(py=40 + 140 * pulse(t, j1, 0.01, 0.2))
        death(c, 1700, y, 0.62, t, f, p, eye_glow=0.9, fiddle=True, bowing=v >= 1)
    return {}


def s12d_breath(c, t, f):
    tz = bar_t(24, 12)
    cam = Cam(1700, 1600, 1.2 + 0.2 * smooth(ramp(t, tz, bar_t(25))), 0.0, ref=(1700, 1900))
    L = E1.square_layers()
    layer(c, cam, L['sky'], 0.15)
    with Save(c):
        cam.apply(c, 0.4)
        E.moon(c, 1700, 1450, 420, 1.3)
    with Save(c):
        cam.apply(c, 1.0)
        silhouette_layer(c, '#07060c', 1.0)
        fountain(c, 1700, 2450, t)
        p = P_(fLx=-90, fRx=90, py=30, hLx=-170, hLy=-300, hRx=170, hRy=-330, head=-0.3)
        death(c, 1700, 2070, 0.72, t, f, p, style=None, fiddle=False, bowing=False, shadow=False)
        c.restore()
    return dict(dim=0.2)


# ==================================================================== 13. THE GREAT DANCE
def s13a_drop(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.55)
    t0 = bar_t(25)
    lt = t - t0
    sx, sy = shake(t, t0, 26, 0.25, 21)
    cx = 1700 + 380 * math.sin(lt * 0.6)
    cy = lerp(1650, 1950, smooth(ramp(lt, 0, 1.3)))
    z = lerp(1.05, 0.64, ease_out(ramp(lt, 0, 1.4), 3))
    cam = Cam(cx + sx, cy + sy, z, 0.02 * math.sin(lt * 0.9), ref=(1700, 1900))
    lit = smooth(ramp(t, t0, t0 + 0.5))
    square_bg(c, cam, t, lit, 1.0)
    with Save(c):
        cam.apply(c, 1.0)
        fountain(c, 1700, 2450, t)
        op = ease_out_back(ramp(t, t0, t0 + 0.35), 1.4)
        death(c, 1700, 2070, 0.72, t, f, None, 'fiddler', open_=op, eye_glow=1.0, flutter=1.6)
        E.music_notes(c, t, 1700, 1500, 6, 3)
        specs = crowd_specs(1700, 2650, 4, 7, 250, 150, 0.46, skip=lambda x, y: abs(x - 1700) < 380 and y < 2700)
        draw_crowd(c, t, f, specs, 'grand')
    with Save(c):
        cam.apply(c, 1.5)
        # foreground dancers sweeping past (depth layer)
        bp = skia.Paint()
        bp.setImageFilter(skia.ImageFilters.Blur(9, 9))
        bp.setColorFilter(skia.ColorFilters.Blend(hexc('#0a0814', 0.75), skia.BlendMode.kSrcIn))
        c.saveLayer(None, bp)
        for k in range(2):
            x = 1100 + k * 1300 - 300 * lt
            skeleton(c, x, 3350, 0.9, t, f, dance('grand', t, 0.1 * k), v=k, shadow=False)
        c.restore()
        sparkle(c, 1700, 1700, t, t0, 2.5, '#ffe39a', 24, 5)
    return dict(flash=0.7 * pulse(t, t0, 0.01, 0.3))


def lineup(c, t, f, xform=None, strip=None, falling=None, cam_x=1300, ts=None):
    """the main cast side by side, each with its own style, accents in sync"""
    xs = [520, 820, 1120, 1420, 1720, 2020, 2320]
    for i, name in enumerate(MAIN_CAST):
        st = STYLE_OF[name]
        xf = xform(i) if xform else 0.0
        stp = strip(i) if strip else None
        tt = t if ts is None else ts
        p = dance(st, tt, 0.0)
        pv = dance(st, tt - 0.08, 0.0)
        ex = dict(joy=0.4, trance=0.5, mouth=0.3, blink=rig2.blink(t, i * 5))
        if name == 'king':
            ex = dict(fear=0.4, sad=0.4, mouth=0.2, blink=rig2.blink(t, 3))
        fig(c, name, xs[i], 2580 + (i % 2) * 40, 0.7, t, f, p, ex, pv, xform=xf, strip=stp)


def s13b_lineup(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.55)
    lt = t - bar_t(26)
    cam = Cam(900 + 600 * lt, 1960, 1.0, 0.0, ref=(1700, 1900))
    square_bg(c, cam, t, 1.0, 1.0)
    with Save(c):
        cam.apply(c, 1.0)
        specs = crowd_specs(1700, 2250, 2, 9, 230, 110, 0.36, seed=3)
        draw_crowd(c, t, f, specs, 'grand')
        lineup(c, t, f)
    return {}


def s13c_feet(c, t, f):
    """low angle: stomping feet - shoes, sabatons, bare bones - all on the kick"""
    lt = t - bar_t(27)
    cam = Cam(1300 + 160 * lt, 2560, 2.4, 0.0, ref=(1700, 1900))
    square_bg(c, cam, t, 1.0, 1.0)
    with Save(c):
        cam.apply(c, 1.0)
        names = ['knight', 'skel', 'peasant', 'skel', 'guard', 'skel', 'noble']
        for i, nm in enumerate(names):
            x = 520 + i * 300
            if nm == 'skel':
                skeleton(c, x, 2600, 0.7, t, f, dance('grand', t), v=i)
            else:
                dance_fig(c, nm, 'grand', x, 2600, 0.7, t, f, dict(joy=0.5))
        for k in range(7):
            dust_cloud(c, 520 + k * 300, 2600, t, bar_t(27) + (k % 4) * PERIOD, 0.3, 10, 50 + k)
    return {}


def s13d_ring(c, t, f):
    Fg.set_light(dx=0.0, dy=-1.0, rim='#ffcf8a', rim_a=0.5)
    lt = t - bar_t(27, 8)
    L = E1.square_layers()
    cam = Cam(1700, 2560, 0.72, 0.15 * math.sin(lt * 1.2) + 0.1, ref=(1700, 2500))
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['ground'], 0, 0)
        c.drawPath(ellipse(1700, 2600, 900, 380), fill('#ffd27a', 0.08, blur=60))
        specs = []
        rot_ = beat(t) * 0.3
        for k in range(12):
            a = k / 12 * 2 * math.pi + rot_
            specs.append(dict(kind=(['skel'] + MAIN_CAST)[k % 8], x=1700 + math.cos(a) * 820, y=2620 + math.sin(a) * 360,
                              s=0.38 + 0.12 * (math.sin(a) + 1) / 2, r=0, k=k))
        back = [s_ for s_ in specs if s_['y'] < 2620]
        front = [s_ for s_ in specs if s_['y'] >= 2620]
        draw_crowd(c, t, f, back, 'grand')
        death(c, 1700, 2640, 0.56, t, f, None, 'fiddler', open_=0.7, eye_glow=1.0)
        draw_crowd(c, t, f, front, 'grand')
    return {}


# ==================================================================== 14. TRANSFORMATION
def fall_piece(c, kind, x, y, t, t0, seed=0):
    dt = t - t0
    if dt < 0 or dt > 1.2:
        return
    vx = (_hash(seed, 1) - 0.5) * 500
    px = x + vx * dt
    py = y - 500 * dt + 2200 * dt * dt
    py = min(py, 2640)
    rr = dt * 6 * (1 if seed % 2 else -1)
    a = clamp(1 - (dt - 0.8) / 0.4)
    with Save(c):
        c.translate(px, py)
        c.rotate(math.degrees(rr))
        if kind == 'crown':
            skel.draw_crown(c, (0, 0), 0, 0.6, 0, a)
        elif kind == 'helm':
            c.drawPath(ellipse(0, 0, 70, 60), fill('#a8b1bc', a))
            c.drawPath(ellipse(0, 0, 70, 60), stroke(INK, 5, a))
        elif kind == 'chain':
            for k in range(10):
                q = (math.cos(k / 10 * 6.28) * 50, math.sin(k / 10 * 6.28) * 30)
                c.drawPath(ellipse(q[0], q[1], 7, 5), fill(GOLD, a))
        elif kind == 'purse':
            c.drawPath(ellipse(0, 0, 34, 40), fill('#7a4a22', a))
            c.drawPath(ellipse(0, 0, 34, 40), stroke(INK, 4, a))
        elif kind == 'hat':
            c.drawPath(ellipse(0, 0, 90, 22), fill('#cfa956', a))
            c.drawPath(ellipse(0, -20, 50, 30), fill('#c39a46', a))
        elif kind == 'kettle':
            c.drawPath(ellipse(0, 0, 80, 18), fill('#8a939e', a))
            c.drawPath(ellipse(0, -25, 50, 35), fill('#9aa3ae', a))
        elif kind == 'cross':
            c.drawRect(skia.Rect.MakeXYWH(-6, -30, 12, 60), fill('#8a5a2a', a))
            c.drawRect(skia.Rect.MakeXYWH(-20, -16, 40, 12), fill('#8a5a2a', a))


STRIP_T = lambda: [bar_t(28, 0), bar_t(28, 4), bar_t(28, 8), bar_t(28, 10), bar_t(28, 12), bar_t(28, 13), bar_t(28, 14)]
XFORM_T = lambda: [bar_t(29, 0) + k * PERIOD / 2 for k in range(7)]
PIECES = {'king': ['crown', 'chain'], 'knight': ['helm'], 'merchant': ['chain', 'purse'], 'priest': ['cross'],
          'peasant': ['hat'], 'peasant_w': [], 'guard': ['kettle']}


def s14a_strip(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.55)
    lt = t - bar_t(28)
    cam = Cam(900 + 600 * lt, 1960, 0.98, 0.0, ref=(1700, 1900))
    square_bg(c, cam, t, 1.0, 1.0)
    ST = STRIP_T()
    xs = [520, 820, 1120, 1420, 1720, 2020, 2320]
    with Save(c):
        cam.apply(c, 1.0)

        def strip(i):
            gone = t >= ST[i]
            name = MAIN_CAST[i]
            d = {}
            if gone:
                d = dict(hat=0, chain=0, purse=0, helm=0, breast=0, vambL=0, vambR=0, greaveL=0, greaveR=0,
                         rings=0, cape=0)
            return d

        def lineup_ch(i):
            return None
        for i, name in enumerate(MAIN_CAST):
            st = STYLE_OF[name]
            p = dance(st, t)
            pv = dance(st, t - 0.08)
            ch = dict(Fg.CAST[name])
            if t >= ST[i]:
                ch['hat'] = None if name != 'peasant_w' else ch['hat']
                ch['cross'] = False
            ex = dict(fear=0.5 if t >= ST[i] else 0.2, surprise=pulse(t, ST[i], 0.02, 0.5), trance=0.4, mouth=0.4,
                      blink=rig2.blink(t, i * 5), looky=0.6 * pulse(t, ST[i], 0.05, 0.6))
            fig(c, name, xs[i], 2580 + (i % 2) * 40, 0.7, t, f, p, ex, pv, ch=ch, strip=strip(i))
            for j, pc in enumerate(PIECES[name]):
                fall_piece(c, pc, xs[i], 2580 - 640, t, ST[i] + 0.04 * j, i * 3 + j)
            sparkle(c, xs[i], 2580 - 600, t, ST[i], 0.8, '#ffe39a', 8, i)
    return {}


def s14b_xform(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.55)
    lt = t - bar_t(29)
    cam = Cam(1950 - 600 * lt, 1960, 0.98, 0.0, ref=(1700, 1900))
    square_bg(c, cam, t, 1.0, 1.0)
    XT = XFORM_T()
    xs = [520, 820, 1120, 1420, 1720, 2020, 2320]
    with Save(c):
        cam.apply(c, 1.0)
        for i, name in enumerate(MAIN_CAST):
            xf = smooth(ramp(t, XT[i], XT[i] + 0.22))
            st = STYLE_OF[name] if xf < 1 else 'grand'
            p = dance(st, t)
            pv = dance(st, t - 0.08)
            ch = dict(Fg.CAST[name])
            ch['hat'] = None if name != 'peasant_w' else ch['hat']
            ch['cross'] = False
            strip_all = dict(hat=0, chain=0, purse=0, helm=0, breast=0, vambL=0, vambR=0, greaveL=0, greaveR=0,
                             rings=0, cape=0)
            fig(c, name, xs[i], 2580 + (i % 2) * 40, 0.7, t, f, p, dict(trance=0.6, mouth=0.4,
                                                                         blink=rig2.blink(t, i)), pv, ch=ch,
                xform=xf, strip=strip_all)
            dust_cloud(c, xs[i], 2580 - 350, t, XT[i], 0.6, 26, 60 + i, '#d8ccb0')
            sparkle(c, xs[i], 2580 - 500, t, XT[i], 1.0, '#e8f0ff', 10, i + 9)
    return dict(flash=0.15 * sum(pulse(t, x_, 0.01, 0.1) for x_ in XT))


def s14c_wave(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.55)
    t0 = bar_t(30)
    lt = t - t0
    cam = Cam(1700, 1950 - 60 * lt, 0.58, 0.0, ref=(1700, 1900))
    square_bg(c, cam, t, 1.0, 1.0)
    with Save(c):
        cam.apply(c, 1.0)
        fountain(c, 1700, 2450, t)
        death(c, 1700, 2070, 0.72, t, f, None, 'fiddler', open_=1.0, eye_glow=1.0)
        specs = crowd_specs(1700, 2650, 4, 7, 250, 150, 0.46, skip=lambda x, y: abs(x - 1700) < 380 and y < 2700,
                            seed=5)
        # transformation wave sweeps left -> right across the crowd in one bar
        xform_fn = lambda sp: smooth(ramp(t, t0 + (sp['x'] - 700) / 2000 * 1.4, t0 + (sp['x'] - 700) / 2000 * 1.4 + 0.2))
        strip_fn = lambda sp: dict(hat=0, chain=0, purse=0, helm=0, breast=0, vambL=0, vambR=0, greaveL=0, greaveR=0)
        draw_crowd(c, t, f, specs, 'grand', xform_fn=xform_fn, strip_fn=strip_fn)
        # wave front glow
        wx = 700 + (lt / 1.4) * 2000
        if 0 < lt < 1.6:
            c.drawRect(skia.Rect.MakeXYWH(wx - 80, 1900, 160, 1400), fill('#e8f0ff', 0.12, blur=50))
    return {}


# ==================================================================== 15-16. THE MOON - AND BACK INTO THE MURAL
def mural_town(c, t, f, painted=0.0, death_turn=0.0):
    """the final painting: a whole town dancing under an enormous moon (drawn in mural coordinates)"""
    L = E.charnel_wall()
    x0, y0, w, h = L['mural_rect']
    with Save(c):
        c.clipRect(skia.Rect.MakeXYWH(x0, y0, w, h))
        if painted > 0:
            fresco_layer(c, painted)
        c.drawRect(skia.Rect.MakeXYWH(x0, y0, w, h), lin_grad((0, y0), (0, y0 + h),
                                                               ['#0a0e2a', '#1e2652', '#4a3a6a', '#7a5a78']))
        r = rnd(5)
        for k in range(160):
            c.drawPath(ellipse(r.uniform(x0, x0 + w), r.uniform(y0, y0 + h * 0.6), 1.6, 1.6),
                       fill('#fff6dc', r.uniform(0.3, 0.9)))
        E.moon(c, 2240, 1460, 380, 1.3)
        for k in range(4):
            E.cloud(c, x0 + ((k * 700 + t * 40) % (w + 600)) - 300, 1250 + k * 90, 420, '#2a2a50', 0.55)
        for k in range(9):
            bx = x0 + ((k * 290 + t * (90 + 20 * k)) % (w + 200)) - 100
            by = 1250 + 120 * math.sin(k * 1.7 + t * 0.8)
            fl = math.sin(t * 14 + k) * 10
            c.drawPath(poly([(bx - 22, by - fl), (bx - 6, by - 4), (bx, by + 4), (bx + 6, by - 4), (bx + 22, by - fl),
                             (bx, by - 10)]), fill('#0c0a16'))
        # rooftop skyline (silhouettes)
        col = '#0c0a16'
        xx = x0 - 60
        rr = rnd(6)
        roofs = []
        while xx < x0 + w:
            ww = rr.uniform(130, 240)
            hh = rr.uniform(160, 320)
            base = 1960
            c.drawRect(skia.Rect.MakeXYWH(xx, base - hh * 0.5, ww, 400), fill(col))
            c.drawPath(poly([(xx - 14, base - hh * 0.5), (xx + ww / 2, base - hh), (xx + ww + 14, base - hh * 0.5)]),
                       fill(col))
            if rr.random() < 0.7:
                c.drawRect(skia.Rect.MakeXYWH(xx + ww * 0.35, base - hh * 0.42, 20, 28), fill('#ffcf6a', 0.9))
            roofs.append((xx + ww / 2, base - hh))
            xx += ww - 10
        # dancing silhouettes on the ridges and in the street
        silhouette_layer(c, '#0c0a16', 1.0)
        for i, (rx, ry) in enumerate(roofs):
            if i % 2 == 0 and abs(rx - 2240) > 60:
                skeleton(c, rx, ry + 10, 0.16, t, f, dance('grand', t, 0.02 * (i % 3)), v=i, shadow=False)
        c.restore()
        c.drawRect(skia.Rect.MakeXYWH(x0, 1990, w, 200), fill('#14121e'))
        for k in range(22):
            x = x0 + 60 + k * 112
            nm = (['skel', 'king', 'skel', 'knight', 'skel', 'merchant', 'skel', 'priest', 'skel', 'peasant'])[k % 10]
            if nm == 'skel':
                skeleton(c, x, 2135, 0.13, t, f, dance('grand', t), v=k, shadow=False)
            else:
                fig(c, nm, x, 2135, 0.13, t, f, dance('grand', t), dict(trance=0.5), shadow=False, xform=1.0)
        # Death on the highest ridge, framed by the moon
        p = dance('fiddler', t) if death_turn <= 0 else P_(fLx=-80, fRx=80, py=20, head=0.25 * death_turn,
                                                            hturn=0.0, jaw=0.2, hLx=-120, hLy=200, hRx=150, hRy=-40)
        death(c, 2240, 1810, 0.3, t, f, p, style='fiddler' if death_turn <= 0 else None, shadow=False,
              open_=0.8, eye_glow=1.0 + 2 * death_turn, bowing=death_turn <= 0)
        if painted > 0:
            c.restore()
            plaster_cracks(c, (x0, y0, w, h), 9, 0.5 * painted)
    return L


def s15_moon(c, t, f):
    t0 = bar_t(31)
    lt = t - t0
    L = E.charnel_wall()
    x0, y0, w, h = L['mural_rect']
    z = H / h * 1.02
    cx = lerp(1880, 2200, smoother(ramp(t, t0, bar_t(33))))
    cam = Cam(cx, y0 + h / 2, z, 0.0, ref=(cx, y0 + h / 2))
    with Save(c):
        cam.apply(c, 1.0)
        mural_town(c, t, f, 0.0)
    return {}


def s16_reveal(c, t, f):
    """pull back: the whole dance becomes the mural on the cemetery wall; the painted Death turns to the viewer"""
    t0 = bar_t(33)
    hit = bar_t(33, 12)
    L = E.charnel_wall()
    x0, y0, w, h = L['mural_rect']
    zin = H / h * 1.02
    out = smoother(ramp(t, t0, hit - 0.1))
    push = ease_in(ramp(t, hit + 0.35, 59.95), 1.6)
    cx = lerp(2160, 1500, out)
    cy = lerp(y0 + h / 2, 1700, out)
    z = lerp(zin, 0.42, out)
    # push back in to Death's painted face
    face = (2240, 1810 - 0.3 * 1080)
    if push > 0:
        z1 = z * (6.0 / z) ** push
        k_ = (z / z1) * (1 - push)
        cx = face[0] + (cx - face[0]) * k_
        cy = face[1] + (cy - face[1]) * k_
        z = z1
    cam = Cam(cx, cy, z, 0.0, ref=(1500, 1700))
    painted = smooth(ramp(t, t0 + 0.2, hit - 0.2))
    layer(c, cam, L['sky'], 0.2)
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['wall'], 0, 0)
        turn = smooth(ramp(t, hit, hit + 0.25))
        mural_town(c, t, f, painted, turn)
        E.candle(c, 600, 2260, t, 1.2, 3)
        E.light_pool(c, 600, 2240, 500, '#ffb347', 0.2)
        if t >= hit:
            sparkle(c, face[0], face[1], t, hit, 0.8, '#ffcf6a', 14, 7)
    layer(c, cam, L['arcade'], 1.25)
    return dict(flash=0.45 * pulse(t, hit, 0.01, 0.25),
                knock=sum(pulse(t, bar_t(34, s_), 0.005, 0.08) for s_ in (12, 13, 14, 15)))
