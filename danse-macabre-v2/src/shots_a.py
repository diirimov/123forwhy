"""V2 shots 0:00 - 0:31.8 : mirror hook, Paris 1424, the painter, the mural awakens, the king, the knight, the merchant."""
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

NARR_DEATH = bar_t(3)  # the word "DEATH" lands on the drop


def shake(t, t0, amp=14, decay=0.25, seed=1):
    if t < t0:
        return (0, 0)
    e = math.exp(-(t - t0) / decay) * amp
    return (noise1((t - t0) * 40, seed) * e, noise1((t - t0) * 40, seed + 5) * e)


def kick(t, decay=0.12):
    b = beat(t)
    return math.exp(-((b - math.floor(b)) * PERIOD) / decay)


def layer(c, cam, img, d, x=0, y=0):
    with Save(c):
        cam.apply(c, d)
        draw_img(c, img, x, y)


# ==================================================================== 1. MIRROR HOOK
def flick(t):
    """reflection flickers to a skull: frame 0 (loop), the 0.78 accent, the 2.544 accent, then fully at the drop"""
    if t < 0.09:
        return 1.0
    for t0, d in ((0.78, 0.07), (2.20, 0.05), (2.544, 0.16), (3.10, 0.08), (3.30, 0.05)):
        if t0 <= t < t0 + d:
            return 1.0
    return 1.0 if t >= NARR_DEATH else 0.0


def king_back(c, x, y, s, t, lean=0.0, crown=True):
    """the king seen from behind (over-the-shoulder foreground)"""
    with Save(c):
        c.translate(x, y)
        c.rotate(math.degrees(lean))
        c.scale(s, s)
        X = Fg.Ctx(0, s)
        cape = smooth_poly([(-330, 80), (-300, -260), (-160, -380), (160, -380), (300, -260), (330, 80), (380, 600),
                            (-380, 600)], True, 0.4)
        Fg.set_light(dx=0.0, dy=0.9, rim='#ffcf8a', rim_a=0.8)
        Fg.shaded(c, cape, '#4a0c14', X, 1.0, 1.0)
        col = smooth_poly([(-250, -260), (-120, -400), (120, -400), (250, -260), (200, -180), (-200, -180)], True, 0.5)
        Fg.shaded(c, col, '#8a8478', X, 0.6, 1.0)
        for k in range(8):
            c.drawPath(ellipse(-170 + k * 48, -280 + (k % 2) * 30, 5, 10), fill('#111111'))
        hd = smooth_poly([(-95, -360), (-125, -470), (-110, -590), (-40, -650), (40, -650), (110, -590), (125, -470),
                          (95, -360), (60, -300), (0, -320), (-60, -300)], True, 0.55)
        Fg.shaded(c, hd, '#6a645c', X, 1.0, 1.0)
        for k in range(14):
            q = P()
            x0 = -90 + k * 13
            q.moveTo(x0 * 0.6, -640)
            q.quadTo(x0 * 1.1, -480, x0 * 0.9 + 6 * math.sin(t * 2 + k), -320)
            c.drawPath(q, stroke('#3a3630', 2.2, 0.8))
        Fg.set_light(dx=0.5, dy=-0.7, rim='#ffcf8a', rim_a=0.45)
        if crown:
            skel.draw_crown(c, (0, -640), 0.0, 1.05, 0)


def mirror_room_bg(c, cam, t, candles_out=None):
    L = E.mirror_chamber()
    layer(c, cam, L['wall'], 0.9)
    with Save(c):
        cam.apply(c, 0.9)
        for k, (x, y) in enumerate(((560, 1500), (1840, 1500), (500, 1200), (1900, 1200))):
            if candles_out and t > candles_out[k]:
                dt = t - candles_out[k]
                if dt < 1.0:
                    c.drawPath(ellipse(x + dt * 20, y - 40 - dt * 120, 14 + dt * 30, 22 + dt * 40), fill('#b8b0c0', 0.3 * (1 - dt), blur=10))
                c.drawRect(skia.Rect.MakeXYWH(x - 11, y, 22, 80), fill('#efe6cf'))
                continue
            E.candle(c, x, y, t, 1.4, k)
            E.light_pool(c, x, y - 20, 380, '#ffb347', 0.22)
    return L


def reflection(c, L, t, f, k_skel, lean_in=0.0, jaw=0.0, crack=0.0):
    glass = L['glass']
    with Save(c):
        c.clipPath(glass, doAntiAlias=True)
        c.drawRect(skia.Rect.MakeXYWH(700, 600, 1000, 1500), lin_grad((0, 600), (0, 2000), ['#2a2436', '#141020']))
        # mirrored candles
        for k, x in enumerate((900, 1500)):
            E.candle(c, x, 1450, t + 3, 1.0, k + 7)
        # the reflected king (or what lives in the mirror)
        sway = math.sin(t * 1.3) * 0.04
        p = P_(hRx=70 - 40 * smooth(ramp(t, 0.3, 0.9)), hRy=-300 + 60 * math.sin(t * 2), hLx=-30, hLy=290,
               head=sway + 0.05 * lean_in, lookx=0.0, curl=0.6, jaw=jaw, lean=0.05 * lean_in)
        late = 0.0
        if k_skel < 0.5:
            ex = dict(smug=0.8 * (1 - smooth(ramp(t, 1.8, 2.6))), surprise=smooth(ramp(t, 2.6, 3.3)) * 0.6,
                      blink=blink(t, 4), lookx=0.0)
            fig(c, 'king', 1190, 2300 + 30 * lean_in, 1.2, t, f, p, ex, shadow=False, ch=dict(Fg.CAST['king'], cape=None))
        else:
            # skeleton king: grins, leans toward the glass on the drop
            ch = dict(Fg.CAST['king'], cape=None)
            fig(c, 'king', 1190, 2300 + 30 * lean_in, 1.2, t, f, p, {}, shadow=False, ch=ch, xform=1.0)
            J = rig2.solve(p, ch['body'])
            hc = (1190 + J['headc'][0] * 1.2, 2300 + 30 * lean_in + J['headc'][1] * 1.2)
            skel.draw_crown(c, (hc[0], hc[1] - 150), 0.1, 1.0, f)
            for s_ in (-1, 1):
                c.drawPath(ellipse(hc[0] + s_ * 26, hc[1] - 2, 16, 16), fill('#ffb347', 0.8, blur=8))
                c.drawPath(ellipse(hc[0] + s_ * 26, hc[1] - 2, 5, 6), fill('#fff3c8'))
        # glass sheen + tint
        c.drawRect(skia.Rect.MakeXYWH(700, 600, 1000, 1500), fill('#9ab0d8', 0.10))
        sp = poly([(860, 700), (960, 700), (760, 1900), (700, 1900)])
        c.drawPath(sp, fill('#ffffff', 0.07))
        if crack > 0:
            r = rnd(9)
            cx_, cy_ = 1190, 1180
            for k in range(14):
                a = k / 14 * 2 * math.pi + r.uniform(-0.1, 0.1)
                cp = P()
                cp.moveTo(cx_, cy_)
                x, y = cx_, cy_
                for j in range(6):
                    L_ = r.uniform(60, 140) * crack
                    a += r.uniform(-0.35, 0.35)
                    x += math.cos(a) * L_
                    y += math.sin(a) * L_
                    cp.lineTo(x, y)
                c.drawPath(cp, stroke('#ffffff', 3, 0.8))
                c.drawPath(cp, stroke('#0a0a14', 1.2, 0.8))
            for k in range(3):
                c.drawPath(ellipse(cx_, cy_, 40 + k * 70 * crack, 40 + k * 70 * crack), stroke('#ffffff', 2, 0.35))
    draw_img(c, L['frame'], 0, 0)


def s01a_mirror(c, t, f):
    Fg.set_light(dx=0.5, dy=-0.7, rim='#ffcf8a', rim_a=0.45)
    push = smoother(ramp(t, 0.0, NARR_DEATH))
    z = lerp(0.82, 1.22, push)
    cy = lerp(1420, 1260, push)
    sx, sy = shake(t, NARR_DEATH, 30, 0.3, 4)
    cam = Cam(1200 + sx, cy + sy, z, 0.0, ref=(1200, 1350))
    L = mirror_room_bg(c, cam, t)
    recoil = ease_out(ramp(t, NARR_DEATH, NARR_DEATH + 0.25), 3)
    with Save(c):
        cam.apply(c, 1.0)
        k = flick(t)
        lean_in = smooth(ramp(t, 1.8, 3.3)) * (1 - recoil)
        jaw = 0.9 * pulse(t, NARR_DEATH, 0.02, 0.5) + 0.3 * math.sin(t * 9) ** 2 * (t > NARR_DEATH)
        reflection(c, L, t, f, k, lean_in, jaw, ease_out(ramp(t, NARR_DEATH, NARR_DEATH + 0.12)))
        if t >= NARR_DEATH:
            sparkle(c, 1190, 1180, t, NARR_DEATH, 2.2, '#e8f0ff', 18, 3)
    with Save(c):
        cam.apply(c, 1.35)
        king_back(c, 960 - 120 * recoil, 2600 + 250 * recoil - 60 * lean_in, 1.0 + 0.15 * lean_in, t,
                  -0.12 * recoil + 0.03 * lean_in)
    return dict(flash=0.55 * pulse(t, NARR_DEATH, 0.01, 0.25) + 0.25 * (flick(t) if t < NARR_DEATH and t > 0.1 else 0))


def s01b_reaction(c, t, f):
    """front close-up: the king stumbles back, terrified; candles die on the 16ths behind him"""
    Fg.set_light(dx=-0.5, dy=-0.6, rim='#ffcf8a', rim_a=0.5)
    t0 = bar_t(3, 8)
    lt = t - t0
    cam = Cam(1200, 1250 - 30 * lt, 1.6 - 0.1 * lt, 0.0, ref=(1200, 1350))
    outs = [t0 + 0.2, t0 + 0.35, t0 + 0.5, t0 + 0.6]
    L = mirror_room_bg(c, cam, t, outs)
    with Save(c):
        cam.apply(c, 1.0)
        back = ease_out(ramp(t, t0, t0 + 0.5), 2)
        p = P_(py=40 + 60 * back, lean=-0.18 * back, hLx=-120, hLy=-60 + 60 * back, hRx=150, hRy=-110,
               head=-0.15 + 0.05 * math.sin(t * 25) * (1 - back * 0.5), curl=0.9, lookx=0.3, jaw=0.4)
        fig(c, 'king', 1150, 2350, 1.25, t, f, p, dict(fear=1.0, mouth=0.8, blink=0.0), shadow=False)
    wipe_dark(c, 0.0)
    return {}


# ==================================================================== 2. PARIS, 1424
def paris_bg(c, cam, t, bells=True):
    L = E.paris_street()
    with Save(c):
        cam.apply(c, 0.3)
        draw_img(c, L['sky'], 0, 0)
        E.cloud(c, 600 + t * 25, 700, 600, '#3a3a66', 0.45)
        if bells:
            for k, bx in enumerate((1246, 1554)):
                sw = 0.5 * math.sin(beat(t) * math.pi + k * math.pi)
                E.bell(c, bx, 1240, sw, 0.32)
    layer(c, cam, L['street'], 0.8)
    return L


def procession(c, t, f, x0, y, s, speed=120, n=7):
    """mourners with candles and a coffin crossing left -> right, stepping on the beat"""
    b = beat(t)
    for k in range(n):
        x = x0 + t * speed - k * 170 * s / 0.55
        ph = b * 0.5 + k * 0.5
        if k in (2, 3):
            mourner(c, x, y, s, ph, candle=False, carry=True, t=t)
        else:
            mourner(c, x, y, s, ph, candle=True, t=t)
    cx = x0 + t * speed - 2.5 * 170 * s / 0.55
    coffin(c, cx + 60 * s, y - 700 * s, s * 1.3, pulse(t, bar_t(5, 7), 0.01, 0.15))


def s02a_paris(c, t, f):
    lt = t - bar_t(4)
    cam = Cam(1400 + 30 * lt, 1450 - 25 * lt, 0.74 + 0.03 * lt, 0.0, ref=(1400, 1450))
    paris_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        E.fog(c, t, 2050, 2800, 5, 0.22, '#8a90b8', 1.4, 25)
        procession(c, t - bar_t(4), f, 1350, 2350, 0.72, 120)
        E.fog(c, t * 1.2, 2400, 2800, 9, 0.18, '#9aa0c8', 1.2, 40)
    return {}


def s02b_track(c, t, f):
    """tracking shot along the procession; a skeletal shadow walks with them on the wall"""
    lt = t - bar_t(5)
    cam = Cam(1150 + 150 * lt, 1850, 1.25, 0.0, ref=(1400, 1450))
    paris_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        # wall shadow of Death (grows from the coffin accent)
        a = smooth(ramp(t, bar_t(5, 7), bar_t(5, 12)))
        if a > 0:
            shadow_layer(c, 0.5 * a, 10)
            death(c, 1250 + 150 * lt, 2050, 0.95, t, f, walk(150 * lt * 1.6, 160, yaw=0.7), style=None, shadow=False,
                  fiddle=False, bowing=False)
            c.restore()
        procession(c, t - bar_t(4), f, 1350, 2420, 0.9, 120)
        E.fog(c, t * 1.2, 2450, 2800, 9, 0.2, '#9aa0c8', 1.2, 40)
    return {}


# ==================================================================== 3. THE PAINTER  /  4. THE MURAL AWAKENS
MURAL_PAIRS = [('king', 0), ('bishop', 1), ('knight', 2), ('merchant', 3), ('peasant', 4)]


def mural_frieze(c, t, f, painted_death=1.0, awake=0.0):
    """classic Danse Macabre frieze painted on the charnel wall (fresco look). Death #6 is the one that awakens."""
    L = E.charnel_wall()
    x0, y0, w, h = L['mural_rect']
    with Save(c):
        c.clipRect(skia.Rect.MakeXYWH(x0, y0, w, h))
        fresco_layer(c, 1.0)
        c.drawRect(skia.Rect.MakeXYWH(x0, y0, w, h), fill('#d9c7a0'))
        c.drawRect(skia.Rect.MakeXYWH(x0, y0 + h - 160, w, 160), fill('#8a7a5a'))
        names = ['king', 'priest', 'knight', 'merchant', 'peasant']
        for k in range(4):
            x = x0 + 170 + k * 470
            pd = P_(fLx=-90, fRx=80, fRl=60, hLx=-160, hLy=-40, hRx=160, hRy=60, head=0.2, py=30, curl=0.3)
            skeleton(c, x, y0 + h - 60, 0.62, 0, f, pd, shadow=False, v=k)
            ph = P_(fLx=-60, fRx=60, hLx=-150, hLy=60, hRx=60, hRy=230, head=-0.1, py=10)
            fig(c, names[k], x + 200, y0 + h - 60, 0.6, 0, f, ph, dict(sad=0.6), shadow=False)
        c.drawRect(skia.Rect.MakeXYWH(x0, y0, w, h), fill('#c8b088', 0.25))
        c.restore()
        plaster_cracks(c, (x0, y0, w, h), 5, 0.4)
        # banner text band (painted inscription)
        c.drawRect(skia.Rect.MakeXYWH(x0, y0, w, 70), fill('#6a2a1a', 0.85))
        f_ = font('Unifraktur.ttf', 52)
        c.drawString('La Danse Macabre', x0 + 40, y0 + 52, f_, fill('#e8d8a8', 0.9))
        c.drawString('·  Anno Domini MCCCCXXIV  ·', x0 + 1300, y0 + 52, f_, fill('#e8d8a8', 0.9))
    return L


def s03a_painter(c, t, f):
    Fg.set_light(dx=-0.6, dy=-0.6, rim='#c8d6ff', rim_a=0.5)
    lt = t - bar_t(6)
    L = E.charnel_wall()
    cam = Cam(1900 - 60 * lt, 1700, 0.82 + 0.02 * lt, 0.0, ref=(1800, 1700))
    layer(c, cam, L['sky'], 0.2)
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['wall'], 0, 0)
        mural_frieze(c, t, f)
        death_painting(c, t, f, reveal=paint_reveal(t), awake=0.0)
        # ladder + painter
        draw_ladder(c, 2330, 2320)
        bp = painter_pose(t)
        fig(c, 'painter', 2390, 1960, 0.78, t, f, bp, dict(trance=0.2, lookx=-1, looky=-0.3, blink=blink(t, 2)),
            shadow=False, hold=brush_hold)
        E.light_pool(c, 2250, 1500, 520, '#ffb347', 0.18)
        E.candle(c, 2150, 2240, t, 1.2, 4)
    layer(c, cam, L['arcade'], 1.25)
    with Save(c):
        cam.apply(c, 1.3)
        E.fog(c, t, 2500, 3000, 3, 0.15, '#8a90b8', 1.3, 30)
    return {}


def paint_reveal(t):
    """the Death figure is painted stroke by stroke on the beats of bar 6-7"""
    b = beat(t) - beat(bar_t(6))
    return clamp(math.floor(b * 1.0 + 1) / 7.0) if b >= 0 else 0.0


def painter_pose(t):
    b = beat(t)
    ph = b - math.floor(b)
    stroke_ = math.exp(-ph * 4)
    return P_(fLx=-60, fRx=80, fRl=0, py=10, hRx=-150 - 40 * stroke_, hRy=-220 + 80 * ph, hLx=-80, hLy=160,
              lean=-0.12, head=-0.18, curl=0.8, yaw=-0.5)


def brush_hold(c, J):
    wr = J['wrR']
    a = J['haR']
    tip = add(wr, rot((90, -8), a))
    c.drawLine(wr[0], wr[1], tip[0], tip[1], stroke(INK, 12))
    c.drawLine(wr[0], wr[1], tip[0], tip[1], stroke('#8a5a2a', 7))
    c.drawPath(ellipse(tip[0], tip[1], 9, 9), fill('#1a1414'))


def draw_ladder(c, x, base):
    for sx in (-70, 70):
        c.drawLine(x + sx - 20, base, x + sx + 30, base - 900, stroke(INK, 20))
        c.drawLine(x + sx - 20, base, x + sx + 30, base - 900, stroke('#6a4424', 14))
    for k in range(8):
        y = base - 60 - k * 110
        xx = x + 25 * (k * 110 / 900)
        c.drawLine(xx - 70, y, xx + 70, y, stroke('#6a4424', 10))


DEATH_MURAL_X = 2280


def death_painting(c, t, f, reveal=1.0, awake=0.0, out=0.0):
    """the Death figure on the wall: painted (fresco) until it awakens; reveal = how much is painted"""
    L = E.charnel_wall()
    x0, y0, w, h = L['mural_rect']
    base_y = y0 + h - 40
    if out >= 1:
        return
    with Save(c):
        c.clipRect(skia.Rect.MakeXYWH(x0, y0 + 70, w, h - 70))
        if reveal < 1:
            c.clipRect(skia.Rect.MakeXYWH(x0, y0, w, (h + 200) * reveal))
        fresco_layer(c, 1.0 - 0.0 * awake)
        p = P_(fLx=-80, fRx=90, hLx=-170, hLy=-140, hRx=160, hRy=60, head=lerp(0.25, -0.1, awake),
               hturn=lerp(-0.6, 0.0, awake), py=20, jaw=0.2 + 0.5 * awake)
        death(c, DEATH_MURAL_X, base_y, 0.74, t, f, p, style=None, shadow=False, fiddle=False, bowing=False,
              eye_glow=awake, flutter=0.2 + awake)
        c.restore()


def s03b_brush(c, t, f):
    """close: the brush paints the final eye socket; the painter steps back and admires"""
    Fg.set_light(dx=-0.6, dy=-0.6, rim='#c8d6ff', rim_a=0.5)
    lt = t - bar_t(7)
    L = E.charnel_wall()
    cam = Cam(2260 + 40 * lt, 1450 + 40 * lt, 1.55 - 0.18 * smooth(ramp(lt, 0.9, 1.7)), 0.0, ref=(1800, 1700))
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['wall'], 0, 0)
        mural_frieze(c, t, f)
        death_painting(c, t, f, 1.0, 0.0)
        step_back = smooth(ramp(t, bar_t(7, 8), bar_t(7, 11)))
        p = painter_pose(t)
        if step_back > 0:
            p = blend(p, P_(fLx=-90, fRx=90, py=20, hRx=-60, hRy=-210, hLx=-60, hLy=230, head=0.15, yaw=-0.2,
                            curl=0.6, lean=0.05), step_back)
        fig(c, 'painter', 2470 + 120 * step_back, 2060 + 120 * step_back, 0.95, t, f, p,
            dict(trance=0.2 * (1 - step_back), joy=0.6 * step_back, lookx=-1, looky=-0.3, blink=blink(t, 2)),
            shadow=False, hold=brush_hold)
        E.light_pool(c, 2250, 1500, 520, '#ffb347', 0.2)
    return {}


def s04_awaken(c, t, f):
    """the painted skeleton turns its head, steps out of the wall, draws its fiddle and plays the climbing run"""
    Fg.set_light(dx=-0.6, dy=-0.6, rim='#c8d6ff', rim_a=0.6)
    t0 = bar_t(8)
    lt = t - t0
    L = E.charnel_wall()
    sx, sy = shake(t, bar_t(8, 4), 10, 0.25, 6)
    cam = Cam(2150 + sx, 1720 + sy, 1.0 - 0.1 * smooth(ramp(lt, 0.8, 1.7)), 0.0, ref=(1800, 1700))
    layer(c, cam, L['sky'], 0.2)
    step_out = smooth(ramp(t, bar_t(8, 4), bar_t(8, 7)))
    awake = smooth(ramp(t, t0, t0 + 0.2))
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['wall'], 0, 0)
        mural_frieze(c, t, f)
        x0, y0, w, h = L['mural_rect']
        if step_out < 0.5:
            death_painting(c, t, f, 1.0, awake)
        else:
            # empty silhouette left on the wall
            with Save(c):
                c.clipRect(skia.Rect.MakeXYWH(x0, y0 + 70, w, h - 70))
                c.drawPath(ellipse(DEATH_MURAL_X, y0 + h - 380, 140, 380), fill('#b8a684', 0.8))
        # painter falls back off the ladder
        fall = ease_in(ramp(t, bar_t(8, 3), bar_t(8, 7)), 2)
        with Save(c):
            c.rotate(25 * fall, 2330, 2320)
            draw_ladder(c, 2330, 2320)
        pp = P_(fLx=-100, fRx=60, fRl=80 * fall, py=40, lean=-0.4 * fall, hLx=-150, hLy=-200, hRx=160, hRy=-200,
                head=-0.3 * fall, curl=0.9)
        fig(c, 'painter', 2420 + 260 * fall, 1960 + 360 * fall, 0.78, t, f, pp,
            dict(fear=1.0, mouth=0.9, lookx=-1), shadow=fall > 0.9)
        if step_out >= 0.5:
            # Death, now real, steps forward out of the wall and draws the fiddle
            draw_t = bar_t(8, 8)
            playing = t >= draw_t
            p = dance('fiddler', t) if playing else P_(fLx=-80, fRx=90, hLx=-170, hLy=-100, hRx=160, hRy=40,
                                                          head=-0.15, py=30, jaw=0.4)
            s_ = lerp(0.74, 0.92, step_out)
            death(c, DEATH_MURAL_X - 120 * step_out, lerp(y0 + h - 40, 2520, step_out), s_, t, f, p,
                  style='fiddler' if playing else None, fiddle=playing, bowing=playing, eye_glow=1.0,
                  fiddle_down=1 - smooth(ramp(t, draw_t, draw_t + 0.25)) if playing else 1.0)
            if playing:
                E.music_notes(c, t, DEATH_MURAL_X - 200, 1700, 5, 2)
        sparkle(c, DEATH_MURAL_X, y0 + 330, t, t0, 1.6, '#ffcf6a', 14, 2)
        dust_cloud(c, DEATH_MURAL_X, 2100, t, bar_t(8, 5), 1.0, 40, 3, '#c8b890')
    layer(c, cam, L['arcade'], 1.25)
    return dict(flash=0.35 * pulse(t, t0, 0.01, 0.2))


# ==================================================================== 5-6. THE KING
def throne_bg(c, cam, t):
    L = E1.throne_layers()
    with Save(c):
        cam.apply(c, 0.85)
        draw_img(c, L['room'], 0, 0)
        for k, (x, y) in enumerate(((300, 1500), (2100, 1500), (900, 1350), (1500, 1350))):
            E.candle(c, x, y, t, 1.2, k)
            E.light_pool(c, x, y, 420, '#ffb347', 0.18)
        E.dust(c, t, 0, 400, 2400, 2000, 50, 3, '#ffd9a0', 0.35)
    return L


def guard_hold(c, J, alpha=1.0, drop=None):
    """halberd held in both hands"""
    a = J['wrL']
    b_ = J['wrR']
    d = ang(a, b_)
    top = add(b_, rot((380, 0), d))
    bot = add(a, rot((-240, 0), d))
    c.drawLine(bot[0], bot[1], top[0], top[1], stroke(INK, 14, alpha))
    c.drawLine(bot[0], bot[1], top[0], top[1], stroke('#6a4424', 9, alpha))
    ax = poly([top, add(top, rot((-40, -50), d)), add(top, rot((-110, -60), d)), add(top, rot((-110, 10), d))])
    c.drawPath(ax, fill('#a8b1bc', alpha))
    c.drawPath(ax, stroke(INK, 4, alpha))


def s05a_enter(c, t, f):
    Fg.set_light(dx=-0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.4)
    lt = t - bar_t(9)
    cam = Cam(1200, 1700, 0.82 + 0.03 * lt, 0.0, ref=(1200, 1700))
    L = throne_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['throne'], 0, 0)
        # king stands at the throne and commands (points on the fiddle calls)
        b = beat(t) - beat(bar_t(9))
        pt = pulse(t, bar_t(9), 0.05, 0.4) + pulse(t, bar_t(9, 4), 0.05, 0.4)
        pk = P_(py=20, hRx=lerp(60, 230, clamp(pt)), hRy=lerp(250, -140, clamp(pt)), hLx=-60, hLy=230, lean=0.06 * pt,
                head=0.1 * pt, lookx=0.8, jaw=0.5 * pt, curl=0.2)
        fig(c, 'king', 1200, 2010, 0.62, t, f, pk, dict(anger=0.9, mouth=0.5 * clamp(pt), blink=blink(t, 5)))
        # guards step forward
        g = smooth(ramp(t, bar_t(9, 8), bar_t(10)))
        for k, gx in enumerate((900, 1500)):
            pg = walk(120 * g * (1 if k else -1), 120, yaw=0.0, arms=0.0)
            pg.update(hLx=-80, hLy=150, hRx=110, hRy=60, curl=0.9)
            fig(c, 'guard', gx + (60 * g if k == 0 else -60 * g), 2150 + 140 * g, 0.62, t, f, pg,
                dict(anger=0.5, lookx=-0.6, blink=blink(t, 7 + k)), hold=guard_hold, flip=k == 1)
        # Death strides in from the foreground, playing
        dist_ = 260 * lt
        pd = walk(dist_, 160, yaw=0.6, arms=0.0)
        death(c, 500 + dist_ * 0.9, 2620 - 60 * lt, 0.78, t, f, pd, style=None, eye_glow=0.8, sway=-30)
    return {}


def s05b_guards(c, t, f):
    """guards advance on the fiddle calls - their feet start tapping on the responses"""
    Fg.set_light(dx=-0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.4)
    lt = t - bar_t(10)
    cam = Cam(1250 + 40 * lt, 1950, 1.05, 0.0, ref=(1200, 1700))
    L = throne_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['throne'], 0, 0)
        twitch = smooth(ramp(t, bar_t(10, 8), bar_t(10, 12)))
        for k, gx in enumerate((1380, 1640)):
            pg = blend(walk(-90 * lt, 110, arms=0.0), dance('shuffle_g' if False else 'king', t, 0.05 * k, 0.6), twitch * 0.7)
            pg.update(hLx=-80, hLy=150, hRx=110, hRy=60, curl=0.9)
            fig(c, 'guard', gx - 60 * lt, 2430 + 40 * k, 0.72, t, f, pg,
                dict(anger=0.6 * (1 - twitch), surprise=0.7 * twitch, looky=0.6 * twitch, blink=blink(t, 3 + k)),
                hold=guard_hold, flip=True)
        death(c, 820, 2480, 0.8, t, f, None, 'fiddler', eye_glow=0.7)
        E.music_notes(c, t, 820, 1700, 4, 5)
    return {}


def s06a_retreat(c, t, f):
    Fg.set_light(dx=-0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.4)
    lt = t - bar_t(11)
    cam = Cam(1200, 1720, 0.8, 0.0, ref=(1200, 1700))
    L = throne_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['throne'], 0, 0)
        stand = smooth(ramp(t, bar_t(11), bar_t(11, 6)))
        pk = blend(P_(py=180, hLx=-150, hLy=120, hRx=150, hRy=120), P_(py=20, hLx=-120, hLy=60, hRx=120, hRy=60,
                                                                       lean=-0.1), stand)
        fig(c, 'king', 1200, 2010, 0.62, t, f, pk, dict(fear=0.8, mouth=0.5, lookx=-0.5, blink=blink(t, 5)))
        drop_t = bar_t(11, 8)
        for k, gx in enumerate((1450, 1750)):
            back = 220 * lt
            pg = dance('macabre', t, 0.06 * k, 0.6)
            fig(c, 'guard', gx + back * (0.7 + 0.3 * k), 2400 + 40 * k, 0.7, t, f, pg,
                dict(fear=0.8, mouth=0.6, lookx=-1, blink=blink(t, 3 + k)), flip=True,
                hold=(lambda c_, J: guard_hold(c_, J)) if t < drop_t else None)
            if t >= drop_t:
                # dropped halberd clattering on the floor
                u = ease_out_back(ramp(t, drop_t, drop_t + 0.3), 1.2)
                x_ = gx + (220 * (drop_t - bar_t(11))) * (0.7 + 0.3 * k)
                c.drawLine(x_ - 300, 2440 + 40 * k - 300 * (1 - u), x_ + 200, 2440 + 40 * k - 60 * (1 - u),
                           stroke(INK, 12))
                c.drawLine(x_ - 300, 2440 + 40 * k - 300 * (1 - u), x_ + 200, 2440 + 40 * k - 60 * (1 - u),
                           stroke('#6a4424', 7))
        death(c, 640, 2500, 0.8, t, f, None, 'fiddler', eye_glow=0.8)
    return {}


def s06b_crown(c, t, f):
    """close: the crown slips, falls, rings on the stone - the king begins to dance"""
    Fg.set_light(dx=-0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.5)
    t_slip, t_land = bar_t(12), bar_t(12, 4)
    lt = t - bar_t(12)
    follow = smooth(ramp(t, t_slip, t_land))
    cam = Cam(1200, lerp(1500, 1850, follow) - 250 * smooth(ramp(t, t_land + 0.1, bar_t(12, 10))),
              lerp(1.7, 1.25, smooth(ramp(t, t_land, bar_t(12, 10)))), 0.0, ref=(1200, 1700))
    L = throne_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        draw_img(c, L['throne'], 0, 0)
        dance_t = bar_t(12, 9)
        pk = P_(py=30, hLx=-110, hLy=40, hRx=110, hRy=40, head=0.15 + 0.2 * follow, lookx=0.0, looky=follow,
                curl=0.8)
        if t >= dance_t:
            pk = blend(pk, dance('king', t), smooth(ramp(t, dance_t, dance_t + 0.3)))
        fig(c, 'king', 1200, 2300, 0.85, t, f, pk, dict(fear=0.7, sad=0.5, mouth=0.3, looky=follow,
                                                        blink=blink(t, 5)),
            ch=dict(Fg.CAST['king'], hat=None))
        # crown path: falls from head, bounces
        hx, hy = 1200, 2300 - 0.85 * 1010
        if t < t_land:
            u = ease_in(ramp(t, t_slip, t_land), 2)
            pos = (hx + 120 * u, lerp(hy, 2290, u))
            rot_ = 3.0 * u
        else:
            dt = t - t_land
            bounce = abs(math.sin(dt * 12)) * 60 * math.exp(-dt * 5)
            pos = (hx + 120 + 80 * (1 - math.exp(-dt * 4)), 2290 - bounce)
            rot_ = 3.0 + 0.4 * math.sin(dt * 12) * math.exp(-dt * 4)
        skel.draw_crown(c, pos, rot_, 0.9, f)
        sparkle(c, pos[0], pos[1], t, t_land, 1.2)
        if t > bar_t(12, 6):
            death(c, 1700, 2350, 0.85, t, f, None, 'fiddler', eye_glow=0.8)
    return {}


# ==================================================================== 7-8. THE KNIGHT
def court_bg(c, cam, t):
    L = E1.courtyard_layers()
    with Save(c):
        cam.apply(c, 0.8)
        draw_img(c, L['main'], 0, 0)
        for k, x in enumerate((700, 1900)):
            E.torch(c, x, 1500, t, 1.3, k)
            E.light_pool(c, x, 1480, 600, '#ff9a3c', 0.22)
        E.fog(c, t, 2200, 2600, 5, 0.12)
    return L


def sword_hold(c, J, a_off=-1.3, length=430):
    wr = J['wrR']
    sa = J['haR'] + a_off
    tip = (wr[0] + math.cos(sa) * length, wr[1] + math.sin(sa) * length)
    c.drawLine(wr[0], wr[1], tip[0], tip[1], stroke(INK, 22))
    c.drawLine(wr[0], wr[1], tip[0], tip[1], stroke('#e2e8f0', 13))
    c.drawLine(wr[0], wr[1], tip[0], tip[1], stroke('#ffffff', 3, 0.7))
    g = (math.cos(sa + 1.57) * 44, math.sin(sa + 1.57) * 44)
    c.drawLine(wr[0] - g[0], wr[1] - g[1], wr[0] + g[0], wr[1] + g[1], stroke(INK, 18))
    c.drawLine(wr[0] - g[0], wr[1] - g[1], wr[0] + g[0], wr[1] + g[1], stroke(GOLD_DK, 12))
    return tip


def s07_duel(c, t, f):
    """drop 2: the knight draws (shing), stomps forward, thrusts - Death flicks the sword away with its bow"""
    Fg.set_light(dx=0.5, dy=-0.7, rim='#ffb070', rim_a=0.55)
    t0 = bar_t(13)
    lt = t - t0
    sx, sy = shake(t, t0, 18, 0.2, 9)
    cam = Cam(1300 + sx + 40 * math.sin(lt), 1880 + sy, 0.88 + 0.04 * lt, 0.0, ref=(1300, 1950))
    court_bg(c, cam, t)
    disarm = bar_t(14, 7)
    with Save(c):
        cam.apply(c, 1.0)
        # knight: draw on the drop, heavy stomps forward on beats, thrusts on bar 14
        draw_ = smooth(ramp(t, t0, t0 + 0.18))
        stomps = sum(1 for k in range(1, 8) if t > t0 + k * PERIOD)
        adv = min(stomps, 4) * 50
        pk = dance('knight', t)
        pk['hRx'], pk['hRy'] = lerp(-60, 140, draw_), lerp(150, -200, draw_)
        thr = 0.0
        if t > bar_t(14):
            for k_ in (bar_t(14), bar_t(14, 4)):
                thr = max(thr, pulse(t, k_, 0.08, 0.25))
            pk['hRx'], pk['hRy'] = lerp(pk['hRx'], 260, thr), lerp(pk['hRy'], -20, thr)
            pk['lean'] = 0.15 * thr
        holding = t < disarm
        ex = dict(smug=0.8 if t < bar_t(14) else 0.0, anger=0.6 if t >= bar_t(14) and holding else 0,
                  surprise=1.0 if not holding else 0, mouth=0.6 if not holding else 0.0, blink=blink(t, 11))
        fig(c, 'knight', 900 + adv, 2520, 0.82, t, f, pk, ex,
            hold=(lambda c_, J: sword_hold(c_, J)) if holding else None)
        # Death sways out of reach; bow flick at the disarm accent
        pd = dance('fiddler', t)
        dodge = sum((1 if i % 2 == 0 else -1) * pulse(t, k_, 0.08, 0.3) for i, k_ in enumerate((bar_t(14), bar_t(14, 4))))
        pd['lean'] += 0.45 * dodge
        pd['px'] += 120 * dodge
        death(c, 1720, 2500, 0.8, t, f, pd, eye_glow=0.8, sway=-50 * dodge)
        if not holding:
            # sword spins up and sticks in the ground
            land = bar_t(14, 10)
            u = ramp(t, disarm, land)
            sx_ = lerp(1350, 1950, u)
            sy_ = lerp(1900, 2600, u) - math.sin(u * math.pi) * 700
            ang_ = u * 6 * math.pi if t < land else math.radians(100)
            with Save(c):
                c.translate(sx_, sy_ if t < land else 2600)
                c.rotate(math.degrees(ang_))
                c.drawLine(0, -220, 0, 220, stroke(INK, 22))
                c.drawLine(0, -220, 0, 220, stroke('#e2e8f0', 13))
                c.drawLine(-44, -150, 44, -150, stroke(GOLD_DK, 14))
            sparkle(c, 1350, 1900, t, disarm, 1.4, '#ffffff', 14, 4)
            dust_cloud(c, 1950, 2620, t, land, 0.7, 20, 5)
    return dict(flash=0.4 * pulse(t, t0, 0.01, 0.15) + 0.3 * pulse(t, disarm, 0.01, 0.12))


def s08_knight_dance(c, t, f):
    Fg.set_light(dx=0.5, dy=-0.7, rim='#ffb070', rim_a=0.55)
    lt = t - bar_t(15)
    cam = Cam(1300 + 50 * lt, 1980, 0.95, 0.0, ref=(1300, 1950))
    court_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        with Save(c):
            c.translate(1950, 2600)
            c.rotate(100)
            c.drawLine(0, -220, 0, 220, stroke(INK, 22))
            c.drawLine(0, -220, 0, 220, stroke('#e2e8f0', 13))
        dance_fig(c, 'knight', 'knight', 1050, 2560, 0.85, t, f, dict(joy=0.4, surprise=0.3, mouth=0.4))
        # heavy stomp dust on each beat
        for k in range(4):
            dust_cloud(c, 1050, 2560, t, bar_t(15) + k * PERIOD, 0.35, 12, 20 + k)
        death(c, 1600, 2520, 0.8, t, f, None, 'fiddler', eye_glow=0.7)
    return {}


# ==================================================================== 9. THE MERCHANT
def vault_bg(c, cam, t):
    L = E1.treasure_layers()
    with Save(c):
        cam.apply(c, 0.85)
        draw_img(c, L['main'], 0, 0)
        E.candle(c, 1250, 1720, t, 1.3, 2)
        E.light_pool(c, 1250, 1700, 700, '#ffb347', 0.25)
        c.drawPath(poly([(1500, 500), (1800, 500), (1500, 2700), (900, 2700)]), fill('#bcd0ff', 0.06, blur=30))
        E.dust(c, t, 900, 500, 900, 2000, 40, 5, '#dfe8ff', 0.4)
    return L


def chest(c, x, y, s, open_=0.0, glow=1.0, grey=0.0):
    with Save(c):
        c.translate(x, y)
        c.scale(s, s)
        body = skia.Rect.MakeXYWH(-160, -150, 320, 150)
        c.drawRect(body, stroke(INK, 10))
        c.drawRect(body, lin_grad((0, -150), (0, 0), ['#7a4a22', '#4a2a12']))
        for x_ in (-120, 0, 120):
            c.drawRect(skia.Rect.MakeXYWH(x_ - 12, -150, 24, 150), fill('#c9a04a'))
        if open_ > 0:
            gc = tohex(GOLD, '#8a8070', grey)
            c.drawPath(ellipse(0, -160, 170, 60), fill('#ffd76a', 0.5 * glow * open_ * (1 - grey), blur=40))
            for k in range(30):
                c.drawPath(ellipse(-130 + (k % 10) * 28, -150 - (k // 10) * 12, 16, 9), fill(gc))
        with Save(c):
            c.rotate(-105 * open_, -160, -150)
            lid = P()
            lid.moveTo(-160, -150)
            lid.quadTo(0, -240, 160, -150)
            lid.close()
            c.drawPath(lid, stroke(INK, 10))
            c.drawPath(lid, fill('#6a3a1a'))
            c.drawLine(-160, -150, 160, -150, stroke('#c9a04a', 10))


def s09a_bargain(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.5)
    t0 = bar_t(16)
    lt = t - t0
    cam = Cam(1100 + 40 * lt, 1980, 1.0, 0.0, ref=(1050, 1950))
    vault_bg(c, cam, t)
    opens = [t0, bar_t(16, 4), bar_t(16, 8)]
    with Save(c):
        cam.apply(c, 1.0)
        for k, (cx_, cy_) in enumerate(((700, 2350), (1000, 2420), (1350, 2380))):
            chest(c, cx_, cy_, 0.6, ease_out_back(ramp(t, opens[k], opens[k] + 0.2)), 1.0)
            coins(c, cx_, cy_ - 100, t, opens[k], 0.5, 14, 30 + k)
        # merchant lunges between chests, then offers armfuls of gold
        offer = smooth(ramp(t, bar_t(16, 11), bar_t(16, 13)))
        b = beat(t) - beat(t0)
        target = 700 + 300 * min(2, math.floor(max(b, 0)))
        pm = dance('merchant', t)
        pm = blend(pm, P_(fLx=-80, fRx=80, py=60, hLx=170, hLy=60, hRx=120, hRy=40, lean=0.15, head=0.1, curl=0.9,
                          yaw=0.4), offer)
        mx = lerp(target, 1200, offer)
        J = fig(c, 'merchant', mx, 2560, 0.8, t, f, pm, dict(fear=0.6, joy=0.3 * offer, mouth=0.5, lookx=0.8 * offer,
                                                            blink=blink(t, 9)))
        if offer > 0.2:
            hx, hy = mx + 0.8 * J['wrL'][0], 2560 + 0.8 * J['wrL'][1]
            for k in range(12):
                c.drawPath(ellipse(hx + (k % 4) * 18 - 30, hy - 20 - (k // 4) * 12, 14, 8), fill(GOLD))
        # Death refuses: slow head shake on the knocks
        pd = dance('fiddler', t)
        pd['head'] = 0.3 * math.sin(t * 9) * pulse(t, bar_t(16, 13), 0.05, 0.6)
        death(c, 1520, 2520, 0.8, t, f, pd, eye_glow=0.7)
    return {}


def s09b_dust(c, t, f):
    """hook returns: the gold turns to dust in his hands"""
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.5)
    t0 = bar_t(17)
    lt = t - t0
    tight = smooth(ramp(t, bar_t(17, 6), bar_t(17, 9)))
    cam = Cam(lerp(1150, 1080, tight), lerp(1950, 1620, tight), lerp(1.0, 2.1, tight), 0.0, ref=(1050, 1950))
    vault_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        grey = smooth(ramp(t, t0, t0 + 0.35))
        for k, (cx_, cy_) in enumerate(((700, 2350), (1000, 2420), (1350, 2380))):
            chest(c, cx_, cy_, 0.6, 1.0, 1.0, grey)
            dust_cloud(c, cx_, cy_ - 120, t, t0 + 0.1 * k, 0.8, 30, 40 + k, '#a89880')
        pm = P_(fLx=-90, fRx=90, py=60, hLx=120, hLy=20, hRx=80, hRy=20, lean=0.05, head=0.05, curl=0.4, yaw=0.2,
                looky=0.8)
        J = fig(c, 'merchant', 1080, 2560, 0.8, t, f, pm,
                dict(fear=1.0 * grey, surprise=0.4, mouth=0.9 * grey, looky=0.9, blink=blink(t, 9)))
        hx, hy = 1080 + 0.8 * J['wrL'][0], 2560 + 0.8 * J['wrL'][1]
        if grey < 1:
            for k in range(12):
                c.drawPath(ellipse(hx + (k % 4) * 18 - 30, hy - 20 - (k // 4) * 12, 14, 8),
                           fill(tohex(GOLD, '#8a8070', grey), 1 - grey * 0.8))
        dust_cloud(c, hx, hy - 30, t, t0, 0.8, 50, 7, '#b0a088')
        death(c, 1520, 2540, 0.8, t, f, None, 'fiddler', eye_glow=0.8)
    return dict(flash=0.3 * pulse(t, t0, 0.01, 0.2))


def s09c_led_away(c, t, f):
    Fg.set_light(dx=0.4, dy=-0.8, rim='#ffcf8a', rim_a=0.5)
    t0 = bar_t(18)
    lt = t - t0
    cam = Cam(1000 - 120 * lt, 1980, 0.95, 0.0, ref=(1050, 1950))
    vault_bg(c, cam, t)
    with Save(c):
        cam.apply(c, 1.0)
        for k, (cx_, cy_) in enumerate(((700, 2350), (1000, 2420), (1350, 2380))):
            chest(c, cx_, cy_, 0.6, 1.0, 0.0, 1.0)
        go = 330 * lt
        pd = dance('fiddler', t)
        pd['hRx'], pd['hRy'] = -230, 60
        death(c, 1150 - go, 2520, 0.8, t, f, pd, fiddle=False, bowing=False, eye_glow=0.8)
        pm = dance('merchant', t)
        pm['hRx'], pm['hRy'] = 200, 60
        fig(c, 'merchant', 1550 - go, 2560, 0.8, t, f, pm, dict(fear=0.6, joy=0.2, mouth=0.4, lookx=-1,
                                                             blink=blink(t, 9)), prev=dance('merchant', t - 0.08))
    return {}
