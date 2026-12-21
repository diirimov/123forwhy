"""1952 London environment kit: Elizabeth Tower, Westminster, terraced brick houses,
gas/electric street lamps, wet cobbles, RT double-decker (rear), K6 phone box, FX3-style
taxi, parlour interior with coal fire, rooftop city with chimney smoke, power station.

All functions draw in the current canvas coordinates. `lw` = outline width in those
coordinates, so callers that zoom the canvas can keep outlines a constant screen size."""
import math
import numpy as np
import skia
from core import *

RED_BUS = hexc("#b5221c")
RED_BUS_HI = hexc("#e0473a")
RED_BUS_SH = hexc("#6e1310")


# ====================================================================== sky
def sky(c, x0, y0, x1, y1, stops):
    c.drawRect(skia.Rect(x0, y0, x1, y1), lgrad((0, y0), (0, y1), stops))


# ====================================================================== Elizabeth Tower + Westminster
def big_ben(c, x, base_y, h, body="#2e2a24", face_c="#f4d58a", face_glow=0.8, lw=2.0, detail=1.0, t=0.0):
    """Elizabeth Tower silhouette. x = centre, base_y = ground, h = total height incl. spire."""
    bc = hexc(body) if isinstance(body, str) else body
    w = h * 0.105
    shaft_top = base_y - h * 0.58
    clock_top = shaft_top - w * 1.25
    bel_top = clock_top - w * 0.75
    roof_top = bel_top - w * 1.45
    spire_top = base_y - h
    # shaft
    c.drawRect(skia.Rect(x - w / 2, shaft_top, x + w / 2, base_y), fill(bc))
    # vertical panelling (gothic tracery suggestion)
    if detail > 0:
        for k in range(1, 6):
            xx = x - w / 2 + w * k / 6
            c.drawLine(xx, shaft_top + 4, xx, base_y, stroke(shade(bc, 0.7), max(0.6, w * 0.018), a=0.8 * detail))
        for k in range(1, 9):
            yy = shaft_top + (base_y - shaft_top) * k / 9
            c.drawLine(x - w / 2, yy, x + w / 2, yy, stroke(shade(bc, 0.75), max(0.6, w * 0.02), a=0.6 * detail))
        # lit edge
        c.drawRect(skia.Rect(x - w / 2, shaft_top, x - w / 2 + w * 0.12, base_y), fill(shade(bc, 1.35), 0.5))
    # clock stage (slightly wider)
    cw = w * 1.18
    c.drawRect(skia.Rect(x - cw / 2, clock_top, x + cw / 2, shaft_top + w * 0.05), fill(shade(bc, 1.05)))
    # clock face
    fc = hexc(face_c)
    cr = cw * 0.36
    cy = (clock_top + shaft_top) / 2
    if face_glow > 0:
        glow(c, x, cy, cr * 4.0, fc, a=0.35 * face_glow)
    c.drawCircle(x, cy, cr * 1.12, fill(shade(bc, 1.25)))
    c.drawCircle(x, cy, cr, fill(mix(shade(bc, 1.4), fc, face_glow)))
    if detail > 0:
        for k in range(12):
            a = k * math.pi / 6
            c.drawLine(x + math.cos(a) * cr * 0.78, cy + math.sin(a) * cr * 0.78, x + math.cos(a) * cr * 0.93,
                       cy + math.sin(a) * cr * 0.93, stroke(shade(bc, 0.6), max(0.5, cr * 0.06)))
        # hands (~ 9:12 in the morning, slowly moving)
        mh = -math.pi / 2 + (t / 60.0) * 2 * math.pi * 0.0 + 1.25
        hh = -math.pi / 2 - 0.5 * math.pi * 0.95
        c.drawLine(x, cy, x + math.cos(mh) * cr * 0.8, cy + math.sin(mh) * cr * 0.8, stroke(shade(bc, 0.4), max(0.6, cr * 0.07)))
        c.drawLine(x, cy, x + math.cos(hh) * cr * 0.55, cy + math.sin(hh) * cr * 0.55, stroke(shade(bc, 0.4), max(0.8, cr * 0.1)))
    # pinnacles at clock stage corners
    for sx in (-1, 1):
        px = x + sx * cw / 2
        c.drawPath(poly([(px - w * 0.07, clock_top), (px + w * 0.07, clock_top), (px, clock_top - w * 0.45)]), fill(bc))
    # belfry
    c.drawRect(skia.Rect(x - w * 0.48, bel_top, x + w * 0.48, clock_top), fill(bc))
    if detail > 0:
        for k in range(4):
            ax = x - w * 0.36 + k * w * 0.24
            c.drawPath(rrect(ax - w * 0.06, bel_top + w * 0.15, w * 0.12, w * 0.45, w * 0.06), fill(shade(bc, 0.55)))
    # pyramidal roof + spire
    c.drawPath(poly([(x - w * 0.52, bel_top), (x + w * 0.52, bel_top), (x + w * 0.2, roof_top), (x - w * 0.2, roof_top)]), fill(bc))
    c.drawPath(poly([(x - w * 0.12, roof_top), (x + w * 0.12, roof_top), (x + w * 0.02, spire_top), (x - w * 0.02, spire_top)]), fill(bc))
    for sx in (-1, 1):  # corner spirelets
        px = x + sx * w * 0.42
        c.drawPath(poly([(px - w * 0.05, bel_top), (px + w * 0.05, bel_top), (px, bel_top - w * 0.6)]), fill(bc))
    return (x, cy, cr)


def parliament(c, x0, x1, base_y, h, body="#2e2a24", seed=4, lit=0.0, lw=1.0):
    """Palace of Westminster roofline: long gothic block with pinnacles and lit windows"""
    bc = hexc(body) if isinstance(body, str) else body
    r = rng(seed)
    top = base_y - h
    c.drawRect(skia.Rect(x0, top, x1, base_y), fill(bc))
    x = x0
    while x < x1:
        pw = h * r.uniform(0.05, 0.09)
        ph = h * r.uniform(0.15, 0.45)
        c.drawPath(poly([(x - pw / 2, top + 1), (x + pw / 2, top + 1), (x + pw * 0.15, top - ph), (x - pw * 0.15, top - ph)]), fill(bc))
        x += h * r.uniform(0.12, 0.2)
    if lit > 0:
        for k in range(int((x1 - x0) / (h * 0.09))):
            wx = x0 + k * h * 0.09 + h * 0.03
            for row in range(2):
                if r.random() < 0.35:
                    c.drawRect(skia.Rect(wx, top + h * (0.25 + 0.3 * row), wx + h * 0.03, top + h * (0.4 + 0.3 * row)),
                               fill(hexc("#ffb85c"), lit * r.uniform(0.4, 1)))


def victoria_tower(c, x, base_y, h, body="#2e2a24"):
    bc = hexc(body) if isinstance(body, str) else body
    w = h * 0.22
    c.drawRect(skia.Rect(x - w / 2, base_y - h, x + w / 2, base_y), fill(bc))
    for sx in (-1, -0.33, 0.33, 1):
        px = x + sx * w / 2
        c.drawPath(poly([(px - w * 0.06, base_y - h), (px + w * 0.06, base_y - h), (px, base_y - h - w * 0.45)]), fill(bc))


# ====================================================================== terraced houses
def sash_window(c, x, y, w, h, lit=0.0, frost=0.0, curtain="#d8cfb8", frame="#e9e4d6", lw=1.5, t=0.0, seed=0,
                glass="#1a1f2a", warm="#ffb35a"):
    """Georgian/Victorian sash window: frame, 2x2 panes, optional lamp-lit interior and frost."""
    r = rng(seed)
    fr = hexc(frame)
    c.drawRect(skia.Rect(x - w * 0.08, y + h, x + w * 1.08, y + h + h * 0.06), fill(shade(fr, 0.85)))  # sill
    c.drawRect(skia.Rect(x, y, x + w, y + h), fill(hexc(glass)))
    if lit > 0:
        flick = 0.9 + 0.1 * n1(t * 1.3, seed)
        c.drawRect(skia.Rect(x, y, x + w, y + h), lgrad((x, y), (x, y + h), [(0, list(hexc(warm)[:3]) + [lit * flick]),
                                                                           (1, list(shade(hexc(warm), 0.6)[:3]) + [lit * flick])]))
        # net curtains
        for k in range(int(w / 5)):
            xx = x + k * 5 + 2
            c.drawLine(xx, y + h * 0.05, xx + 1, y + h, stroke(hexc(curtain), 1.2, a=0.18 * lit))
        # a silhouette inside sometimes
        if r.random() < 0.3:
            c.drawPath(ellipse(x + w * r.uniform(0.3, 0.7), y + h * 0.62, w * 0.14, h * 0.2), fill(hexc("#3a2414"), 0.5 * lit))
    else:
        c.drawRect(skia.Rect(x, y, x + w, y + h), lgrad((x, y), (x + w, y + h), [(0, [0.35, 0.42, 0.55, 0.45]), (0.5, [0.1, 0.12, 0.16, 0.1]),
                                                                              (1, [0.25, 0.3, 0.4, 0.35])]))
    if frost > 0:
        c.drawRect(skia.Rect(x, y, x + w, y + h), rgrad((x + w / 2, y + h / 2), max(w, h) * 0.75,
                                                        [(0, [0.85, 0.92, 1.0, 0.0]), (0.6, [0.85, 0.92, 1.0, 0.2 * frost]),
                                                         (1, [0.9, 0.95, 1.0, 0.65 * frost])]))
    # frame + glazing bars
    p = stroke(fr, max(1.0, w * 0.07))
    c.drawRect(skia.Rect(x, y, x + w, y + h), p)
    c.drawLine(x, y + h * 0.5, x + w, y + h * 0.5, stroke(fr, max(1.0, w * 0.06)))
    c.drawLine(x + w / 2, y, x + w / 2, y + h, stroke(fr, max(0.7, w * 0.035)))
    c.drawRect(skia.Rect(x, y, x + w, y + h), stroke(INK, lw * 0.6, a=0.6))


def terrace(c, x0, ground, n, hw, hh, t, *, seed=1, brick=("#7a3b2a", "#5c2a1f"), soot=0.45, lit_p=0.5, lit=1.0,
            frost=0.0, lw=1.5, roof="#2c2d33", doors=("#1f3a2c", "#5a1d1a", "#1d2a3a", "#2a2a2a"), bscale=1.0,
            dim=1.0, step=True):
    """row of 2-storey Victorian terraced houses. Returns list of chimney pot tops (x, y)."""
    r = rng(seed)
    pots = []
    lamps = []
    top = ground - hh
    wall = skia.Rect(x0, top, x0 + n * hw, ground)
    c.drawRect(wall, brick_paint(org=(x0 * 0.3, top), bsize=(22 * bscale, 7.5 * bscale), c1=brick[0], c2=brick[1], soot=soot,
                                 sc=1.0))
    if dim < 1:
        c.drawRect(wall, fill(hexc("#000000"), 1 - dim))
    # roof (slate) + parapet
    rp = poly([(x0 - 4, top), (x0 + n * hw + 4, top), (x0 + n * hw - hh * 0.05, top - hh * 0.22), (x0 + hh * 0.05, top - hh * 0.22)])
    c.drawPath(rp, fill(hexc(roof)))
    with clip_to(c, rp):
        for k in range(8):
            yy = top - hh * 0.22 * k / 8
            c.drawLine(x0, yy, x0 + n * hw, yy, stroke(shade(hexc(roof), 0.7), max(0.5, hh * 0.006)))
        c.drawPaint(lgrad((0, top - hh * 0.22), (0, top), [(0, [0.6, 0.65, 0.75, 0.25 * frost + 0.05]), (1, [0, 0, 0, 0])]))
    c.drawRect(skia.Rect(x0, top - hh * 0.02, x0 + n * hw, top + hh * 0.025), fill(hexc("#8d8577"), 0.9 * dim))
    for i in range(n):
        hx = x0 + i * hw
        # party-wall chimney stack on every boundary
        if i % 1 == 0:
            sx = hx + hw * (0.02 if i % 2 == 0 else 0.98)
            sw, sh = hw * 0.16, hh * 0.3
            stk = skia.Rect(sx - sw / 2, top - hh * 0.22 - sh, sx + sw / 2, top - hh * 0.1)
            c.drawRect(stk, brick_paint(org=(sx, 0), bsize=(9 * bscale, 4 * bscale), c1=brick[0], c2=brick[1], soot=min(0.9, soot + 0.3)))
            c.drawRect(skia.Rect(stk.left() - sw * 0.08, stk.top() - sh * 0.06, stk.right() + sw * 0.08, stk.top() + sh * 0.04),
                       fill(hexc("#4a4038")))
            npots = 3
            for k in range(npots):
                px = stk.left() + sw * (0.2 + 0.3 * k)
                ph = sh * r.uniform(0.25, 0.4)
                c.drawPath(poly([(px - sw * 0.09, stk.top()), (px + sw * 0.09, stk.top()), (px + sw * 0.065, stk.top() - ph),
                                 (px - sw * 0.065, stk.top() - ph)]), fill(hexc("#8a4a30") if r.random() < 0.6 else hexc("#6b5a48")))
                pots.append((px, stk.top() - ph))
        # door with fanlight, white step
        dx = hx + (hw * 0.12 if i % 2 == 0 else hw * 0.66)
        dw, dh = hw * 0.22, hh * 0.42
        c.drawRect(skia.Rect(dx - 4, ground - dh - 6, dx + dw + 4, ground), fill(hexc("#d8d1c0"), 0.85 * dim))
        c.drawRect(skia.Rect(dx, ground - dh, dx + dw, ground), fill(hexc(doors[r.integers(0, len(doors))])))
        c.drawRect(skia.Rect(dx + dw * 0.12, ground - dh + dh * 0.22, dx + dw * 0.88, ground - dh * 0.45),
                   stroke(hexc("#000000"), max(0.6, dw * 0.03), a=0.4))
        fan_lit = lit * (r.random() < lit_p)
        c.drawRect(skia.Rect(dx, ground - dh - hh * 0.07, dx + dw, ground - dh),
                   fill(hexc("#ffb35a") if fan_lit else hexc("#1a1c22"), 0.9))
        c.drawCircle(dx + dw * 0.8, ground - dh * 0.5, max(1, dw * 0.05), fill(hexc("#c9a24a")))
        if step:
            c.drawRect(skia.Rect(dx - 6, ground - hh * 0.035, dx + dw + 6, ground), fill(hexc("#c8c2b4"), dim))
        # windows: ground-floor bay-ish + first floor
        wx = hx + (hw * 0.48 if i % 2 == 0 else hw * 0.12)
        for fl, (wy, wh) in enumerate(((ground - hh * 0.44, hh * 0.3), (top + hh * 0.1, hh * 0.28))):
            is_lit = lit * (r.random() < lit_p)
            sash_window(c, wx, wy, hw * 0.34, wh, lit=is_lit * dim, frost=frost, lw=lw, t=t, seed=seed * 31 + i * 7 + fl)
            if is_lit:
                lamps.append((wx + hw * 0.17, wy + wh * 0.5, is_lit))
            # stone lintel
            c.drawRect(skia.Rect(wx - hw * 0.02, wy - hh * 0.03, wx + hw * 0.36, wy), fill(hexc("#bdb39f"), 0.85 * dim))
        # small first-floor window over the door
        sash_window(c, dx + dw * 0.1, top + hh * 0.12, dw * 0.8, hh * 0.22, lit=0.0, frost=frost, lw=lw, seed=seed + i)
        # drainpipe
        c.drawLine(hx + hw - 3, top, hx + hw - 3, ground, stroke(hexc("#202022"), max(1, hw * 0.012)))
    c.drawRect(wall, stroke(INK, lw * 0.7, a=0.5))
    return pots, lamps


# ====================================================================== street furniture
def lamp_post(c, x, ground, h, on=1.0, lw=1.5, col_="#1b1d1c", t=0.0, seed=0):
    """cast-iron London lamp post with lantern. returns lantern centre."""
    pc = hexc(col_)
    w = h * 0.03
    c.drawPath(poly([(x - w * 1.8, ground), (x + w * 1.8, ground), (x + w * 1.1, ground - h * 0.12), (x - w * 1.1, ground - h * 0.12)]), fill(pc))
    c.drawRect(skia.Rect(x - w * 0.7, ground - h * 0.92, x + w * 0.7, ground - h * 0.1), fill(pc))
    c.drawRect(skia.Rect(x - w * 0.7, ground - h * 0.92, x - w * 0.3, ground - h * 0.1), fill(shade(pc, 1.8), 0.4))
    # ladder bar
    c.drawLine(x - w * 3, ground - h * 0.86, x + w * 3, ground - h * 0.86, stroke(pc, w * 0.6))
    # lantern
    ly = ground - h * 0.98
    lwid = w * 3.2
    lan = poly([(x - lwid * 0.55, ly + lwid * 0.9), (x + lwid * 0.55, ly + lwid * 0.9), (x + lwid * 0.75, ly - lwid * 0.5),
                (x - lwid * 0.75, ly - lwid * 0.5)])
    fl = 0.93 + 0.07 * n1(t * 4.0, seed)
    c.drawPath(lan, fill(mix(hexc("#2a2a26"), hexc("#ffd18a"), on * fl)))
    c.drawPath(lan, stroke(pc, max(1, w * 0.4)))
    c.drawLine(x, ly - lwid * 0.5, x, ly + lwid * 0.9, stroke(pc, max(0.8, w * 0.25)))
    c.drawPath(poly([(x - lwid * 0.9, ly - lwid * 0.5), (x + lwid * 0.9, ly - lwid * 0.5), (x, ly - lwid * 1.2)]), fill(pc))
    c.drawCircle(x, ly - lwid * 1.3, w * 0.5, fill(pc))
    return (x, ly + lwid * 0.2)


def phone_box(c, x, ground, h, lit=0.6, lw=1.5, frost=0.0):
    """K6 telephone kiosk, front view."""
    w = h * 0.36
    red = hexc("#c2271d")
    body = skia.Rect(x - w / 2, ground - h * 0.94, x + w / 2, ground)
    c.drawRect(body, fill(red))
    c.drawRect(skia.Rect(x - w / 2, ground - h * 0.94, x - w / 2 + w * 0.1, ground), fill(shade(red, 1.25)))
    # domed top
    c.drawPath(spline([(x - w * 0.55, ground - h * 0.94), (x - w * 0.45, ground - h * 0.99), (x, ground - h * 1.02),
                       (x + w * 0.45, ground - h * 0.99), (x + w * 0.55, ground - h * 0.94)], False), fill(red))
    # TELEPHONE sign
    c.drawRect(skia.Rect(x - w * 0.38, ground - h * 0.91, x + w * 0.38, ground - h * 0.85), fill(mix(hexc("#e8e2cc"), hexc("#fff1c0"), lit)))
    # glazing 8 x 3
    gx0, gx1 = x - w * 0.36, x + w * 0.36
    gy0, gy1 = ground - h * 0.82, ground - h * 0.12
    c.drawRect(skia.Rect(gx0, gy0, gx1, gy1), fill(mix(hexc("#1a1c1e"), hexc("#ffcf7a"), lit * 0.7)))
    for k in range(1, 3):
        xx = gx0 + (gx1 - gx0) * k / 3
        c.drawLine(xx, gy0, xx, gy1, stroke(red, w * 0.035))
    for k in range(1, 8):
        yy = gy0 + (gy1 - gy0) * k / 8
        c.drawLine(gx0, yy, gx1, yy, stroke(red, w * 0.03))
    c.drawRect(skia.Rect(gx0, gy0, gx1, gy1), stroke(red, w * 0.05))
    if frost > 0:
        c.drawRect(skia.Rect(gx0, gy0, gx1, gy1), fill(hexc("#dfe8f0"), 0.25 * frost))
    c.drawRect(body, stroke(INK, lw * 0.7))
    return (x, (gy0 + gy1) / 2)


def cobbles(c, x0, y0, x1, y1, horizon, vx, *, wet=0.6, base="#3a3631", t=0.0, frost=0.0, seed=2, kerb=True,
            reflections=()):
    """street surface in perspective: setts converge to (vx, horizon). reflections: [(x, y_light, w, rgb, a)]"""
    bc = hexc(base)
    c.drawRect(skia.Rect(x0, y0, x1, y1), lgrad((0, y0), (0, y1), [(0, list(shade(bc, 0.7)[:3]) + [1]), (1, list(shade(bc, 1.1)[:3]) + [1])]))
    r = rng(seed)
    # rows of setts, spacing grows toward the camera
    yy = y0
    k = 0
    while yy < y1:
        d = max(0.0, (yy - horizon) / max(1, (y1 - horizon)))
        step_ = 3 + 26 * d ** 1.2
        c.drawLine(x0, yy, x1, yy, stroke(shade(bc, 0.55), max(0.6, step_ * 0.08), a=0.6))
        # staggered joints
        nx = 18
        for j in range(nx + 1):
            u = (j + (k % 2) * 0.5) / nx - 0.5
            xa = vx + u * (x1 - x0) * 2.2 * d
            xb = vx + u * (x1 - x0) * 2.2 * min(1.2, (yy + step_ - horizon) / max(1, (y1 - horizon)))
            c.drawLine(xa, yy, xb, yy + step_, stroke(shade(bc, 0.6), max(0.5, step_ * 0.06), a=0.45))
        yy += step_
        k += 1
    # wet sheen + reflections
    if wet > 0:
        c.drawRect(skia.Rect(x0, y0, x1, y1), lgrad((0, y0), (0, y1), [(0, [0.7, 0.75, 0.8, 0.18 * wet]), (0.4, [0, 0, 0, 0])],
                                                    blend=skia.BlendMode.kScreen))
        for (rx, ry, rw, rgb, ra) in reflections:
            ln = (y1 - ry)
            c.drawRect(skia.Rect(rx - rw, ry, rx + rw, y1),
                       lgrad((rx, ry), (rx, ry + ln), [(0, list(rgb[:3]) + [ra * wet]), (0.5, list(rgb[:3]) + [ra * wet * 0.35]),
                                                       (1, list(rgb[:3]) + [0])], blend=skia.BlendMode.kPlus))
    if frost > 0:
        c.drawRect(skia.Rect(x0, y0, x1, y1), fill(hexc("#c9d6e4"), 0.22 * frost))
        for j in range(160):
            fx, fy = r.uniform(x0, x1), r.uniform(y0, y1)
            c.drawCircle(fx, fy, r.uniform(0.6, 2.2) * (0.3 + (fy - y0) / max(1, y1 - y0)), fill(hexc("#e8f0ff"), 0.35 * frost))


# ====================================================================== RT bus (rear view)
def rt_bus_rear(c, x, ground, h, t, *, lw=2.0, interior=1.0, sway=0.0, route="11", dest="VICTORIA",
                lights_on=1.0, dirt=0.3, platform_lamp=1.0, ret_geom=False):
    """AEC Regent III RT, seen from behind. Open rear platform on the nearside (screen-left).
    (x, ground) = centre bottom between rear wheels. h = height of bus. Returns geometry dict."""
    w = h * 0.585  # 2.5 m wide / 4.3 m high
    L, R = x - w / 2, x + w / 2
    top = ground - h
    body_bot = ground - h * 0.08
    deck = ground - h * 0.52       # floor of upper deck (between-decks band)
    plat_floor = ground - h * 0.1
    c.save()
    c.rotate(sway, x, ground)
    red, hi, sh = RED_BUS, RED_BUS_HI, RED_BUS_SH
    # rear wheels/tyres peeking under
    for sx in (-1, 1):
        c.drawPath(rrect(x + sx * w * 0.36 - w * 0.09, ground - h * 0.1, w * 0.18, h * 0.1, h * 0.02), fill(hexc("#0b0b0c")))
    # main body silhouette: rounded roof dome, slight tumblehome
    body = spline([(L + w * 0.02, body_bot), (L, deck), (L + w * 0.01, top + h * 0.12), (L + w * 0.08, top + h * 0.025),
                   (x, top), (R - w * 0.08, top + h * 0.025), (R - w * 0.01, top + h * 0.12), (R, deck), (R - w * 0.02, body_bot)],
                  True, 0.35)
    c.drawPath(body, fill(red))
    geom = dict(L=L, R=R, top=top, deck=deck, plat_floor=plat_floor, w=w)
    with clip_to(c, body):
        # cream between-decks band
        c.drawRect(skia.Rect(L, deck - h * 0.035, R, deck + h * 0.025), fill(hexc("#d9cfb0")))
        # side-lighting gradient
        c.drawPaint(lgrad((L, 0), (R, 0), [(0, list(hi[:3]) + [0.35]), (0.25, [0, 0, 0, 0]), (0.85, [0, 0, 0, 0.0]),
                                           (1, list(sh[:3]) + [0.6])]))
        c.drawPaint(lgrad((0, top), (0, top + h * 0.12), [(0, list(hi[:3]) + [0.45]), (1, [0, 0, 0, 0])]))
        # upper deck rear windows (emergency window pair) with warm interior
        uw_y0, uw_y1 = top + h * 0.13, deck - h * 0.09
        for k, (a, b) in enumerate(((L + w * 0.1, x - w * 0.02), (x + w * 0.02, R - w * 0.1))):
            win = rrect(a, uw_y0, b - a, uw_y1 - uw_y0, w * 0.03)
            c.drawPath(win, fill(mix(hexc("#121418"), hexc("#ffbe6a"), 0.75 * interior)))
            with clip_to(c, win):
                # passengers' heads silhouettes inside
                for j in range(2):
                    hx = a + (b - a) * (0.3 + 0.45 * j)
                    c.drawCircle(hx, uw_y1 - (uw_y1 - uw_y0) * 0.35, (b - a) * 0.11, fill(hexc("#3a2516"), 0.75 * interior))
                    c.drawRect(skia.Rect(hx - (b - a) * 0.16, uw_y1 - (uw_y1 - uw_y0) * 0.22, hx + (b - a) * 0.16, uw_y1),
                               fill(hexc("#2a1c12"), 0.75 * interior))
                c.drawPaint(lgrad((a, uw_y0), (b, uw_y1), [(0, [1, 1, 1, 0.18]), (0.4, [1, 1, 1, 0.0])]))
            c.drawPath(win, stroke(hexc("#1a0a08"), max(1, lw * 1.2)))
        # route number box (top centre)
        rb = skia.Rect(x - w * 0.09, top + h * 0.035, x + w * 0.09, top + h * 0.1)
        c.drawRect(rb, fill(hexc("#101010")))
        f = font("Montserrat-ExtraBold.ttf", h * 0.05)
        tw = text_width(route, f)
        c.drawString(route, x - tw / 2, top + h * 0.088, f, fill(hexc("#f4efe0"), 0.95))
        # platform opening on nearside (screen-left): lower deck
        po = skia.Path()
        pL, pR = L + w * 0.03, L + w * 0.43
        po.addRect(skia.Rect(pL, deck + h * 0.03, pR, plat_floor))
        c.drawPath(po, fill(mix(hexc("#14100e"), hexc("#ffb862"), 0.62 * interior)))
        with clip_to(c, po):
            # interior: stairs going up behind, lit ceiling, seat backs
            c.drawPaint(lgrad((0, deck), (0, plat_floor), [(0, [1.0, 0.85, 0.55, 0.55 * interior]), (1, [0.2, 0.1, 0.05, 0.6])]))
            for k in range(6):  # stair treads (rising to the right)
                sy = plat_floor - (k + 1) * h * 0.06
                c.drawRect(skia.Rect(pL + w * (0.2 + 0.03 * k), sy, pR, sy + h * 0.012), fill(hexc("#2a1a10"), 0.8))
            c.drawRect(skia.Rect(pL, deck + h * 0.03, pR, deck + h * 0.05), fill(hexc("#fff0c8"), 0.6 * interior))
            # seat backs in the saloon beyond
            for k in range(3):
                c.drawPath(rrect(pL + w * (0.02 + 0.09 * k), plat_floor - h * 0.17 + k * h * 0.01, w * 0.07, h * 0.09, w * 0.015),
                           fill(hexc("#5a2c1c"), 0.85))
        geom["platform"] = (pL, pR, deck + h * 0.03, plat_floor)
        # lower rear window (offside) + used-ticket box + lights
        lw_r = rrect(x + w * 0.04, deck + h * 0.06, R - x - w * 0.12, h * 0.14, w * 0.02)
        c.drawPath(lw_r, fill(mix(hexc("#121418"), hexc("#ffbe6a"), 0.6 * interior)))
        c.drawPath(lw_r, stroke(hexc("#1a0a08"), max(1, lw)))
        # registration plate + rear lamps
        c.drawRect(skia.Rect(x + w * 0.08, ground - h * 0.2, x + w * 0.3, ground - h * 0.16), fill(hexc("#0d0d0d")))
        for k in range(5):
            c.drawRect(skia.Rect(x + w * (0.1 + 0.04 * k), ground - h * 0.195, x + w * (0.125 + 0.04 * k), ground - h * 0.165),
                       fill(hexc("#d8d2c0")))
        # grime toward the bottom
        c.drawPaint(lgrad((0, ground - h * 0.35), (0, ground), [(0, [0.1, 0.07, 0.05, 0.0]), (1, [0.1, 0.07, 0.05, 0.55 * dirt + 0.2])]))
    c.drawPath(body, stroke(hexc("#2a0806"), max(1, lw)))
    # platform floor + edge + vertical pole (the conductor's pole)
    pL, pR, py0, py1 = geom["platform"]
    c.drawRect(skia.Rect(pL - w * 0.02, py1, pR, py1 + h * 0.02), fill(hexc("#2c2a28")))
    c.drawLine(pL - w * 0.02, py1, pR, py1, stroke(hexc("#9a9688"), max(1, lw)))
    pole_x = pL + w * 0.015
    geom["pole_x"] = pole_x
    c.drawLine(pole_x, py0 - h * 0.01, pole_x, py1, stroke(hexc("#c9c3b0"), max(2, w * 0.018)))
    c.drawLine(pole_x - w * 0.004, py0, pole_x - w * 0.004, py1, stroke(hexc("#ffffff"), max(1, w * 0.005), a=0.6))
    # tail lamps and platform lamp
    tl = [(L + w * 0.06, ground - h * 0.24), (R - w * 0.06, ground - h * 0.24)]
    for (tx, ty) in tl:
        c.drawCircle(tx, ty, w * 0.025, fill(mix(hexc("#3a0a08"), hexc("#ff3a22"), lights_on)))
    geom["tail"] = tl
    geom["plat_lamp"] = ((pL + pR) / 2, py0 + h * 0.01)
    c.restore()
    return geom


def rt_bus_side(c, x, ground, length, t, *, lw=2.0, facing=1, interior=0.8, wheel_rot=0.0, lights_on=1.0, route="11",
                sil=0.0):
    """RT bus side elevation (for distant passes). (x, ground) = rear wheel contact. facing=+1 drives right."""
    h = length * 0.55
    with xform(c, x, ground, 0, facing, 1):
        top = -h
        body = spline([(0, -h * 0.08), (-length * 0.02, -h * 0.5), (0, -h * 0.9), (length * 0.06, -h), (length * 0.9, -h),
                       (length * 0.98, -h * 0.93), (length, -h * 0.5), (length, -h * 0.08)], True, 0.25)
        c.drawPath(body, fill(mix(RED_BUS, hexc("#202020"), sil)))
        with clip_to(c, body):
            c.drawRect(skia.Rect(-10, -h * 0.55, length + 10, -h * 0.5), fill(mix(hexc("#d9cfb0"), hexc("#222"), sil)))
            for row, (y0, y1) in enumerate(((-h * 0.88, -h * 0.62), (-h * 0.45, -h * 0.25))):
                nwin = 6 if row == 0 else 5
                for k in range(nwin):
                    wx0 = length * (0.06 + 0.15 * k) + (length * 0.1 if row == 1 else 0)
                    c.drawPath(rrect(wx0, y0, length * 0.12, y1 - y0, 4), fill(mix(hexc("#151515"), hexc("#ffbe6a"), interior * (1 - sil))))
            c.drawPaint(lgrad((0, -h), (0, 0), [(0, [1, 0.5, 0.4, 0.25 * (1 - sil)]), (1, [0, 0, 0, 0.45])]))
        for wx in (length * 0.2, length * 0.8):
            c.drawCircle(wx, -h * 0.06, h * 0.085, fill(hexc("#0c0c0c")))
            c.drawCircle(wx, -h * 0.06, h * 0.045, fill(hexc("#555048")))
            a = wheel_rot
            c.drawLine(wx + math.cos(a) * h * 0.03, -h * 0.06 + math.sin(a) * h * 0.03, wx - math.cos(a) * h * 0.03,
                       -h * 0.06 - math.sin(a) * h * 0.03, stroke(hexc("#222"), 2))
        c.drawPath(body, stroke(INK, lw * 0.7, a=0.8))
        # headlamps
        c.drawCircle(length * 0.985, -h * 0.16, h * 0.03, fill(mix(hexc("#333"), hexc("#fff2c0"), lights_on)))


def taxi(c, x, ground, length, t, *, facing=1, lights_on=1.0, body="#141414", lw=1.5):
    """Austin FX3-style black cab, side view (generic period taxi)."""
    h = length * 0.42
    bc = hexc(body)
    with xform(c, x, ground, 0, facing, 1):
        b = spline([(0, -h * 0.25), (length * 0.02, -h * 0.55), (length * 0.22, -h * 0.6), (length * 0.32, -h * 0.98),
                    (length * 0.75, -h * 1.0), (length * 0.84, -h * 0.62), (length * 0.98, -h * 0.55), (length, -h * 0.3),
                    (length * 0.95, -h * 0.12), (length * 0.05, -h * 0.12)], True, 0.35)
        c.drawPath(b, fill(bc))
        with clip_to(c, b):
            c.drawPaint(lgrad((0, -h), (0, 0), [(0, [0.6, 0.6, 0.65, 0.35]), (0.5, [0, 0, 0, 0])]))
            c.drawPath(poly([(length * 0.36, -h * 0.92), (length * 0.52, -h * 0.92), (length * 0.52, -h * 0.64), (length * 0.33, -h * 0.64)]),
                       fill(hexc("#2a2e33")))
            c.drawPath(poly([(length * 0.55, -h * 0.92), (length * 0.73, -h * 0.92), (length * 0.8, -h * 0.64), (length * 0.55, -h * 0.64)]),
                       fill(hexc("#2a2e33")))
        for wx in (length * 0.2, length * 0.8):
            c.drawCircle(wx, -h * 0.14, h * 0.16, fill(hexc("#070707")))
            c.drawCircle(wx, -h * 0.14, h * 0.08, fill(hexc("#7d7a74")))
        # TAXI sign
        c.drawRect(skia.Rect(length * 0.5, -h * 1.08, length * 0.6, -h * 1.0), fill(mix(hexc("#665a3a"), hexc("#ffd36a"), lights_on)))
        c.drawCircle(length * 0.97, -h * 0.42, h * 0.07, fill(mix(hexc("#555"), hexc("#fff4cc"), lights_on)))
        c.drawPath(b, stroke(INK, lw, a=0.6))


# ====================================================================== interior: parlour + coal fire
def coal_lump(c, x, y, r, seed, glow_a=0.0, t=0.0):
    rr = rng(seed)
    n = 7
    pts = []
    for k in range(n):
        a = 2 * math.pi * k / n + rr.uniform(-0.2, 0.2)
        rad = r * rr.uniform(0.7, 1.15)
        pts.append((x + math.cos(a) * rad, y + math.sin(a) * rad * 0.8))
    p = poly(pts)
    c.drawPath(p, fill(hexc("#141210")))
    with clip_to(c, p):
        c.drawPaint(lgrad((x - r, y - r), (x + r, y + r), [(0, [0.45, 0.45, 0.5, 0.5]), (0.5, [0, 0, 0, 0])]))  # anthracite sheen
        if glow_a > 0:
            fl = 0.75 + 0.25 * n1(t * 3.0 + seed, seed)
            c.drawPaint(lgrad((x, y + r), (x, y - r), [(0, [1.0, 0.35, 0.05, glow_a * fl]), (0.6, [0.9, 0.2, 0.02, glow_a * 0.3 * fl]),
                                                       (1, [0, 0, 0, 0])], blend=skia.BlendMode.kPlus))
            # glowing cracks
            for k in range(2):
                a0 = rr.uniform(0, 6.28)
                cp = skia.Path()
                cp.moveTo(x + math.cos(a0) * r * 0.2, y + math.sin(a0) * r * 0.2)
                cp.lineTo(x + math.cos(a0 + 0.4) * r * 0.8, y + math.sin(a0 + 0.4) * r * 0.7)
                c.drawPath(cp, stroke(hexc("#ff7a1a"), max(1, r * 0.08), a=glow_a * fl, blur=r * 0.05))
    return p


def flames(c, cx, base_y, width, height, t, *, seed=0, intensity=1.0, n=9, soft=1.0):
    """layered animated coal-fire flames: sinuous tongues, each drawn as a soft outer glow,
    an orange body and a yellow-white core; detached flame-tips flicker above (additive)."""
    rr = rng(seed)
    n = int(n * 1.7)
    for k in range(n):
        u = (k + rr.uniform(0.2, 0.8)) / n
        fx = cx + (u - 0.5) * width * 0.95 + width * 0.03 * n1(t * 1.7 + k, seed)
        hh = height * (0.35 + 0.65 * rr.random() ** 1.5) * (0.7 + 0.45 * fbm1(t * 3.1 + k * 1.3, seed + k)) * intensity
        ww = width * (0.035 + 0.035 * rr.random())
        ph = t * (5.0 + 2 * rr.random()) + k * 1.7
        flick = 0.7 + 0.3 * n1(t * 9.0 + k * 3.1, seed + 3)
        for layer_i, (wk, hk, cols, blur) in enumerate((
                (1.6, 1.08, ([1.0, 0.35, 0.05, 0.35], [0.8, 0.12, 0.0, 0.0]), 0.5),
                (1.0, 1.0, ([1.0, 0.62, 0.12, 0.85], [0.9, 0.25, 0.02, 0.0]), 0.12),
                (0.45, 0.62, ([1.0, 0.97, 0.75, 0.95], [1.0, 0.75, 0.3, 0.0]), 0.08))):
            w_ = ww * wk
            h_ = hh * hk
            p = skia.Path()
            p.moveTo(fx - w_, base_y)
            # sinuous S-curve body: two lateral waves travelling up the tongue
            s1 = math.sin(ph) * w_ * 0.9
            s2 = math.sin(ph * 1.3 + 1.0) * w_ * 1.3
            tipx = fx + math.sin(ph * 0.8 + 2.0) * w_ * 1.6
            p.cubicTo(fx - w_ * 1.2 + s1, base_y - h_ * 0.35, fx - w_ * 0.5 + s2, base_y - h_ * 0.7, tipx, base_y - h_)
            p.cubicTo(fx + w_ * 0.5 + s2, base_y - h_ * 0.68, fx + w_ * 1.2 + s1, base_y - h_ * 0.3, fx + w_, base_y)
            p.close()
            paint = lgrad((fx, base_y), (fx, base_y - h_), [(0, [cols[0][0], cols[0][1], cols[0][2], cols[0][3] * flick]),
                                                           (0.55, [cols[0][0], cols[0][1] * 0.9, cols[0][2] * 0.8, cols[0][3] * 0.8 * flick]),
                                                           (1, cols[1])], blend=skia.BlendMode.kPlus)
            if blur * soft > 0:
                paint.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, max(0.5, w_ * blur * soft)))
            c.drawPath(p, paint)
        # detached tip licking upward
        cyc = (t * 2.2 + rr.random()) % 1.0
        if cyc < 0.5:
            ty = base_y - hh * (0.95 + 0.6 * cyc)
            tr = ww * 0.7 * (1 - cyc * 2)
            c.drawPath(ellipse(fx + math.sin(ph) * ww, ty, tr * 0.7, tr * 1.6),
                       fill(hexc("#ff9a30"), 0.6 * (1 - cyc * 2) * flick, blend=skia.BlendMode.kPlus, blur=tr * 0.3))
    glow(c, cx, base_y - height * 0.3, width * 1.1, hexc("#ff8a2a"), a=0.3 * intensity)


def sparks(c, cx, base_y, width, t, *, rate=14, life=1.1, seed=5, rise=260, alpha=1.0):
    first = math.floor((t - life) * rate)
    for k in range(first, math.floor(t * rate) + 1):
        age = t - k / rate
        if age < 0 or age > life:
            continue
        h = (math.sin(k * 12.9898 + seed) * 43758.5453) % 1.0
        h2 = (math.sin(k * 78.233 + seed) * 12345.678) % 1.0
        x = cx + (h - 0.5) * width + 40 * math.sin(age * 4 + k) * age
        y = base_y - rise * age * (0.6 + 0.6 * h2)
        a = alpha * (1 - age / life) ** 1.5
        c.drawCircle(x, y, 1.5 + 2.0 * h2, fill(hexc("#ffb14a"), a))
        c.drawCircle(x, y, 6 + 4 * h2, fill(hexc("#ff7a1a"), a * 0.25, blur=4))


def wallpaper(c, x0, y0, x1, y1, base="#5e6a4e", motif="#7a8460", scale=1.0, light=None):
    c.drawRect(skia.Rect(x0, y0, x1, y1), fill(hexc(base)))
    s = 70 * scale
    m = hexc(motif)
    yy = y0
    k = 0
    while yy < y1 + s:
        xx = x0 + (s / 2 if k % 2 else 0)
        while xx < x1 + s:
            # stylised floral sprig: diamond + 4 leaves
            c.drawPath(poly([(xx, yy - s * 0.18), (xx + s * 0.1, yy), (xx, yy + s * 0.18), (xx - s * 0.1, yy)]), fill(m, 0.55))
            for a in (0.8, 2.35, 3.9, 5.5):
                c.drawPath(ellipse(xx + math.cos(a) * s * 0.2, yy + math.sin(a) * s * 0.2, s * 0.06, s * 0.035), fill(m, 0.35))
            xx += s
        yy += s * 0.8
        k += 1
    # vertical stripes of the paper
    for k in range(int((x1 - x0) / (s * 0.5)) + 1):
        xx = x0 + k * s * 0.5
        c.drawLine(xx, y0, xx, y1, stroke(shade(hexc(base), 0.85), 1.5, a=0.35))


def frost_window(c, x, y, w, h, t, *, frost=0.8, outside_top="#8fa3bd", outside_bot="#c9d3dd", cur="#e6e0cf", seed=3):
    """interior view of a sash window with frost ferns on the glass and net curtains"""
    c.drawRect(skia.Rect(x - w * 0.1, y - h * 0.06, x + w * 1.1, y + h * 1.08), fill(hexc("#e6e0d0")))  # architrave
    c.drawRect(skia.Rect(x, y, x + w, y + h), lgrad((0, y), (0, y + h), [(0, hexc(outside_top)), (1, hexc(outside_bot))]))
    # houses opposite, through the glass (soft)
    for k in range(4):
        c.drawRect(skia.Rect(x + w * (k * 0.27 - 0.05), y + h * 0.35 + (k % 2) * h * 0.04, x + w * (k * 0.27 + 0.2), y + h),
                   fill(hexc("#5d5a63"), 0.55))
        c.drawRect(skia.Rect(x + w * (k * 0.27 + 0.03), y + h * 0.5, x + w * (k * 0.27 + 0.09), y + h * 0.6), fill(hexc("#ffcf80"), 0.7))
    # chimney smoke opposite
    smoke_plume(c, t, x + w * 0.3, y + h * 0.32, rate=6, life=3.5, rise=30, spread=6, grow=40, r0=6, wind=(10, 0),
                color="#6d6a72", color2="#a6a8b2", alpha=0.45, seed=seed)
    # frost: fern-like crystals growing from the edges
    r = rng(seed)
    if frost > 0:
        c.drawRect(skia.Rect(x, y, x + w, y + h), rgrad((x + w / 2, y + h / 2), max(w, h) * 0.7,
                                                        [(0, [1, 1, 1, 0.0]), (0.55, [0.92, 0.96, 1, 0.18 * frost]), (1, [0.95, 0.98, 1, 0.75 * frost])]))
        for k in range(70):
            side = r.integers(0, 4)
            if side == 0:
                sx, sy, a = x + r.uniform(0, w), y + h, -math.pi / 2
            elif side == 1:
                sx, sy, a = x + r.uniform(0, w), y, math.pi / 2
            elif side == 2:
                sx, sy, a = x, y + r.uniform(0, h), 0.0
            else:
                sx, sy, a = x + w, y + r.uniform(0, h), math.pi
            a += r.uniform(-0.7, 0.7)
            L = r.uniform(0.08, 0.28) * min(w, h) * frost
            ex, ey = sx + math.cos(a) * L, sy + math.sin(a) * L
            c.drawLine(sx, sy, ex, ey, stroke(hexc("#f4f8ff"), 1.4, a=0.55))
            for j in range(1, 5):
                bx, by = sx + (ex - sx) * j / 5, sy + (ey - sy) * j / 5
                for sgn in (-1, 1):
                    ba = a + sgn * 0.75
                    bl = L * 0.25 * (1 - j / 6)
                    c.drawLine(bx, by, bx + math.cos(ba) * bl, by + math.sin(ba) * bl, stroke(hexc("#f4f8ff"), 1.0, a=0.45))
    # glazing bars + sashes
    c.drawRect(skia.Rect(x, y, x + w, y + h), stroke(hexc("#efe9db"), w * 0.05))
    c.drawLine(x, y + h * 0.5, x + w, y + h * 0.5, stroke(hexc("#efe9db"), w * 0.045))
    c.drawLine(x + w / 2, y, x + w / 2, y + h, stroke(hexc("#efe9db"), w * 0.025))
    # net curtains (lower half) with gentle sway
    sway = 3 * math.sin(t * 0.8)
    for k in range(int(w / 9)):
        xx = x + k * 9 + 4
        c.drawLine(xx, y + h * 0.5, xx + sway * (k % 3) / 3, y + h, stroke(hexc(cur), 3.0, a=0.35))
    # heavy side drapes
    for sx_, dirn in ((x - w * 0.16, 1), (x + w * 1.16, -1)):
        d = spline([(sx_, y - h * 0.1), (sx_ + dirn * w * 0.22, y - h * 0.1), (sx_ + dirn * w * 0.16, y + h * 0.5),
                    (sx_ + dirn * w * 0.2, y + h * 1.12), (sx_, y + h * 1.12)], True, 0.4)
        c.drawPath(d, fill(hexc("#6a2a24")))
        with clip_to(c, d):
            for j in range(5):
                xx = sx_ + dirn * w * 0.04 * j
                c.drawLine(xx, y - h * 0.1, xx + dirn * 4, y + h * 1.12, stroke(hexc("#3a1410"), 5, a=0.5, blur=3))


def mantel_clock(c, x, y, s):
    c.drawPath(spline([(x - s, y), (x - s, y - s * 0.7), (x - s * 0.6, y - s * 1.2), (x, y - s * 1.35), (x + s * 0.6, y - s * 1.2),
                       (x + s, y - s * 0.7), (x + s, y)], True, 0.4), fill(hexc("#4a2a16")))
    c.drawCircle(x, y - s * 0.7, s * 0.45, fill(hexc("#eee4c8")))
    c.drawCircle(x, y - s * 0.7, s * 0.45, stroke(hexc("#b08a3a"), s * 0.08))
    c.drawLine(x, y - s * 0.7, x + s * 0.2, y - s * 0.85, stroke(hexc("#111"), s * 0.05))
    c.drawLine(x, y - s * 0.7, x - s * 0.05, y - s * 0.98, stroke(hexc("#111"), s * 0.04))


def coal_scuttle(c, x, y, s, ang=0.0, coal=True, light=0.0):
    """coal scuttle (helmet type) — (x, y) = base centre"""
    with xform(c, x, y, ang):
        body = spline([(-s, 0), (-s * 1.05, -s * 0.7), (-s * 0.6, -s * 1.05), (s * 0.7, -s * 0.95), (s * 1.3, -s * 0.5), (s * 0.95, 0)], True, 0.4)
        c.drawPath(body, fill(hexc("#2e2a26")))
        with clip_to(c, body):
            c.drawPaint(lgrad((-s, -s), (s, 0), [(0, [0.7, 0.6, 0.5, 0.35]), (0.6, [0, 0, 0, 0])]))
            if light > 0:
                c.drawPaint(lgrad((s, 0), (-s, -s), [(0, [1.0, 0.5, 0.15, light]), (0.7, [0, 0, 0, 0])], blend=skia.BlendMode.kPlus))
        c.drawPath(body, stroke(INK, max(1, s * 0.05)))
        c.drawPath(spline([(-s * 0.5, -s * 1.0), (-s * 0.2, -s * 1.5), (s * 0.4, -s * 1.4), (s * 0.6, -s * 0.95)], False),
                   stroke(hexc("#7a6a4a"), s * 0.08))
        if coal:
            for k in range(6):
                coal_lump(c, s * (0.4 + 0.16 * (k % 3)), -s * (0.55 + 0.12 * (k // 3)), s * 0.16, 40 + k)


def armchair(c, x, y, s, colr="#6b4a32"):
    cc = hexc(colr)
    c.drawPath(rrect(x - s, y - s * 1.5, s * 2, s * 1.2, s * 0.35), fill(shade(cc, 0.8)))       # back
    c.drawPath(rrect(x - s * 1.15, y - s * 0.75, s * 0.4, s * 0.8, s * 0.15), fill(cc))           # arms
    c.drawPath(rrect(x + s * 0.75, y - s * 0.75, s * 0.4, s * 0.8, s * 0.15), fill(cc))
    c.drawPath(rrect(x - s * 0.8, y - s * 0.55, s * 1.6, s * 0.45, s * 0.1), fill(shade(cc, 1.1)))
    c.drawRect(skia.Rect(x - s * 1.1, y, x + s * 1.1, y + s * 0.15), fill(shade(cc, 0.5)))
    # antimacassar
    c.drawPath(rrect(x - s * 0.45, y - s * 1.45, s * 0.9, s * 0.35, s * 0.05), fill(hexc("#efe8d8"), 0.9))


def fireplace(c, cx, floor_y, w, h, t, *, fire=1.0, seed=0, coal_extra=0.0, extra_t=0.0, surround="#3a2a22", tiles="#2f5a52"):
    """cast-iron tiled fireplace with a burning coal grate. returns (fire_cx, fire_base_y, opening_w)"""
    sc = hexc(surround)
    # wooden mantel surround
    c.drawRect(skia.Rect(cx - w / 2, floor_y - h, cx + w / 2, floor_y), fill(sc))
    c.drawRect(skia.Rect(cx - w * 0.58, floor_y - h - h * 0.06, cx + w * 0.58, floor_y - h + h * 0.02), fill(shade(sc, 1.25)))
    # tiles
    ti = skia.Rect(cx - w * 0.4, floor_y - h * 0.86, cx + w * 0.4, floor_y)
    c.drawRect(ti, fill(hexc(tiles)))
    for k in range(10):
        yy = ti.top() + k * ti.height() / 10
        c.drawLine(ti.left(), yy, ti.right(), yy, stroke(shade(hexc(tiles), 0.6), 2))
    for k in range(5):
        xx = ti.left() + k * ti.width() / 5
        c.drawLine(xx, ti.top(), xx, ti.bottom(), stroke(shade(hexc(tiles), 0.6), 2))
    # arched iron opening
    ow, oh = w * 0.52, h * 0.62
    op = skia.Path()
    op.moveTo(cx - ow / 2, floor_y)
    op.lineTo(cx - ow / 2, floor_y - oh * 0.7)
    op.quadTo(cx - ow / 2, floor_y - oh, cx, floor_y - oh)
    op.quadTo(cx + ow / 2, floor_y - oh, cx + ow / 2, floor_y - oh * 0.7)
    op.lineTo(cx + ow / 2, floor_y)
    op.close()
    c.drawPath(op, fill(hexc("#0b0807")))
    fb = floor_y - oh * 0.22
    with clip_to(c, op):
        c.drawPaint(rgrad((cx, fb), ow * 0.8, [(0, [1.0, 0.45, 0.1, 0.65 * fire]), (1, [0.2, 0.05, 0.0, 0.0])]))
        flames(c, cx, fb, ow * 0.85, oh * 0.75, t, seed=seed, intensity=fire)
        # coal bed
        rr = rng(seed + 5)
        for k in range(16):
            coal_lump(c, cx + rr.uniform(-0.38, 0.38) * ow, fb + rr.uniform(-0.03, 0.08) * oh, ow * rr.uniform(0.05, 0.08),
                      seed * 100 + k, glow_a=0.9 * fire * rr.uniform(0.4, 1.0), t=t)
    # iron grate bars
    for k in range(5):
        yy = fb + oh * 0.04 * k
        c.drawLine(cx - ow * 0.42, yy, cx + ow * 0.42, yy, stroke(hexc("#0e0c0b"), max(2, oh * 0.02)))
    c.drawPath(op, stroke(hexc("#2a2420"), max(3, w * 0.02)))
    # hearth
    c.drawRect(skia.Rect(cx - w * 0.6, floor_y, cx + w * 0.6, floor_y + h * 0.08), fill(hexc("#4a4440")))
    c.drawRect(skia.Rect(cx - w * 0.6, floor_y, cx + w * 0.6, floor_y + h * 0.08),
               lgrad((0, floor_y), (0, floor_y + h * 0.08), [(0, [1.0, 0.5, 0.15, 0.35 * fire]), (1, [0, 0, 0, 0])], blend=skia.BlendMode.kPlus))
    return (cx, fb, ow)


# ====================================================================== rooftops / city
def roofscape_row(c, t, x0, x1, base_y, h, *, seed=0, colr="#3a3836", lit=0.0, smoke=1.0, smoke_col=("#3a3430", "#8a8070"),
                  wind=(30, -4), plume_scale=1.0, sky_light=None, pot_col="#7a4a32", detail=1.0, t0=-8.0):
    """one depth row of terrace rooftops with chimney stacks; each stack smokes."""
    r = rng(seed)
    cc = hexc(colr)
    x = x0
    stacks = []
    while x < x1:
        bw = h * r.uniform(1.4, 2.6)
        bh = h * r.uniform(0.55, 0.8)
        ridge = base_y - bh - h * r.uniform(0.15, 0.3)
        # pitched roof block (gable end or hipped)
        p = poly([(x, base_y), (x, base_y - bh), (x + bw * 0.12, ridge), (x + bw * 0.88, ridge), (x + bw, base_y - bh), (x + bw, base_y)])
        c.drawPath(p, fill(shade(cc, r.uniform(0.85, 1.12))))
        with clip_to(c, p):
            c.drawRect(skia.Rect(x, ridge, x + bw, base_y - bh), lgrad((0, ridge), (0, base_y - bh),
                                                                      [(0, [0.75, 0.78, 0.85, 0.12 * detail]), (1, [0, 0, 0, 0.12])]))
            if lit > 0:
                for k in range(int(bw / (h * 0.25))):
                    if r.random() < 0.3:
                        wx = x + h * 0.1 + k * h * 0.25
                        c.drawRect(skia.Rect(wx, base_y - bh * 0.7, wx + h * 0.08, base_y - bh * 0.5), fill(hexc("#ffb35a"), lit * r.uniform(0.4, 1)))
        # stacks
        for k in range(r.integers(1, 3)):
            sx = x + bw * r.uniform(0.15, 0.85)
            sw, sh = h * 0.18, h * r.uniform(0.25, 0.4)
            c.drawRect(skia.Rect(sx - sw / 2, ridge - sh, sx + sw / 2, ridge + 2), fill(shade(cc, 0.9)))
            npots = r.integers(2, 5)
            for j in range(npots):
                px = sx - sw / 2 + sw * (j + 0.5) / npots
                c.drawRect(skia.Rect(px - sw * 0.08, ridge - sh - sh * 0.25, px + sw * 0.08, ridge - sh), fill(mix(cc, hexc(pot_col), 0.4)))
            stacks.append((sx, ridge - sh - sh * 0.25, r.uniform(0.6, 1.2)))
        x += bw * r.uniform(0.95, 1.05)
    if smoke > 0:
        for i, (sx, sy, k) in enumerate(stacks):
            smoke_plume(c, t, sx, sy, rate=6 * plume_scale, life=4.5, rise=h * 0.22 * k, spread=h * 0.02, grow=h * 0.38 * k,
                        r0=h * 0.035, wind=(wind[0] * h / 100, wind[1]), color=smoke_col[0], color2=smoke_col[1],
                        alpha=0.42 * smoke, seed=seed * 50 + i, turb=h * 0.08, t0=t0)
    return stacks


def power_station(c, x, base_y, h, t, *, body="#3e3a36", smoke=1.0, smoke_col=("#2a2622", "#6a6258"), seed=9, wind=(40, -6)):
    """brick power station block with four fluted chimneys belching smoke (generic 1930s-50s type)."""
    bc = hexc(body) if isinstance(body, str) else body
    w = h * 1.5
    c.drawRect(skia.Rect(x - w / 2, base_y - h * 0.55, x + w / 2, base_y), fill(bc))
    c.drawRect(skia.Rect(x - w * 0.3, base_y - h * 0.68, x + w * 0.3, base_y - h * 0.5), fill(shade(bc, 1.08)))
    for k in range(9):  # tall vertical windows
        wx = x - w * 0.42 + k * w * 0.105
        c.drawRect(skia.Rect(wx, base_y - h * 0.45, wx + w * 0.03, base_y - h * 0.08), fill(shade(bc, 0.6)))
    tops = []
    for sx in (-0.47, -0.3, 0.3, 0.47):
        cx = x + sx * w
        cw = h * 0.07
        c.drawPath(poly([(cx - cw * 0.8, base_y - h * 0.5), (cx + cw * 0.8, base_y - h * 0.5), (cx + cw * 0.6, base_y - h * 1.2),
                         (cx - cw * 0.6, base_y - h * 1.2)]), fill(shade(bc, 1.35)))
        c.drawPath(poly([(cx - cw * 0.8, base_y - h * 0.5), (cx + cw * 0.8, base_y - h * 0.5), (cx + cw * 0.6, base_y - h * 1.2),
                         (cx - cw * 0.6, base_y - h * 1.2)]), fill(bc, 0.45))
        tops.append((cx, base_y - h * 1.2))
    if smoke > 0:
        for i, (cx, cy) in enumerate(tops):
            smoke_plume(c, t, cx, cy, rate=7, life=6.0, rise=h * 0.35, spread=h * 0.03, grow=h * 0.7, r0=h * 0.05,
                        wind=(wind[0] * h / 200, wind[1]), color=smoke_col[0], color2=smoke_col[1], alpha=0.75 * smoke,
                        seed=seed + i, turb=h * 0.12, t0=-10)
    return tops
