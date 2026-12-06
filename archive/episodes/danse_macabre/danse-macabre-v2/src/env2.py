"""V2 environments: textured, lit, layered painted sets."""
import math
from core import *
from core import _hash
from env import (Cam, surface, cached, draw_img, sky, moon, cloud, house, gravestone, tree, cathedral, cobbles, candle,
                 torch, fog, dust, music_notes, bell, banner)

_TEX = {}


def texture(c, w, h, alpha=0.18, freq=0.012, seed=1, col='#000000', mode=skia.BlendMode.kSrcATop):
    """painterly surface texture (fractal noise) multiplied over what is already drawn"""
    p = skia.Paint()
    sh = skia.PerlinNoiseShader.MakeFractalNoise(freq, freq, 4, seed)
    p.setShader(sh)
    p.setColorFilter(skia.ColorFilters.Matrix([0.33, 0.33, 0.33, 0, 0, 0.33, 0.33, 0.33, 0, 0, 0.33, 0.33, 0.33, 0, 0,
                                               0, 0, 0, 1, 0]))
    p.setAlphaf(alpha * 0.8)
    p.setBlendMode(mode)
    c.drawRect(skia.Rect.MakeXYWH(0, 0, w, h), p)


def light_pool(c, x, y, r, col='#ffb347', a=0.35):
    p = rad_grad((x, y), r, [hexc(col, a), hexc(col, a * 0.35), hexc(col, 0.0)], [0, 0.45, 1])
    p.setBlendMode(skia.BlendMode.kPlus)
    c.drawPath(ellipse(x, y, r, r), p)


def darken(c, rect, cols, p0, p1, mode=skia.BlendMode.kSrcATop):
    p = lin_grad(p0, p1, cols)
    p.setBlendMode(mode)
    c.drawRect(rect, p)


def stone_wall(c, x0, y0, w, h, r, base='#4a4050', bh=62, bw=128, mortar='#221c26', var=0.3):
    c.drawRect(skia.Rect.MakeXYWH(x0, y0, w, h), fill(mortar))
    yy = y0
    row = 0
    while yy < y0 + h:
        off = (row % 2) * bw * 0.5 + r.uniform(-10, 10)
        xx = x0 - off
        while xx < x0 + w:
            ww = bw * r.uniform(0.8, 1.2)
            rr = skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(xx + 3, yy + 3, ww - 6, bh - 6), 6, 6)
            pth = skia.Path()
            pth.addRRect(rr)
            v = r.uniform(-var, var)
            col = tohex(base, '#ffffff', v * 0.5) if v > 0 else tohex(base, '#000000', -v)
            c.drawPath(pth, fill(col))
            # bevel: highlight top-left, shadow bottom-right
            c.drawLine(xx + 8, yy + 5, xx + ww - 10, yy + 5, stroke('#ffffff', 2.5, 0.12))
            c.drawLine(xx + 8, yy + bh - 5, xx + ww - 8, yy + bh - 5, stroke('#000000', 3, 0.25))
            if r.random() < 0.12:
                cp = P()
                cx_ = xx + r.uniform(10, ww - 10)
                cp.moveTo(cx_, yy + 6)
                cp.lineTo(cx_ + r.uniform(-12, 12), yy + bh * 0.5)
                cp.lineTo(cx_ + r.uniform(-12, 12), yy + bh - 6)
                c.drawPath(cp, stroke('#000000', 1.6, 0.35))
            xx += ww
        yy += bh
        row += 1


def arch_path(cx, base, w, h, pointed=True):
    p = skia.Path()
    p.moveTo(cx - w / 2, base)
    p.lineTo(cx - w / 2, base - h + w * 0.55)
    if pointed:
        p.quadTo(cx - w / 2, base - h + w * 0.1, cx, base - h)
        p.quadTo(cx + w / 2, base - h + w * 0.1, cx + w / 2, base - h + w * 0.55)
    else:
        p.arcTo(skia.Rect.MakeXYWH(cx - w / 2, base - h, w, w), 180, 180, False)
    p.lineTo(cx + w / 2, base)
    p.close()
    return p


def skull_icon(c, x, y, s, col='#d8ccb0'):
    c.drawPath(ellipse(x, y, 22 * s, 20 * s), fill(col))
    c.drawRect(skia.Rect.MakeXYWH(x - 12 * s, y + 10 * s, 24 * s, 14 * s), fill(col))
    for k in (-1, 1):
        c.drawPath(ellipse(x + k * 8 * s, y + 2 * s, 6 * s, 6.5 * s), fill('#140c10'))
    c.drawPath(ellipse(x, y + 12 * s, 2.5 * s, 4 * s), fill('#140c10'))
    c.drawPath(ellipse(x, y, 22 * s, 20 * s), stroke(INK, 2 * s))


# ================================================================== SETS
def mirror_chamber():
    """royal chamber: tapestry, stone, candelabra, the great mirror frame (glass drawn live)"""
    def build():
        L = {}
        EW, EH = 2400, 2800
        s = surface(EW, EH)
        c = s.getCanvas()
        r = rnd(101)
        stone_wall(c, 0, 0, EW, EH, r, '#4a3a3e', 70, 140)
        # tapestry left and right
        for tx in (120, 1720):
            tp = skia.Rect.MakeXYWH(tx, 300, 560, 1500)
            c.drawRect(tp, fill('#5a1a26'))
            for i in range(12):
                for j in range(30):
                    if (i + j) % 3 == 0:
                        c.drawPath(ellipse(tx + 30 + i * 45, 340 + j * 48, 10, 14), fill(GOLD, 0.5))
            c.drawRect(skia.Rect.MakeXYWH(tx, 300, 560, 40), fill(GOLD_DK))
            c.drawRect(tp, stroke(INK, 6))
            for k in range(14):
                c.drawLine(tx + 20 + k * 40, 1800, tx + 20 + k * 40, 1840, stroke(GOLD, 6))
        texture(c, EW, EH, 0.25, 0.008, 3)
        darken(c, skia.Rect.MakeXYWH(0, 0, EW, EH), [hexc('#000000', 0.0), hexc('#1a1020', 0.35), hexc('#0a0610', 0.7)], (0, 400), (0, EH))
        L['wall'] = s.makeImageSnapshot()
        # mirror frame (ornate gothic)
        s = surface(EW, EH)
        c = s.getCanvas()
        mx, my, mw, mh = 1200, 1300, 760, 1240
        outer = arch_path(mx, my + mh / 2 + 70, mw + 160, mh + 230, True)
        inner = arch_path(mx, my + mh / 2, mw, mh, True)
        fr = skia.Op(outer, inner, skia.PathOp.kDifference_PathOp)
        c.drawPath(fr, stroke(INK, 12))
        c.drawPath(fr, lin_grad((mx - mw, 0), (mx + mw, 0), ['#f3d27a', '#c99a32', '#7a5414', '#e8c063', '#8f6a1c']))
        with Save(c):
            c.clipPath(fr, doAntiAlias=True)
            for k in range(40):
                a = k / 40 * 2 * math.pi
                c.drawPath(ellipse(mx + math.cos(a) * (mw / 2 + 40), my + math.sin(a) * (mh / 2 + 60), 16, 16),
                           fill('#fff0b0', 0.35))
            texture(c, EW, EH, 0.35, 0.03, 9)
        c.drawPath(inner, stroke(INK, 10))
        # skull finial on top
        skull_icon(c, mx, my - mh / 2 - 160, 2.2, '#f0d890')
        L['frame'] = s.makeImageSnapshot()
        L['glass'] = inner
        return L
    return cached('mirror', build)


def paris_street():
    def build():
        L = {}
        EW, EH = 2800, 3000
        r = rnd(111)
        s = surface(EW, EH)
        c = s.getCanvas()
        sky(c, 0, 0, EW, 2000, ['#0a0e2a', '#202a54', '#4a4a72', '#7a6a86'], 150, 21)
        moon(c, 1900, 560, 170)
        # Notre-Dame-like towers in distance
        cathedral(c, 1400, 1650, 0.7, '#2a2848', 1.0)
        texture(c, EW, 2000, 0.15, 0.006, 4)
        L['sky'] = s.makeImageSnapshot()
        s = surface(EW, EH)
        c = s.getCanvas()
        for side in (-1, 1):
            for k in range(6):
                u = k / 5
                w_ = 240 + 150 * u
                h_ = 560 + 420 * u
                x = 1400 + side * (200 + u * 1000) - (w_ if side < 0 else 0)
                house(c, x, 1850 + u * 300, w_, h_, r, tohex('#cdbb9a', '#6a6078', 0.55 - u * 0.45),
                      r.choice(['#5e2a24', '#3e3450', '#4a3424']), 0.6)
        texture(c, EW, EH, 0.3, 0.02, 5)
        cobbles(c, 0, 1900, EW, 1100, r, '#615a6c', '#2a2634')
        texture(c, EW, EH, 0.2, 0.05, 6)
        darken(c, skia.Rect.MakeXYWH(0, 0, EW, EH), [hexc('#000000', 0.0), hexc('#000000', 0.0), hexc('#140c20', 0.45)], (0, 1700), (0, EH))
        L['street'] = s.makeImageSnapshot()
        return L
    return cached('paris', build)


def charnel_wall():
    """Cemetery of the Holy Innocents: arcaded charnel gallery; the mural fills the arcade wall."""
    def build():
        L = {}
        EW, EH = 3000, 3000
        r = rnd(121)
        s = surface(EW, EH)
        c = s.getCanvas()
        sky(c, 0, 0, EW, 1400, ['#0c1030', '#28305a', '#5a4a70'], 160, 31)
        moon(c, 600, 420, 150)
        L['sky'] = s.makeImageSnapshot()
        s = surface(EW, EH)
        c = s.getCanvas()
        # gallery roof + upper ossuary with skulls
        c.drawRect(skia.Rect.MakeXYWH(0, 760, EW, 260), fill('#3a3440'))
        c.drawPath(poly([(0, 760), (EW, 760), (EW, 640), (0, 700)]), fill('#2a2230'))
        for k in range(28):
            for j in range(3):
                skull_icon(c, 40 + k * 108 + (j % 2) * 54, 830 + j * 58, 1.15, tohex('#d8ccb0', '#5a5060', 0.2 * j))
        # wall + mural surface
        stone_wall(c, 0, 1020, EW, 1300, r, '#6a6070', 58, 120, '#2c2632', 0.2)
        L['mural_rect'] = (260, 1080, 2480, 1060)
        mr = skia.Rect.MakeXYWH(*L['mural_rect'])
        c.drawRect(mr, fill('#cbb894'))
        texture(c, EW, EH, 0.0, 0.01, 1)
        c.drawRect(mr, stroke('#3a2a1a', 14))
        # arcade pillars in front of the wall (foreground arches)
        L['ground_y'] = 2320
        c.drawRect(skia.Rect.MakeXYWH(0, 2320, EW, 680), lin_grad((0, 2320), (0, 3000), ['#3a3438', '#5a5050']))
        texture(c, EW, EH, 0.25, 0.03, 7)
        L['wall'] = s.makeImageSnapshot()
        # foreground arcade
        s = surface(EW, EH)
        c = s.getCanvas()
        for px in (-400, 1100, 2700):
            c.drawRect(skia.Rect.MakeXYWH(px - 70, 900, 140, 1500), lin_grad((px - 70, 0), (px + 70, 0),
                                                                             ['#7a7080', '#5a5060', '#2a2430']))
            c.drawRect(skia.Rect.MakeXYWH(px - 70, 900, 140, 1500), stroke(INK, 6))
        texture(c, EW, EH, 0.3, 0.04, 8)
        L['arcade'] = s.makeImageSnapshot()
        return L
    return cached('charnel', build)


def belfry():
    def build():
        L = {}
        EW, EH = 2400, 3000
        r = rnd(131)
        s = surface(EW, EH)
        c = s.getCanvas()
        stone_wall(c, 0, 0, EW, EH, r, '#5a5260', 64, 130, '#221e28', 0.25)
        # big arched opening with the moon
        ap = arch_path(1200, 1500, 900, 1300, True)
        with Save(c):
            c.clipPath(ap, doAntiAlias=True)
            sky(c, 700, 200, 1000, 1400, ['#0c1030', '#2a3260', '#5a4a72'], 60, 41)
            moon(c, 1350, 600, 160)
            for k in range(7):
                house(c, 650 + k * 160, 1500, 150, 220, r, '#2a2a44', '#1e1a30', 0.6)
        c.drawPath(ap, stroke(INK, 14))
        # beams
        for y in (420, 1560):
            c.drawRect(skia.Rect.MakeXYWH(0, y, EW, 70), fill('#3a2414'))
            c.drawRect(skia.Rect.MakeXYWH(0, y, EW, 70), stroke(INK, 6))
        c.drawRect(skia.Rect.MakeXYWH(0, 1630, EW, 1400), lin_grad((0, 1630), (0, EH), ['#3a2a1e', '#5a4030']))
        for k in range(16):
            c.drawLine(k * 160, 1630, k * 160 - 200, EH, stroke('#2a1a10', 4))
        texture(c, EW, EH, 0.28, 0.02, 11)
        L['main'] = s.makeImageSnapshot()
        return L
    return cached('belfry', build)


def village():
    def build():
        L = {}
        EW, EH = 2600, 3000
        r = rnd(141)
        s = surface(EW, EH)
        c = s.getCanvas()
        sky(c, 0, 0, EW, 2000, ['#0b1030', '#26305e', '#6a5a80', '#a0807a'], 200, 51)
        moon(c, 600, 700, 230)
        hp = smooth_poly([(0, 1700), (700, 1660), (1500, 1720), (2600, 1650), (2600, 3000), (0, 3000)], True, 0.3)
        c.drawPath(hp, fill('#2a2c48'))
        for i in range(5):
            house(c, 900 + i * 230, 1720, 190, 260, r, '#4a4466', '#2e2440', 0.6)
        L['sky'] = s.makeImageSnapshot()
        s = surface(EW, EH)
        c = s.getCanvas()
        # cottage with thatched roof (left), hay cart (right)
        cx_ = 120
        c.drawRect(skia.Rect.MakeXYWH(cx_, 1300, 900, 700), fill('#a8966e'))
        for k in range(8):
            c.drawLine(cx_ + k * 120, 1300, cx_ + k * 120, 2000, stroke('#4a3020', 10))
        tp = poly([(cx_ - 80, 1320), (cx_ + 450, 900), (cx_ + 980, 1320)])
        c.drawPath(tp, fill('#8a7038'))
        with Save(c):
            c.clipPath(tp)
            for k in range(60):
                c.drawLine(cx_ - 80 + k * 18, 1320, cx_ + 450 + (k - 30) * 3, 900, stroke('#6a5428', 3, 0.7))
        c.drawPath(tp, stroke(INK, 6))
        c.drawRect(skia.Rect.MakeXYWH(cx_ + 560, 1500, 160, 260), fill('#ffcf6a'))
        c.drawRect(skia.Rect.MakeXYWH(cx_ + 560, 1500, 160, 260), stroke(INK, 8))
        c.drawRect(skia.Rect.MakeXYWH(cx_ + 200, 1600, 200, 400), fill('#3a2414'))
        c.drawRect(skia.Rect.MakeXYWH(cx_ + 200, 1600, 200, 400), stroke(INK, 6))
        # ground: muddy lane
        c.drawRect(skia.Rect.MakeXYWH(0, 2000, EW, 1000), lin_grad((0, 2000), (0, EH), ['#4a4030', '#6a5838']))
        for k in range(200):
            x, y = r.uniform(0, EW), r.uniform(2000, EH)
            c.drawPath(ellipse(x, y, r.uniform(6, 20), r.uniform(3, 8)), fill('#3a3020', 0.5))
        texture(c, EW, EH, 0.3, 0.02, 12)
        L['main'] = s.makeImageSnapshot()
        return L
    return cached('village', build)


def hay_cart(c, x, y, s=1.0):
    with Save(c):
        c.translate(x, y)
        c.scale(s, s)
        hp = smooth_poly([(-330, -180), (-280, -430), (0, -500), (280, -430), (330, -180)], True, 0.5)
        c.drawPath(hp, fill('#c9a24a'))
        for k in range(30):
            c.drawLine(-300 + k * 20, -200, -250 + k * 17, -460 + abs(k - 15) * 6, stroke('#8a6a28', 3, 0.7))
        c.drawPath(hp, stroke(INK, 6))
        c.drawRect(skia.Rect.MakeXYWH(-360, -200, 720, 90), fill('#5a3a1e'))
        c.drawRect(skia.Rect.MakeXYWH(-360, -200, 720, 90), stroke(INK, 6))
        for wx in (-220, 220):
            c.drawPath(ellipse(wx, -60, 110, 110), stroke(INK, 22))
            c.drawPath(ellipse(wx, -60, 110, 110), stroke('#6a4424', 14))
            for k in range(8):
                a = k * math.pi / 4
                c.drawLine(wx, -60, wx + math.cos(a) * 105, -60 + math.sin(a) * 105, stroke('#6a4424', 8))
