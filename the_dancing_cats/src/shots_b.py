"""Shots S17-S32 (28.27 - 64.6 s): the clinic, the investigation, the water, mercury, the aftermath."""
import math
import numpy as np
import skia
import engine as E
import characters as C
import props as P
import sets as S
import sets2 as S2
import fx as F
from engine import W, H, paint, linear, radial, poly, smooth, ellipse, mixc, shade, clamp, ease, ease_out, ease_in, lerp, vnoise1, tremor
from common import *


def clinic_light(c, cam, st, t, flick=0.0):
    for i, lp in enumerate(st.meta.get("lamps", [])):
        lx, ly = lp[0], lp[1]
        fl = 1.0 - flick * max(0.0, vnoise1(t * 4, 50 + i, 6)) * 0.8
        lantern_glow(c, cam, 0.5, lx, ly, 420, "#f2f6d8", 0.28 * fl, t, i)


# S17 -- the clinic waiting room fills; more keep coming through the door.
@shot(16, 17, "sick", "S17 clinic fills")
def s17(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("clinic"); pr = proj(st)
    cam = E.Cam(x=0, y=0, z=punch(lt, 0.03) * (1.0 + 0.05 * x.u), shake=handheld(t, 2, 61))
    layers(c, st, cam)
    clinic_light(c, cam, st, t, 0.3)
    sh = shader("sick", 0.0, light=(0.0, -1.0), key="#eef2d8", rim="#e6eccc", rim_a=0.45, fog="#a8b0a0")
    def shz(Z):
        return shader("sick", min(0.6, Z / 22), light=(0.0, -1.0), key="#eef2d8", rim="#e6eccc", rim_a=0.4, fog="#a8b0a0")
    # people waiting along both walls (far to near)
    crowd = [("old_man", 101, -2.0, 11.0, "blank"), ("woman2", 102, 2.0, 10.0, "worried"), ("patient", 103, -1.9, 8.2, "pain"),
             ("old_woman", 104, 2.1, 7.4, "grief"), ("fisherman", 105, -2.0, 5.6, "pain"), ("woman", 106, 1.9, 5.0, "worried"),
             ("man", 107, 2.1, 3.4, "blank")]
    entering = [("patient", 111, 0.2, 12.5 - 3.0 * x.u, 0.0), ("old_man", 112, -0.4, 13.5 - 2.6 * x.u, 0.5)]
    items = [(Z, ("c",) + q) for q in crowd for Z in [q[3]]] + [(q[3], ("e",) + q) for q in entering]
    for Z, q in sorted(items, key=lambda a: -a[0]):
        if q[0] == "c":
            _, kind, sd, X, Z, ex = q
            p = merge(C.idle_pose(t, sd), dict(expr=ex, look=(-0.3 * math.copysign(1, X), 0.4), turn=-0.3 * math.copysign(1, X)))
            if ex in ("pain", "blank"):
                p.update(C.ataxic(t, 0.45, sd, F.acc(t, "chu", 0.1)))
                p["expr"] = ex
            human_at(c, cam, pr, 0.5, X, Z, C.Human(kind, sd), p, shz(Z))
        else:
            _, kind, sd, X, Z, ph = q
            p = merge(C.walk_pose(t + ph, 0.55, sd, stagger=0.8), dict(expr="pain", look=(0, 0.3)))
            human_at(c, cam, pr, 0.5, X, Z, C.Human(kind, sd), p, shz(Z))
    # a nurse hurrying across the foreground
    nx = -1.3 + 2.4 * x.u
    human_at(c, cam, pr, 0.5, nx, 2.6, C.Human("nurse", 113),
             merge(C.walk_pose(t, 1.4, 113), dict(expr="worried", look=(0.6, 0.2), turn=0.5, armL=(0.3, 1.6), armR=(-0.2, -0.2))), sh)
    F.dust(c, t, 50, 61, "#f2f6d8", 0.3, (0, 0, W, H * 0.6), (1, 3), (4, -3))


# S18 -- the doctor holds a trembling hand; a cat on the sill outside cries out (30.917 s).
@shot(17, 18, "sick", "S18 doctor and patient")
def s18(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("exam")
    cam = E.Cam(x=-10 * x.u, y=0, z=punch(lt, 0.03) * (1.02 + 0.03 * x.u), shake=handheld(t, 1.5, 71))
    layers(c, st, cam)
    wx, wy, ww, wh = st.meta["window"]
    sh = shader("sick", 0.0, light=(0.8, -0.6), key="#eef2d8", rim="#f0f4dc", rim_a=0.6, fog="#a8b0a0")
    # the cat on the sill outside the window (behind the glass)
    m = F.acc(t, "mew", 0.35, 1.2)
    cam.push(c, 0.5)
    cp = C.cat_walk(t, 0.1, 71, ataxia=0.8, acc=m)
    cp.update(sit=1.0, mouth=min(1.0, 0.15 + m), head=(0.02, -0.12 * m), head_rot=-0.2 * m + 0.2 * tremor(t, 1, 3, 7), pupil=1.0, ears=0.6)
    C.draw_cat(c, wx + ww * 0.62, wy + wh - 8, 260, "black", cp, shader("sick", 0.25, light=(-0.5, -0.8)), -1, 71, eyeshine=0.5)
    c.drawRect(skia.Rect.MakeXYWH(wx, wy, ww, wh), paint("#dfe8e0", 0.12))     # glass
    cam.pop(c)
    # patient (right) and doctor (left), waist-up
    sev = 0.7 + 0.3 * F.acc(t, "chu", 0.1)
    pp = C.ataxic(t, 0.55, 121, F.acc(t, "odaiko", 0.12))
    pp.update(expr="pain", look=(-0.6, 0.3), turn=-0.45, armL=(0.9 + 0.12 * tremor(t, 1, 5, 9), 1.0 + 0.2 * tremor(t, 1, 6, 10)), handL_open=0.9)
    jp = C.draw_human(c, W * 0.78, H * 1.62, 2500, C.Human("patient", 121), pp, sh)
    pd = merge(C.idle_pose(t, 122), dict(expr="focus" if lt < 1.0 else "worried", look=(0.6, 0.4), turn=0.45, lean=0.05,
                                         armL=(0.1, 0.4), armR=(-0.3, -1.4)))
    C.draw_human(c, W * 0.18, H * 1.68, 2700, C.Human("doctor", 122), pd, sh)
    # the held hand, close: doctor's hands around the patient's shaking hand
    hx, hy = W * 0.5 + 14 * sev * tremor(t, 1, 7, 9), H * 0.64 + 10 * sev * tremor(t, 1, 8, 10)
    P.big_hand(c, hx + 60, hy, 230, 2.9, 0.75, "#c49070", t, trem=1.4 * sev, seed=11, sleeve="#c9c6b8")
    P.big_hand(c, W * 0.3, hy + 40, 240, 0.15, 0.45, "#c99470", t, trem=0.1, seed=12, sleeve="#eeeeea")
    P.big_hand(c, W * 0.32, hy - 70, 230, -0.2, 0.3, "#c99470", t, trem=0.1, seed=13, sleeve="#eeeeea")
    light_wash(c, "#f4f8e0", 0.18, (W, 0), (W * 0.3, H * 0.6))


# S19 -- the corridor: a patient fights his own legs; a nurse holds him up.
@shot(18, 19, "sick", "S19 corridor")
def s19(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("clinic"); pr = proj(st)
    cam = E.Cam(x=30 - 50 * x.u, y=-20, z=1.18 * punch(lt, 0.03), shake=handheld(t, 3, 81))
    layers(c, st, cam)
    clinic_light(c, cam, st, t, 0.5)
    shf = shader("sick", 0.35, light=(0.0, -1.0), key="#eef2d8", fog="#a8b0a0")
    extras(c, cam, pr, 0.5, t, [("old_woman", 131, -2.0, 9.0, {"expr": "grief"}, 0), ("man", 132, 2.0, 8.0, {"expr": "blank"}, 0),
                                ("woman2", 133, 1.9, 11.0, {"expr": "worried"}, 0), ("fisherman2", 134, -1.9, 12.0, {"expr": "pain"}, 0)], shf)
    blurred(c, 4, lambda: None)
    sh = shader("sick", 0.0, light=(0.2, -1.0), key="#eef2d8", rim="#e6eccc", rim_a=0.55, fog="#a8b0a0")
    Z = 3.4 - 0.5 * x.u
    a = F.acc(t, "odaiko", 0.14) + 0.7 * F.acc(t, "chu", 0.1)
    pp = C.ataxic(t, 1.0, 141, a)
    w = C.walk_pose(t, 0.4, 141, stagger=1.0)
    pp.update(legL=w["legL"], legR=w["legR"], expr="pain", look=(0.0, 0.5), turn=-0.15)
    pp["armR"] = (0.9, 0.4)            # arm over the nurse's shoulder
    pn = merge(C.walk_pose(t, 0.4, 142), dict(expr="worried", look=(-0.7, -0.2), turn=-0.5, lean=-0.06, armL=(-0.6, -1.2), armR=(0.3, 0.5)))
    human_at(c, cam, pr, 0.5, -0.3 + 0.06 * vnoise1(t, 3, 1.5), Z, C.Human("patient", 141), pp, sh)
    human_at(c, cam, pr, 0.5, 0.32, Z + 0.15, C.Human("nurse", 142), pn, sh)
    F.dust(c, t, 40, 81, "#f2f6d8", 0.3, (0, 0, W, H * 0.6), (1, 3), (4, -3))


# S20 -- the doctor, overwhelmed: the chart, the queue behind him.
@shot(19, 20, "sick", "S20 doctor overwhelmed")
def s20(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("clinic"); pr = proj(st)
    cam = E.Cam(x=-40, y=40, z=1.3, shake=handheld(t, 1.5, 91))
    def bg():
        layers(c, st, cam)
        clinic_light(c, cam, st, t, 0.6)
        shf = shader("sick", 0.25, light=(0.0, -1.0), key="#eef2d8", fog="#a8b0a0")
        q = [("woman", 151, 0.9, 6.0), ("old_man", 152, 1.5, 7.2), ("patient", 153, 0.4, 8.0), ("girl", 154, 1.1, 5.6),
             ("fisherman", 155, -0.2, 9.5), ("old_woman", 156, 1.9, 9.0)]
        for kind, sd, X, Z in sorted(q, key=lambda a: -a[3]):
            p = merge(C.ataxic(t, 0.4, sd, 0), dict(expr="pain" if sd % 2 else "worried", look=(-0.3, 0.3)))
            human_at(c, cam, pr, 0.5, X, Z, C.Human(kind, sd), p, shf)
    blurred(c, 8, bg)
    sh = shader("sick", 0.0, light=(-0.4, -0.9), key="#eef2d8", rim="#f0f4dc", rim_a=0.6, fog="#a8b0a0")
    look_up = ease(clamp((lt - 0.9) / 0.4))
    pd = merge(C.idle_pose(t, 122), dict(expr=C.blend_expr("focus", "worried", look_up), look=(0.4 * look_up - 0.1, 0.9 - 1.0 * look_up),
                                         turn=0.25 * look_up - 0.1, head_tilt=0.12 * (1 - look_up), armL=(0.3, 1.9), armR=(-0.25, -1.8)))
    j = C.draw_human(c, W * 0.38, H * 2.05, 3600, C.Human("doctor", 122), pd, sh)
    # the clipboard chart (カルテ) in his hands
    cx_, cy_ = W * 0.42, H * 0.93
    c.save(); c.translate(cx_, cy_); c.rotate(-6)
    c.drawRect(skia.Rect.MakeXYWH(-230, -170, 460, 340), paint("#6a5238"))
    c.drawRect(skia.Rect.MakeXYWH(-210, -150, 420, 310), paint("#ece8dc"))
    E.text(c, "カルテ", -150, -100, 40, "jp", "#2a2a2a", align="left")
    for k in range(7):
        c.drawLine(-190, -60 + k * 30, 140 - 60 * (k % 3), -60 + k * 30, paint("#3a3a50", 0.6, stroke=3))
    c.drawPath(E.blob(80, 60, 70, 50, 0.3, 9, 4), paint("#5a3a3a", 0.35, stroke=3))
    c.restore()
    light_wash(c, "#f4f8e0", 0.15, (0, 0), (W, H * 0.5))


# S21 -- INTENSIFY. Investigators on the dock hold up a fish.
@shot(20, 21, "sick", "S21 investigators")
def s21(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("dock_sick"); pr = proj(st)
    k = F.acc(t, "kick", 0.08)
    cam = E.Cam(x=-20 * x.u, y=0, z=punch(lt, 0.06) * (1.04 + 0.05 * x.u + 0.008 * k), shake=hit_shake(t, "odaiko", 6))
    layers(c, st, cam, only=("sky", "far"))
    chimney_smoke(c, cam, st, t, "far", "#6e786c", 0.7, 0.6, 26)
    layers(c, st, cam, only=("boats",))
    F.fog(c, t, H * 0.47, 260, "#a8b4a6", 0.4, 8, 101)
    layers(c, st, cam, only=("pier",))
    sh = shader("sick", 0.0, light=(-0.6, -0.8), rim="#d8e4c8", rim_a=0.55)
    shm = shader("sick", 0.25)
    # fisherman pointing out to sea, behind
    human_at(c, cam, pr, 0.7, 1.3, 6.0, C.Human("fisherman", 161),
             merge(C.idle_pose(t, 161), dict(expr="worried", look=(0.6, 0.1), turn=0.4, armR=(-2.6, 0.2), armL=(0.1, 0.1))), shm)
    # investigator 1, holding a fish up to the light
    p1 = merge(C.idle_pose(t, 162), dict(expr="focus", look=(0.5, -0.6), turn=0.3, armR=(-2.2, -0.6), armL=(0.3, 1.4)))
    j1 = human_at(c, cam, pr, 0.7, -0.45, 2.7, C.Human("suit", 162), p1, sh)
    cam.push(c, 0.7)
    hx, hy = j1["handR"]
    P.fish(c, hx + 40, hy + 50, 260, 1.35 + 0.05 * math.sin(lt * 2), 0.1, sh, color="#9aa6ac", eye_dead=True, mouth=1.0)
    cam.pop(c)
    # investigator 2, notebook, writing
    p2 = merge(C.idle_pose(t, 163), dict(expr="worried", look=(-0.5, 0.2), turn=-0.3, armL=(0.4, 1.6), armR=(-0.3, -1.5)))
    j2 = human_at(c, cam, pr, 0.7, 0.62, 3.3, C.Human("suit", 163), p2, sh)
    cam.push(c, 0.7)
    nx, ny = (j2["handL"][0] + j2["handR"][0]) / 2, (j2["handL"][1] + j2["handR"][1]) / 2
    c.drawRect(skia.Rect.MakeXYWH(nx - 40, ny - 30, 80, 60), paint("#ece8dc"))
    cam.pop(c)
    # crate of fish, foreground
    bx, by = W * 0.62, H * 0.9
    c.drawRect(skia.Rect.MakeXYWH(bx - 300, by - 60, 600, 260), paint("#4a3a28"))
    for i in range(9):
        P.fish(c, bx - 240 + 58 * i, by - 60, 190, -0.2 + 0.35 * ((i * 5) % 3) / 3, 0.0, sh, color="#8e9a98", eye_dead=True)
    c.drawRect(skia.Rect.MakeXYWH(bx - 310, by - 10, 620, 220), paint("#3e3020"))
    F.dust(c, t, 40, 103, "#e0e8d0", 0.3)


# S22 -- a sample jar of bay water, held up: murk swirling.
@shot(21, 22, "sick", "S22 water sample")
def s22(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("dock_sick")
    cam = E.Cam(x=-80, y=-160, z=1.5, shake=hit_shake(t, "odaiko", 5))
    layers(c, st, cam, only=("sky", "far", "boats"), blur=14)
    chimney_smoke(c, cam, st, t, "far", "#6e786c", 0.7, 0.5)
    F.fog(c, t, H * 0.5, 400, "#a8b4a6", 0.3, 6, 111)
    sw = 0.06 * math.sin(lt * 2.2)
    s = 430 * (1 + 0.05 * ease(x.u))
    jx, jy = W * 0.5, H * 0.5
    P.jar(c, jx, jy, s, 0.78, t * 1.6, "#5a6a48", sw)
    P.big_hand(c, jx + 0.55 * s, jy + 0.35 * s, 330, 2.95 + sw, 0.85, "#c99470", t, trem=0.15, seed=21, sleeve="#2b2d33")
    # light through the jar
    c.drawCircle(jx - 0.15 * s, jy - 0.1 * s, s * 0.9, paint(shader=radial((jx - 0.15 * s, jy - 0.1 * s), s * 0.9, ["#e8f0c0", "#e8f0c0"], None, [0.18, 0.0]), blend="Screen"))
    F.dust(c, t, 40, 113, "#e0e8d0", 0.3)


# S23 -- under the bay: the school passes, some fish swimming wrong.
@shot(22, 23, "under", "S23 underwater")
def s23(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("under")
    cam = E.Cam(x=-60 + 120 * x.u, y=0, z=punch(lt, 0.03) * 1.06, shake=hit_shake(t, "odaiko", 4))
    layers(c, st, cam)
    underwater_fx(c, t, x.u)
    sh = shader("sick", 0.25, light=(0.0, -1.0), key="#d8f0d0", rim="#d8f0c8", fog="#3c5448")
    rng = np.random.default_rng(7)
    for i in range(26):
        depth = rng.uniform(0.3, 1.0)
        L = 70 + 170 * depth
        y0 = rng.uniform(H * 0.25, H * 0.8)
        spd = rng.uniform(140, 260) * depth
        xx = (rng.uniform(0, W + 600) + spd * t) % (W + 600) - 300
        wrong = i % 5 == 0
        yy = y0 + 20 * math.sin(t * 1.5 + i) + (60 * vnoise1(t, i, 1.5) if wrong else 0)
        ang = (0.6 * vnoise1(t, i + 9, 2.2) if wrong else 0.05 * math.sin(t * 2 + i)) + math.pi
        P.fish(c, xx, yy, L, ang, 0.5 * math.sin(t * 9 + i) * (2 if wrong else 1), sh, color="#8a9a96",
               alpha=0.35 + 0.65 * depth, tint="#3c5448" if depth < 0.6 else None)
    particles(c, t, 120, 7)


def underwater_fx(c, t, u):
    # caustic light shafts from the surface
    for i in range(7):
        x0 = W * (i / 6.0) + 80 * math.sin(t * 0.5 + i)
        a = 0.08 + 0.05 * math.sin(t * 1.3 + i * 1.7)
        c.drawPath(poly([(x0 - 30, -50), (x0 + 30, -50), (x0 + 220, H * 0.9), (x0 + 60, H * 0.9)]),
                   paint(shader=linear((0, 0), (0, H * 0.9), ["#d8f0c8", "#d8f0c8"], None, [a, 0.0]), blend="Screen", blur=20))


def particles(c, t, n, seed, color="#c8d8b0", a=0.45):
    rng = np.random.default_rng(seed)
    for i in range(n):
        x0, y0, s = rng.uniform(0, W), rng.uniform(0, H), rng.uniform(1.0, 4.5)
        x = (x0 + 12 * t * s + 10 * math.sin(t * 0.7 + i)) % W
        y = (y0 - 8 * t * s) % H
        c.drawCircle(x, y, s, paint(color, a * (0.4 + 0.6 * ((i * 37) % 10) / 10)))


# S24 -- the outfall pipe under water: the plume.
@shot(23, 24, "under", "S24 drain plume")
def s24(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("under_pipe")
    cam = E.Cam(x=-40, y=-30, z=punch(lt, 0.04) * (1.05 + 0.08 * ease(x.u)), shake=hit_shake(t, "odaiko", 6))
    layers(c, st, cam)
    underwater_fx(c, t, x.u)
    px, py = st.meta["pipe_mouth"]
    cam.push(c, 0.6)
    rng = np.random.default_rng(3)
    for i in range(46):                    # the plume: billows travelling out of the pipe and rising
        ph = ((t * 0.32 + i / 46) % 1.0)
        bx = px + 40 + ph * 900 + 60 * vnoise1(t * 0.5, i, 1)
        by = py - ph * 520 + 40 * math.sin(i * 1.7 + t)
        r = 40 + ph * 260
        col = mixc("#2e3620", "#7a8458", ph * 0.6)
        c.drawCircle(bx, by, r, paint(col, 0.35 * (1 - ph) * min(1, ph * 6), blur=r * 0.45))
    c.drawPath(ellipse(px + 20, py, 50, 80), paint("#1a1e14", 0.8, blur=10))
    cam.pop(c)
    sh = shader("sick", 0.35, light=(0.0, -1.0), key="#d8f0d0", fog="#3c5448")
    for i in range(6):                     # fish passing through the plume and losing their line
        xx = (W + 300) - ((t * 210 + i * 230) % (W + 600))
        yy = H * 0.42 + i * 60 + 80 * vnoise1(t, i + 3, 1.8)
        inside = clamp(1 - abs(xx - (px + 400)) / 500)
        P.fish(c, xx, yy, 150 + 20 * i, 0.9 * inside * vnoise1(t, i, 3.0), 0.5 * math.sin(t * 10 + i) + inside * 1.2 * vnoise1(t, i + 5, 4),
               sh, color="#8a9a96", alpha=0.85)
    particles(c, t, 140, 9, "#a8b088", 0.5)


# S25 -- the factory over the bay; smoke, the outfall.
@shot(24, 25, "toxic", "S25 the factory")
def s25(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("factory")
    u = ease(x.u)
    cam = E.Cam(x=20 - 40 * u, y=-140 * u + 60, z=punch(lt, 0.05) * (1.0 + 0.08 * u), shake=hit_shake(t, "odaiko", 7))
    for n, d, img in st.layers:
        E.draw_layer(c, cam, img, d)
        if n == "chimneys":
            chimney_smoke(c, cam, st, t, "chimneys", "#5a5e52", 1.3, 0.75, 30, (1.2, -1.0))
        if n == "works":
            F.fog(c, t, H * 0.6, 260, "#8a9a80", 0.35, 10, 121)
            ox, oy = st.meta["outfall"]
            cam.push(c, 0.7)
            for i in range(12):            # discharge pouring from the outfall
                ph = (t * 1.4 + i / 12) % 1.0
                c.drawPath(E.tapered([(ox, oy), (ox + 20 + 60 * ph, oy + 40 + 220 * ph * ph)], 18 * (1 - ph) + 6, 4),
                           paint("#3a4228", 0.4 * (1 - ph)))
            c.drawPath(ellipse(ox + 70, oy + 260, 260, 40), paint("#4a5430", 0.5, blur=20))
            cam.pop(c)
    F.rays(c, t, W * 0.8, -200, "#d8e4a0", 0.08, 5, 0.4, 2600, 1.9, 7)
    F.birds(c, t, W * 1.1, H * 0.2, 3, 12, 1.0, "#1a1e1a", -50)
    F.dust(c, t, 60, 123, "#c8d4a0", 0.3)


# S26 -- montage on half-bars: the food chain, from the outfall to an eye.
MONT = 0.5 * F.BAR


@shot(25, 28, "toxic", "S26 montage")
def s26(x):
    c, t, lt = x.c, x.t, x.lt
    i = min(5, int(lt / MONT))
    ml = lt - i * MONT
    mu = ml / MONT
    z = punch(ml, 0.06, 0.18)
    sh = shader("sick", 0.0, light=(-0.6, -0.8), rim="#d8e4c8", rim_a=0.6)
    if i == 0:      # outfall close
        st = get("factory")
        ox, oy = st.meta["outfall"]
        cam = E.Cam(x=(ox - W / 2) / 0.7, y=(oy - H / 2 + 200) / 0.7, z=2.4 * z, shake=hit_shake(t, "odaiko", 6))
        layers(c, st, cam)
        cam.push(c, 0.7)
        for k in range(16):
            ph = (t * 1.6 + k / 16) % 1.0
            c.drawPath(E.tapered([(ox, oy), (ox + 20 + 60 * ph, oy + 40 + 220 * ph * ph)], 18 * (1 - ph) + 6, 4), paint("#2e3420", 0.5 * (1 - ph)))
        cam.pop(c)
        return dict(grade=F.GRADES["toxic"])
    if i == 1:      # underwater: tiny fish feeding in the murk
        st = get("under_pipe")
        cam = E.Cam(x=-200 + 100 * mu, y=100, z=1.5 * z)
        layers(c, st, cam)
        underwater_fx(c, t, mu)
        particles(c, t, 200, 13, "#9aa878", 0.6)
        shu = shader("sick", 0.3, light=(0, -1), fog="#3c5448")
        for k in range(14):
            P.fish(c, W * 0.1 + 70 * k + 30 * math.sin(t * 2 + k), H * 0.45 + 90 * math.sin(k * 2.3) + 20 * math.sin(t * 3 + k), 70,
                   math.pi + 0.3 * math.sin(k), 0.6 * math.sin(t * 12 + k), shu, color="#8a9a96")
        P.fish(c, W * 1.1 - 500 * mu, H * 0.62, 420, math.pi + 0.1, 0.3 * math.sin(t * 6), shu, color="#7a8a86", mouth=1.0)
        return dict(grade=F.GRADES["under"])
    if i == 2:      # the catch: dead eyes, close
        st = get("basket")
        cam = E.Cam(x=0, y=0, z=1.0)
        layers(c, st, cam, blur=10)
        c.drawRect(skia.Rect.MakeWH(W, H), paint("#20281c", 0.35))
        zz = 1.0 + 0.08 * mu
        c.save(); c.translate(W / 2, H / 2); c.scale(zz * z, zz * z); c.translate(-W / 2, -H / 2)
        for k in range(5):
            P.fish(c, W * 0.5 + (k - 2) * 60, H * 0.32 + k * 260, 900, 0.12 * (k % 2 * 2 - 1), 0.0, sh, color="#8e9a98", eye_dead=True, mouth=0.6)
        c.restore()
        return dict(grade=F.GRADES["sick"])
    if i == 3:      # a cat eating the fish, close
        st = get("basket")
        cam = E.Cam(x=0, y=0, z=1.0)
        layers(c, st, cam, blur=12)
        zz = 1.0 + 0.06 * mu
        c.save(); c.translate(W / 2, H / 2); c.scale(zz * z, zz * z); c.translate(-W / 2, -H / 2)
        P.fish(c, W * 0.62, H * 0.66, 700, 0.15, 0.0, sh, color="#8e9a98", eye_dead=True)
        cp = C.cat_pose()
        chew = math.sin(t * 10)
        cp.update(pitch=0.4, head=(0.06, 0.15 + 0.02 * chew), head_rot=0.5 + 0.05 * chew, crouch=0.08, mouth=0.5 * max(0, chew), ears=0.2)
        C.draw_cat(c, W * 0.28, H * 0.74, 1100, "ginger", cp, sh, 1, 2)
        c.restore()
        return dict(grade=F.GRADES["sick"])
    if i == 4:      # a man eating the same fish: his face, close
        st = get("interior")
        cam = E.Cam(x=0, y=100, z=1.4)
        layers(c, st, cam, blur=12)
        shi = C.Shader(light=(0.5, -0.8), key="#ffd9a0", shadow="#1a1a14", rim="#e0d8a8", fog="#3a3a2c", rim_a=0.6)
        zz = 1.0 + 0.05 * mu
        c.save(); c.translate(W / 2, H / 2); c.scale(zz * z, zz * z); c.translate(-W / 2, -H / 2)
        pf = merge(C.idle_pose(t, 81), dict(expr="neutral", look=(0.1, 0.6), head_tilt=0.08, armL=(0.1, 0.2), armR=(-0.1, -0.2)))
        j = C.draw_human(c, W * 0.5, H * 2.9, 5600, C.Human("man", 81), pf, shi)
        hx, hy = j["head"]
        mx, my = hx + 0.05 * j["head_r"], hy + 0.55 * j["head_r"]
        for k, off in enumerate((-12, 12)):
            c.drawPath(E.tapered([(W * 1.1, H * 0.9 + off), (mx + 60, my + 30 + off * 0.5)], 14, 7), paint("#5e1e14"))
        P.fish(c, mx + 40, my + 40, 220, 0.4, 0.0, shi, color="#7a6248", tint="#3a2a1a")
        c.restore()
        return dict(grade=F.mix_grade("warm", "sick", 0.6))
    # i == 5: the cat's eye, extreme close; pupil blows open
    st = get("alley")
    cam = E.Cam(x=0, y=0, z=1.3)
    layers(c, st, cam, blur=20)
    a = F.acc(t, "odaiko", 0.12) + F.acc(t, "chu", 0.1)
    s = 900 * (1 + 0.1 * mu) * z
    C.draw_cat_face(c, W * 0.62, H * 0.58, s, "tabby", sh, pupil=0.4 + 0.6 * ease(mu), eye_open=1.0, tilt=-6 + 4 * a,
                    ears=0.8, look=(0.0, 0.0), tremble=(12 * tremor(t, 1, 3, 9) + 10 * a, 10 * tremor(t, 1, 4, 10)), shine=0.7, mouth=0.1)
    return dict(grade=F.mix_grade("toxic", "mercury", mu))


# S27 -- CLIMAX. A droplet of mercury; the nervous system lights up and misfires, in a man and in a cat.
_NERVES = {}
# fixed anchor points for the nerve trees (rest pose of the silhouettes)
_jm = C.draw_human(skia.Surface(8, 8).getCanvas(), W * 0.36, H * 1.16, 1650, C.Human("man", 141), None, None, False)
JOINTS = dict(_jm, shL=(W * 0.36 - 0.1 * 1650, _jm["neck"][1] + 0.035 * 1650), shR=(W * 0.36 + 0.1 * 1650, _jm["neck"][1] + 0.035 * 1650))
CATJ = dict(rump=(W * 0.76 + 0.2 * 480, H * 0.9 - 0.3 * 480), headc=(W * 0.76 - 0.35 * 480, H * 0.9 - 0.75 * 480), len=0.55 * 480, face=-1)


def nerves(key, **kw):
    if key not in _NERVES:
        _NERVES[key] = P.make_nerves(**kw)
    return _NERVES[key]


def silhouette_layer(c, draw_shape, draw_inside):
    """Draw `draw_inside` clipped to the alpha of `draw_shape` (saveLayer + DstIn)."""
    c.saveLayer(None, None)
    draw_inside()
    c.saveLayer(None, skia.Paint(BlendMode=skia.BlendMode.kDstIn))
    draw_shape()
    c.restore()
    c.restore()


@shot(28, 30, "mercury", "S27 mercury & nerves")
def s27(x):
    c, t, lt = x.c, x.t, x.lt
    c.drawRect(skia.Rect.MakeWH(W, H), paint(shader=radial((W / 2, H * 0.45), H * 0.8, ["#2a3034", "#0c0e10"])))
    F.fog(c, t, H * 0.55, 700, "#5a6268", 0.25, 6, 131)
    hit = F.acc(t, "odaiko", 0.16) + 0.6 * F.acc(t, "chu", 0.12) + 0.3 * F.acc(t, "kick", 0.08)
    TD = 0.55        # the droplet lands
    push = 1.0 + 0.25 * ease(clamp((lt - 1.8) / 1.7))
    shk = hit_shake(t, "odaiko", 10)
    c.save(); c.translate(W / 2 + shk[0], H * 0.42 + shk[1]); c.scale(push, push); c.translate(-W / 2, -H * 0.42)
    # silhouettes: a man (left) and a cat (right)
    shs = C.Shader(light=(0.0, -1.0), key="#5a646a", shadow="#000000", rim="#cfe0ea", rim_a=0.55, shade_a=0.7)
    pman = merge(C.ataxic(t, 0.25, 141, hit), dict(expr="pain", look=(0, 0.2)))
    pman["armL"] = (pman["armL"][0] + 0.25, pman["armL"][1]); pman["armR"] = (pman["armR"][0] - 0.25, pman["armR"][1])
    hum = C.Human("man", 141)
    def man_shape():
        C.draw_human(c, W * 0.36, H * 1.16, 1650, hum, pman, shs, False)
    cpose = C.cat_walk(t, 0.1, 9, ataxia=0.8, acc=hit)
    cpose.update(sit=1.0, pupil=1.0)
    def cat_shape():
        C.draw_cat(c, W * 0.76, H * 0.9, 480, "black", cpose, shs, -1, 9)
    def flat(shape, color, a=1.0, blur=0.0):
        c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(blur, blur)) if blur else None)
        shape()
        c.drawRect(skia.Rect.MakeWH(W, H), paint(color, a, blend="SrcIn"))
        c.restore()
    for shp in (man_shape, cat_shape):
        flat(shp, "#9fb4c0", 0.35 + 0.25 * hit, 16)      # cold rim glow
        flat(shp, "#14181b")                              # silhouette
    reveal = 0.0 if lt < TD else 1.2 * (lt - TD) / 0.35
    fl = clamp((lt - 1.6) / 1.5) * (0.4 + 0.6 * hit)
    J = JOINTS
    hip, neck, head = J["hip"], J["neck"], J["head"]
    man_trees = [
        (nerves("spine", seed=11, root=hip, ang=-math.pi / 2, length=hip[1] - neck[1] + 60, depth=6, spread=0.35), 0.0, 10),
        (nerves("legL", seed=12, root=hip, ang=math.pi / 2 + 0.12, length=520, depth=6, spread=0.3), 0.3, 9),
        (nerves("legR", seed=13, root=hip, ang=math.pi / 2 - 0.12, length=520, depth=6, spread=0.3), 0.3, 9),
        (nerves("armL", seed=14, root=J["shL"], ang=math.pi / 2 + 0.35, length=430, depth=6, spread=0.5), 1.2, 8),
        (nerves("armR", seed=15, root=J["shR"], ang=math.pi / 2 - 0.35, length=430, depth=6, spread=0.5), 1.2, 8),
    ] + [(nerves(f"brain{k}", seed=30 + k, root=head, ang=-math.pi / 2 + (k - 2) * 0.9, length=J["head_r"] * 1.3, depth=5, spread=1.3),
          2.0 + 0.2 * k, 5) for k in range(5)]
    cb = CATJ
    cat_trees = [
        (nerves("cspine", seed=41, root=cb["rump"], ang=math.pi + 0.35 if cb["face"] < 0 else -0.35, length=cb["len"], depth=6, spread=0.35), 0.6, 8),
        (nerves("chead", seed=42, root=cb["headc"], ang=-math.pi / 2, length=cb["len"] * 0.35, depth=5, spread=1.3), 1.8, 5),
        (nerves("clegs", seed=43, root=cb["rump"], ang=math.pi / 2, length=cb["len"] * 0.6, depth=5, spread=0.6), 1.0, 6),
    ]
    glow = 0.7 + 0.8 * hit
    silhouette_layer(c, man_shape, lambda: [P.draw_nerves(c, tr, reveal - d, glow, "#eef4f8", w, 1.0, fl, t + d) for tr, d, w in man_trees])
    silhouette_layer(c, cat_shape, lambda: [P.draw_nerves(c, tr, reveal - d, glow, "#eef4f8", w, 1.0, fl, t + d) for tr, d, w in cat_trees])
    c.restore()
    # the droplet falling and the splash ring
    if lt < TD:
        y = -60 + (H * 0.5 + 60) * (lt / TD) ** 2
        P.mercury_drop(c, W * 0.5, y, 34)
    else:
        d = lt - TD
        for k in range(3):
            r = 60 + 900 * (d - 0.08 * k)
            if r > 60:
                c.drawPath(ellipse(W * 0.5, H * 0.5, r, r * 0.22), paint("#dfe6ea", 0.35 * math.exp(-d * 1.6), stroke=3))
        for k in range(8):   # beads scattering
            ang = k / 8 * 6.283 + 0.3
            rr = 340 * ease_out(clamp(d / 0.6))
            P.mercury_drop(c, W * 0.5 + math.cos(ang) * rr, H * 0.5 + math.sin(ang) * rr * 0.25 - 120 * d * math.exp(-d * 2), 9 * math.exp(-d * 0.8))
    return dict(flash=0.25 * math.exp(-max(0.0, lt - TD) / 0.1) if lt >= TD else 0.0, vig=0.75)


# S28 -- they were never dancing: a mother holds her shaking daughter.
@shot(30, 31, "gray", "S28 mother and daughter")
def s28(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_gray"); pr = proj(st)
    cam = E.Cam(x=-30 + 30 * x.u, y=-40, z=1.15 + 0.04 * x.u, shake=handheld(t, 1.5, 141))
    def bg():
        layers(c, st, cam)
        shf = shader("gray", 0.3)
        extras(c, cam, pr, 0.68, t, [("old_man", 171, -1.6, 9.0, {"expr": "grief"}, 0), ("woman", 172, 1.7, 11.0, {"expr": "blank"}, 0)], shf)
    blurred(c, 9, bg)
    F.fog(c, t, H * 0.5, 500, "#b8bcc0", 0.25, 5, 141)
    sh = shader("gray", 0.0, light=(-0.6, -0.8), key="#e8ecf0", rim="#e0e6ec", rim_a=0.55)
    pm = merge(C.idle_pose(t, 181), dict(expr="grief", look=(0.3, 0.7), turn=0.35, head_tilt=0.12, armL=(0.6, 1.4), armR=(-0.2, -1.7)))
    C.draw_human(c, W * 0.36, H * 1.72, 2900, C.Human("woman2", 181), pm, sh)
    a = F.acc(t, "chu", 0.1)
    pg = C.ataxic(t, 0.75, 182, a)
    pg.update(expr="blank", look=(0.2 * vnoise1(t, 3, 1.5), -0.2), turn=-0.2, head_tilt=-0.25 + 0.1 * vnoise1(t, 4, 1.2),
              handL_open=0.0, handR_open=0.0)
    pg["armL"] = (0.6 + 0.2 * tremor(t, 1, 5, 7), 1.9 + 0.3 * tremor(t, 1, 6, 8))     # curled, contracted hands
    pg["armR"] = (-0.5 + 0.2 * tremor(t, 1, 7, 7), -2.0 + 0.3 * tremor(t, 1, 8, 9))
    C.draw_human(c, W * 0.66, H * 1.45, 2300, C.Human("girl", 182), pg, sh)


# S29 -- the street, empty and gray. A cat lies still in the road.
@shot(31, 32, "gray", "S29 empty street")
def s29(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_gray"); pr = proj(st)
    cam = E.Cam(x=10 * x.u, y=0, z=1.0 + 0.05 * ease(x.u))
    layers(c, st, cam, skip=("fore",))
    chimney_smoke(c, cam, st, t, "far", "#8a8c88", 0.5, 0.45)
    F.fog(c, t, H * 0.47, 320, "#b8bcc0", 0.45, 5, 151)
    layers(c, st, cam, only=("fore",))
    sh = shader("gray", 0.1, light=(-0.5, -0.9), rim="#d8dce0", rim_a=0.4)
    cp = collapsed(t, 51, twitch=0.0)
    cat_at(c, cam, pr, 1.0, 0.3, 3.2, "tabby", cp, sh, -1, seed=51)
    # a single geta sandal left in the road, a scrap of paper turning in the wind
    cam.push(c, 1.0)
    gx, gy = pr(-0.8, 0, 2.4)
    c.drawPath(ellipse(gx, gy, 60, 20), paint("#6a5a44"))
    c.drawLine(gx - 20, gy - 8, gx + 18, gy + 2, paint("#3a2a2a", stroke=4))
    px_ = W * 0.2 + 160 * lt; py_ = H * 0.8 - 40 * math.sin(lt * 3)
    c.save(); c.translate(px_, py_); c.rotate(60 * lt); c.drawRect(skia.Rect.MakeXYWH(-20, -14, 40, 28), paint("#d8d4c8", 0.8)); c.restore()
    cam.pop(c)
    F.dust(c, t, 80, 153, "#d8dcdc", 0.35, (0, H * 0.3, W, H * 0.6), (1.5, 4), (60, -6))


# S30 -- the silent bay, gray. The chimneys keep breathing.
@shot(32, 33, "gray", "S30 silent bay")
def s30(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("bay_gray")
    cam = E.Cam(x=-20 * x.u, y=-30 * x.u, z=1.04 + 0.04 * x.u)
    for n, d, img in st.layers:
        E.draw_layer(c, cam, img, d)
        if n == "far":
            chimney_smoke(c, cam, st, t, "far", "#7a7c7a", 0.65, 0.55, 26, (1.0, -1.0))
        if n == "sea":
            F.fog(c, t, st.meta["horizon"] + 40, 260, "#c0c4c6", 0.55, 4, 161)
    F.fog(c, t, H * 0.7, 400, "#b8bcc0", 0.3, 6, 163)


# S31 -- a cat alone on the seawall; the factory beyond.
@shot(33, 34, "gray", "S31 cat on the seawall")
def s31(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("shore")
    cam = E.Cam(x=30 * x.u, y=-10 * x.u, z=1.02 + 0.05 * ease(x.u))
    for n, d, img in st.layers:
        E.draw_layer(c, cam, img, d)
        if n == "far":
            chimney_smoke(c, cam, st, t, "far", "#7a7c7a", 0.6, 0.5)
            F.fog(c, t, st.meta["horizon"] + 30, 260, "#c0c4c6", 0.5, 4, 171)
    top = st.meta["wall_top"]
    sh = C.Shader(light=(0.6, -0.8), key="#9aa0a4", shadow="#0a0c0e", rim="#e8ecee", rim_a=0.7, shade_a=0.8)
    cam.push(c, 0.8)
    cp = C.cat_pose()
    cp.update(sit=1.0, tail=(0.9, 0.2), head=(0.0, 0.02 + 0.01 * math.sin(lt)), head_rot=-0.15, ears=0.3)
    C.draw_cat(c, W * 0.64, top - 38 - (W * 0.64) * 0.028 + 15, 330, "black", cp, sh, 1, 9)
    cam.pop(c)
    F.fog(c, t, H * 0.75, 300, "#c0c4c6", 0.25, 6, 173)


# S32 -- the final impact: the empty seawall, the title.
@shot(34, 36.57, "gray", "S32 final", t1=64.6 + 1.0)
def s32(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("shore")
    cam = E.Cam(x=60 + 30 * x.u, y=-20, z=1.08 + 0.06 * ease(x.u))
    for n, d, img in st.layers:
        E.draw_layer(c, cam, img, d)
        if n == "far":
            chimney_smoke(c, cam, st, t, "far", "#7a7c7a", 0.6, 0.5)
            F.fog(c, t, st.meta["horizon"] + 30, 300, "#c0c4c6", 0.55, 3, 181)
    F.fog(c, t, H * 0.7, 500, "#b8bcc0", 0.3, 4, 183)
    return dict(flash=0.12 * math.exp(-lt / 0.2))
