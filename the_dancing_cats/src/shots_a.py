"""Shots S01-S16 (0 - 28.27 s): hook, the sea, the cats, the family meal, first collapse."""
import math
import numpy as np
import skia
import engine as E
import characters as C
import props as P
import sets2 as S2
import fx as F
from engine import W, H, paint, linear, radial, poly, smooth, ellipse, mixc, shade, clamp, ease, ease_out, ease_in, lerp, vnoise1, tremor
from common import *


# S01 -- low cat-cam on the dawn street. A tabby fills the foreground; its head snaps on the first odaiko.
@shot(0, 1, "dawn", "S01 cat-cam street")
def s01(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_cat"); pr = proj(st)
    cam = E.Cam(x=-18 * x.u, y=6 * x.u, z=1.02 + 0.05 * ease(x.u), shake=hit_shake(t, "odaiko", 6))
    layers(c, st, cam, skip=("fore",))
    chimney_smoke(c, cam, st, t, "far", "#9aa0a8", 0.5, 0.45)
    F.fog(c, t, H * 0.5, 200, "#c9d2dc", 0.35, 10, 1)
    sh_far = shader("dawn", 0.35)
    extras(c, cam, pr, 0.36, t, [("woman", 4, -1.2, 22, "walk", 1), ("fisherman", 2, 1.6, 26, "walk", -1),
                                 ("old_man", 6, 2.2, 18, {}, 0)], sh_far)
    layers(c, st, cam, only=("fore",))
    F.rays(c, t, -100, -200, "#f2e6cc", 0.10, 6, 0.5, 2600, 1.05, 3)
    # the cat: hesitant steps, then the jerk
    a = F.acc(t, "odaiko", 0.16) + 0.6 * F.acc(t, "chu", 0.12)
    pose = C.cat_walk(t, 0.35, 3, ataxia=0.55, acc=a)
    pose["head_rot"] = pose.get("head_rot", 0) - 0.9 * F.acc(t, "odaiko", 0.25) + 0.25 * tremor(t, 1, 5, 7)
    pose["pupil"] = 0.85
    sh = shader("dawn", 0.0, light=(-0.9, -0.5), rim="#ffe2b8", rim_a=0.75)
    X = 0.02 + 0.06 * lt
    cat_at(c, cam, pr, 1.0, X - 0.12, 0.8, "tabby", pose, sh, 1, length=0.5, seed=3, eyeshine=0.2)
    F.dust(c, t, 70, 2, "#fff3dc", 0.4, (0, H * 0.3, W, H * 0.7), (1.5, 4.5))


# S02 -- villagers notice; a blurred cat circles in the foreground.
@shot(1, 2, "dawn", "S02 villagers notice")
def s02(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_dawn"); pr = proj(st)
    cam = E.Cam(x=10 - 24 * x.u, y=0, z=punch(lt, 0.03) * (1.0 + 0.04 * x.u), shake=handheld(t, 2.5, 3))
    layers(c, st, cam, skip=("fore",))
    chimney_smoke(c, cam, st, t, "far", "#9aa0a8", 0.45, 0.4)
    F.fog(c, t, H * 0.45, 260, "#c9d2dc", 0.3, 8, 2)
    shf = shader("dawn", 0.3)
    extras(c, cam, pr, 0.36, t, [("fisherman2", 9, -1.6, 19, "walk", 1), ("woman2", 8, 1.5, 24, {}, 0)], shf)
    layers(c, st, cam, only=("fore",))
    sh = shader("dawn", 0.0, light=(-0.8, -0.6), rim="#ffe0b0", rim_a=0.6)
    u = ease(clamp(lt / 1.2))
    look = (0.45, 0.65)
    ex = C.blend_expr("worried", "fear", u)
    p_w = merge(C.idle_pose(t, 1), dict(expr=ex, look=look, turn=0.25, head_tilt=0.08, armL=(0.35, 1.5), armR=(-0.1, -0.2),
                                        handL_open=0.2))
    p_f = merge(C.idle_pose(t, 2), dict(expr=C.blend_expr("focus", "shock", u), look=(0.2, 0.6), turn=0.15, lean=-0.03,
                                        armL=(0.1, 0.1), armR=(-0.4, -0.9)))
    p_c = merge(C.idle_pose(t, 3), dict(expr="fear", look=(0.3, 0.7), turn=0.3, armL=(-0.3, 0.2), armR=(-0.7, -0.5)))
    human_at(c, cam, pr, 1.0, 0.95, 3.1, C.Human("fisherman", 2), p_f, sh)
    human_at(c, cam, pr, 1.0, -0.55, 2.35, C.Human("woman", 1), p_w, sh)
    human_at(c, cam, pr, 1.0, -0.12, 2.15, C.Human("child", 4), p_c, sh)
    F.dust(c, t, 50, 4, "#fff3dc", 0.35)
    # blurred foreground cat circling at the camera's feet
    dX, dZ, pose = cat_spin(t, lt, 7, 0.55, 0.3, 0.9, F.acc(t, "chu", 0.1))
    blurred(c, 9, lambda: cat_at(c, cam, pr, 1.0, 0.55 + dX, 0.95 + dZ * 0.4, "gray", pose, shader("dawn", 0.0, rim="#ffe0b0"), 1,
                                 seed=7))


# S03 -- THE DROP. A man in the street loses his body; neighbours recoil. A cat convulses at his feet.
@shot(2, 3, "dawn", "S03 the humans too")
def s03(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_dawn2"); pr = proj(st)
    k = F.acc(t, "kick", 0.1) + 0.8 * F.acc(t, "odaiko", 0.14)
    cam = E.Cam(x=0, y=-10 * x.u, z=punch(lt, 0.09, 0.3) * (1.0 + 0.05 * x.u), rot=0.4 * vnoise1(t, 2, 0.5),
                shake=addv(hit_shake(t, "kick", 7, 0.07, 2), handheld(t, 4, 9)))
    layers(c, st, cam, skip=("fore",))
    chimney_smoke(c, cam, st, t, "far", "#9aa0a8", 0.45, 0.4)
    F.fog(c, t, H * 0.47, 220, "#cdd6de", 0.3, 9, 5)
    sh = shader("dawn", 0.0, light=(-0.7, -0.7), rim="#ffdcae", rim_a=0.65)
    shm = shader("dawn", 0.18)
    # recoiling neighbours
    u = ease_out(clamp(lt / 0.8))
    human_at(c, cam, pr, 0.68, -1.6 - 0.25 * u, 6.5, C.Human("woman2", 8),
             merge(C.idle_pose(t, 8), dict(expr="shock", look=(0.4, 0.2), lean=-0.08 * u, armL=(-0.5, -1.6), armR=(0.4, 2.0))), shm)
    human_at(c, cam, pr, 0.68, 1.5 + 0.2 * u, 7.5, C.Human("old_man", 6),
             merge(C.idle_pose(t, 6), dict(expr="fear", look=(-0.5, 0.1), lean=0.06 * u, armL=(-0.2, 0.2), armR=(0.6, 0.3))), shm)
    human_at(c, cam, pr, 0.68, 0.5, 9.5, C.Human("girl", 11),
             merge(C.idle_pose(t, 11), dict(expr="fear", look=(-0.2, 0.1), armL=(0.6, 1.6), armR=(-0.6, -1.6))), shm)
    layers(c, st, cam, only=("fore",))
    # the man: arms flung by the hits, knees buckling, head lolling
    a = ataxic(t, 0.95, 21, k)
    a.update(expr=C.blend_expr("shock", "pain", 0.5 + 0.5 * math.sin(lt * 2)), look=(0.3 * vnoise1(t, 5, 2), -0.4), turn=0.3 * vnoise1(t, 8, 1.3))
    a["armL"] = (a["armL"][0] - 0.9 - 0.5 * k, a["armL"][1] - 1.0 * k)
    a["armR"] = (a["armR"][0] + 0.7 + 0.6 * k, a["armR"][1] + 0.8 * k)
    a["handL_open"] = 0.9; a["handR_open"] = 0.1
    human_at(c, cam, pr, 1.0, 0.05 + 0.1 * vnoise1(t, 3, 0.8), 2.6, C.Human("man", 21), a, sh)
    # cat convulsing on the ground, foreground left
    cp = collapsed(t, 12, 1.0 + k, k)
    cat_at(c, cam, pr, 1.0, -0.42, 1.9, "black", cp, sh, 1, length=0.5, seed=12)
    F.dust(c, t, 90, 6, "#fff0d8", 0.45, (0, H * 0.4, W, H * 0.6), (1.5, 5.0), (30, -20))
    return dict(flash=0.22 * math.exp(-lt / 0.12))


def ataxic(t, sev, seed, acc_):
    return C.ataxic(t, sev, seed, acc_)


# S04 -- the bay at dawn: crane up from the roofs, factory breathing on the far shore.
@shot(3, 4, "dawn", "S04 bay reveal")
def s04(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("bay_dawn")
    u = ease(x.u)
    cam = E.Cam(x=-30 * u, y=260 * (1 - u), z=punch(lt, 0.02) * (1.06 - 0.04 * u), shake=hit_shake(t, "odaiko", 4))
    for n, d, img in st.layers:
        E.draw_layer(c, cam, img, d)
        if n == "far":
            chimney_smoke(c, cam, st, t, "far", "#8d9096", 0.6, 0.5, 26, (1.0, -1.0))
        if n == "sea":
            F.fog(c, t, st.meta["horizon"] + 30, 160, "#d4dce4", 0.45, 6, 9)
            cam.push(c, 0.12)
            for i in range(4):   # small sampans drifting
                bx = W * (0.15 + 0.23 * i) + 18 * math.sin(t * 0.4 + i) + 8 * t
                by = st.meta["horizon"] + 70 + 40 * i
                S2.boat_side(c, bx, by, 4 + 2.2 * i, "#2c2a28", get_pal("dawn"), 1 if i % 2 else -1, mast=i == 2, lamps=False, fogt=0.45 - 0.1 * i)
            cam.pop(c)
        if n == "town":
            F.fog(c, t, H * 0.62, 240, "#cfd8e0", 0.25, 12, 3)
    F.birds(c, t, -100, H * 0.26, 7, 3, 1.3, "#2a2e34", 90)
    F.rays(c, t, W * 0.2, -150, "#f4e8cc", 0.10, 6, 0.45, 2600, 1.15, 4)
    F.dust(c, t, 40, 8, "#fff3dc", 0.25)


def get_pal(n):
    import sets as S
    return S.PAL[n]


# S05 -- the dock: the catch comes in; fish flip on the shamisen hook.
@shot(4, 5, "dawn", "S05 dock catch")
def s05(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("dock_dawn"); pr = proj(st)
    cam = E.Cam(x=30 * x.u - 15, y=0, z=punch(lt, 0.03) * (1.02 + 0.03 * x.u), shake=hit_shake(t, "odaiko", 4))
    layers(c, st, cam, only=("sky", "far"))
    chimney_smoke(c, cam, st, t, "far", "#8d9096", 0.55, 0.5)
    layers(c, st, cam, only=("boats",))
    F.fog(c, t, H * 0.47, 200, "#d0d8e0", 0.3, 8, 11)
    layers(c, st, cam, only=("pier",))
    sh = shader("dawn", 0.0, light=(-0.6, -0.8), rim="#ffe0b0", rim_a=0.6)
    # two fishermen hauling a net up over the edge (rope to the water, right)
    pull = math.sin(lt * 3.2)
    p1 = merge(C.idle_pose(t, 31), dict(expr="focus", look=(0.6, 0.3), turn=0.4, lean=0.08 + 0.05 * pull, crouch=0.04,
                                        armL=(1.3 + 0.2 * pull, 0.6), armR=(1.0 + 0.2 * pull, 0.9), handL_open=0.1, handR_open=0.1,
                                        legL=(-0.2, 0.15), legR=(0.25, 0.0)))
    p2 = merge(C.idle_pose(t, 32), dict(expr="neutral", look=(0.5, 0.4), turn=0.3, lean=0.1 - 0.05 * pull, crouch=0.05,
                                        armL=(1.5 - 0.2 * pull, 0.4), armR=(1.2 - 0.2 * pull, 0.6), handL_open=0.1, handR_open=0.1,
                                        legL=(-0.25, 0.1), legR=(0.2, 0.05)))
    j1 = human_at(c, cam, pr, 0.7, -0.6, 3.6, C.Human("fisherman", 31), p1, sh)
    j2 = human_at(c, cam, pr, 0.7, 0.55, 4.4, C.Human("fisherman2", 32), p2, sh)
    cam.push(c, 0.7)
    rope = [j1["handR"], j2["handR"], (W * 1.1, H * 0.62)]
    c.drawPath(smooth(rope, closed=False), paint("#2a2418", stroke=12))
    c.drawPath(smooth(rope, closed=False), paint("#a89068", stroke=7))
    # dripping net bulging with fish at the right edge
    nx, ny = W * 0.93, H * 0.6 - 60 * max(0, pull)
    c.drawPath(E.blob(nx, ny, 150, 110, 0.2, 14, 4), paint("#3a3a30", 0.9))
    for k in range(9):
        P.fish(c, nx - 90 + 22 * k, ny - 30 + 18 * (k % 3), 90, 0.4 * (k % 2) - 0.2, 0.6 * math.sin(lt * 9 + k), color="#9aa6ac", alpha=0.9)
    for k in range(18):
        c.drawLine(nx - 150 + 17 * k, ny - 100, nx - 120 + 13 * k, ny + 100, paint("#2a2a22", 0.6, stroke=2))
    for k in range(6):   # drips
        dy = ((t * 2.3 + k * 0.17) % 1) * 300
        c.drawCircle(nx - 100 + 40 * k, ny + 90 + dy, 4, paint("#dfe8ee", 0.6 * (1 - dy / 300)))
    cam.pop(c)
    # the catch box in the foreground: fish thrash on the hook accents
    bx, by = W * 0.34, H * 0.86
    c.drawRect(skia.Rect.MakeXYWH(bx - 330, by - 70, 660, 240), paint("#5b4630"))
    c.drawRect(skia.Rect.MakeXYWH(bx - 330, by - 70, 660, 22), paint("#7a6044"))
    for k in range(11):
        hk = F.acc(t + k * 0.03, "hook_acc", 0.12)
        ff = 0.3 * math.sin(lt * 5 + k) + 1.4 * hk * (1 if k % 2 else -1)
        P.fish(c, bx - 260 + 52 * k, by - 80 - 40 * hk * (k % 3 == 0), 200, -0.15 + 0.3 * ((k * 7) % 5) / 5, ff, sh, color="#a3aeb4")
    c.drawRect(skia.Rect.MakeXYWH(bx - 340, by - 10, 680, 200), paint("#4a3826"))
    c.drawRect(skia.Rect.MakeXYWH(bx - 340, by - 10, 680, 200), paint(shader=linear((0, by), (0, by + 200), ["#000000", "#000000"], None, [0.0, 0.5])))
    F.birds(c, t, W * 0.1, H * 0.2, 4, 8, 1.6, "#2a2e34", 70)
    F.dust(c, t, 30, 10, "#fff3dc", 0.25)


# S06 -- basket close: cats feeding on the spilled catch; one lifts its head, shaking.
@shot(5, 6, "dawn", "S06 cats eat the catch")
def s06(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("basket")
    cam = E.Cam(x=-20 * x.u, y=0, z=punch(lt, 0.03) * (1.0 + 0.06 * ease(x.u)), shake=hit_shake(t, "odaiko", 3))
    layers(c, st, cam)
    F.fog(c, t, H * 0.3, 300, "#d4dce4", 0.25, 6, 41)
    sh = shader("dawn", 0.0, light=(-0.8, -0.6), rim="#ffe0b0", rim_a=0.7)
    cx, cy = W * 0.5, H * 0.6
    c.drawPath(ellipse(cx, cy + 150, 520, 120), paint("#000000", 0.35, blur=40))
    S2.draw_basket(c, cx, cy, 470, 170, front=False)
    for k in range(12):
        P.fish(c, cx - 360 + 66 * k, cy - 30 + 22 * math.sin(k * 2.1), 220, 0.3 * math.sin(k * 1.7), 0.0, sh, color="#9aa6ac", eye_dead=True)
    # feeding cats, heads buried in the basket
    for (X, coat, fac, sd, ph) in ((-330, "calico", 1, 1, 0.0), (330, "ginger", -1, 2, 1.3)):
        cp = C.cat_pose()
        chew = math.sin(lt * 9 + ph)
        cp.update(pitch=0.45 * fac, head=(0.06, 0.16 + 0.02 * chew), head_rot=0.5 + 0.06 * chew, crouch=0.06,
                  tail=(0.4 + 0.2 * math.sin(lt * 2 + ph), 0.5), legs=(0.25, -0.1, 0.2, -0.15), ears=0.1, mouth=0.4 * max(0, chew))
        C.draw_cat(c, cx + X, cy + 40, 520, coat, cp, sh, fac, sd)
    S2.draw_basket(c, cx, cy, 470, 170, front=True)
    # spilled fish on the planks
    for k in range(3):
        P.fish(c, cx - 380 + 300 * k, cy + 330 + 30 * (k % 2), 240, 0.2 - 0.25 * k, 0.15 * math.sin(lt * 2 + k), sh, color="#9aa6ac", eye_dead=True)
    # the third cat, close, lifting its head from a fish; the head will not hold still
    a = F.acc(t, "chu", 0.12) + F.acc(t, "odaiko", 0.15)
    cp = C.cat_walk(t, 0.15, 9, ataxia=0.8, acc=a)
    cp.update(sit=0.5, head_rot=-0.35 + 0.4 * tremor(t, 1, 3, 8) - 0.6 * a, mouth=0.35, pupil=0.95, ears=0.7)
    c.drawPath(ellipse(cx + 40, cy + 640, 380, 70), paint("#000000", 0.4, blur=30))
    C.draw_cat(c, cx + 40, cy + 640, 700, "tabby", cp, sh, 1, 9, eyeshine=0.15)
    gx = -400 + lt * 1100
    c.drawPath(E.blob(gx, H * 0.7, 220, 60, 0.3, 10, 2), paint("#000000", 0.18, blur=30))
    F.dust(c, t, 30, 12, "#fff3dc", 0.3)


# S07 -- low on the pier: a cat circles, stumbles, and drops on its side.
@shot(6, 7, "dawn", "S07 cat circles and falls")
def s07(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("dock_low"); pr = proj(st)
    cam = E.Cam(x=12 * x.u, y=-8 * x.u, z=punch(lt, 0.04) * (1.0 + 0.05 * x.u), shake=hit_shake(t, "kick", 4, 0.06, 4))
    layers(c, st, cam, only=("sky", "far"))
    chimney_smoke(c, cam, st, t, "far", "#8d9096", 0.55, 0.5)
    layers(c, st, cam, only=("boats",))
    F.fog(c, t, H * 0.55, 160, "#d0d8e0", 0.3, 8, 13)
    layers(c, st, cam, only=("pier",))
    sh = shader("dawn", 0.0, light=(-0.8, -0.5), rim="#ffe0b0", rim_a=0.7)
    # fishermen watching in the mid-ground
    shm = shader("dawn", 0.15)
    human_at(c, cam, pr, 0.7, 1.4, 6.5, C.Human("fisherman2", 41),
             merge(C.idle_pose(t, 41), dict(expr="worried", look=(-0.5, 0.6), turn=-0.3, armL=(0.2, 0.1), armR=(0.1, -1.9))), shm)
    human_at(c, cam, pr, 0.7, -1.5, 8.0, C.Human("old_man", 42),
             merge(C.idle_pose(t, 42), dict(expr="fear", look=(0.5, 0.6), turn=0.3)), shm)
    T_FALL = 1.06    # local time of the fall (on the beat)
    if lt < T_FALL:
        dX, dZ, pose = cat_spin(t, lt, 5, 0.75, 0.28, 0.9, F.acc(t, "chu", 0.1))
        cat_at(c, cam, pr, 0.7, -0.05 + dX, 1.25 + dZ * 0.6, "calico", pose, sh, 1, length=0.5, seed=5)
    else:
        f = ease_out(clamp((lt - T_FALL) / 0.18))
        cp = collapsed(t, 5, 1.0, F.acc(t, "chu", 0.1), f)
        cat_at(c, cam, pr, 0.7, 0.17, 1.25, "calico", cp, sh, 1, length=0.5, seed=5)
        if lt - T_FALL < 0.25:
            F.dust(c, t, 25, 20, "#d8d0bc", 0.5 * (1 - (lt - T_FALL) / 0.25), (W * 0.35, H * 0.6, W * 0.4, H * 0.12), (2, 6), (60, -40))
    # a fisherman's boots, out of focus, foreground right
    blurred(c, 14, lambda: human_at(c, cam, pr, 1.0, 0.36, 0.8, C.Human("fisherman", 43), C.idle_pose(t, 43), shader("dawn", 0.0, shade_a=0.8, rim_a=0.2), shadow=False))
    F.dust(c, t, 30, 14, "#fff3dc", 0.25)


# S08 -- the alley: three cats spinning, lantern light swinging.
@shot(7, 8, "dawn", "S08 alley spinning")
def s08(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("alley"); pr = proj(st)
    cam = E.Cam(x=-14 * x.u, y=0, z=punch(lt, 0.05) * (1.0 + 0.06 * x.u), rot=-0.6 * x.u, shake=hit_shake(t, "odaiko", 6))
    layers(c, st, cam)
    lx, ly, ls = st.meta["lantern"]
    sw = 0.08 * math.sin(t * 2.1)
    lantern_glow(c, cam, 0.6, lx + 40 * sw, ly + 40, 700, "#ffb35a", 0.32, t, 2)
    F.fog(c, t, H * 0.55, 300, "#c8ccd0", 0.25, 6, 17)
    sh = shader("dawn", 0.0, light=(-0.4 + sw, -0.9), key="#ffd8a0", rim="#ffbf70", rim_a=0.75)
    shf = shader("dawn", 0.25, light=(-0.4, -0.9), rim="#ffbf70")
    for (X, Z, coat, sd, spd, R, sv) in ((0.45, 3.4, "black", 21, 0.9, 0.25, 0.7), (-0.42, 2.1, "gray", 22, -1.1, 0.2, 0.85),
                                        (0.12, 1.25, "tabby", 23, 1.25, 0.16, 1.0)):
        a = F.acc(t, "hook_acc", 0.1) * 0.6 + F.acc(t, "odaiko", 0.14)
        dX, dZ, pose = cat_spin(t, lt, sd, spd, R, sv, a)
        cat_at(c, cam, pr, 0.6, X + dX, Z + dZ, coat, pose, sh if Z < 3 else shf, 1, length=0.5, seed=sd, eyeshine=0.4 if Z > 3 else 0.2)
    # laundry fluttering in the foreground top
    for k in range(3):
        bx = W * (0.15 + 0.3 * k)
        c.drawPath(smooth([(bx - 90, -10), (bx + 90 + 10 * math.sin(t * 2 + k), -5), (bx + 80 + 18 * math.sin(t * 2.4 + k), 180),
                           (bx - 80 + 14 * math.sin(t * 2.2 + k), 200)], tension=0.3), paint(["#d8d2c4", "#6a7a8a", "#a89070"][k], 0.85, blur=6))
    F.dust(c, t, 50, 16, "#ffd8a0", 0.35, (0, H * 0.3, W, H * 0.5))


# S09 -- they trembled: a cat's face, eyes blown wide, head shaking.
@shot(8, 9, "dawn", "S09 cat face trembles")
def s09(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_dawn")
    cam = E.Cam(x=40, y=-60, z=1.25, shake=hit_shake(t, "odaiko", 4))
    layers(c, st, cam, blur=18)
    F.fog(c, t, H * 0.5, 400, "#cfd8e0", 0.25, 5, 19)
    F.rays(c, t, -50, -100, "#f4e8cc", 0.10, 5, 0.4, 2600, 1.0, 6)
    a = F.acc(t, "shime", 0.08) * 0.6 + F.acc(t, "chu", 0.1) + F.acc(t, "odaiko", 0.12)
    tr = (14 * tremor(t, 1, 3, 9) + 10 * vnoise1(t, 4, 3) + 18 * a * vnoise1(t * 7, 9, 2), 10 * tremor(t, 1, 5, 10) + 6 * a)
    s = 330 * (1 + 0.06 * ease(x.u))
    sh = shader("dawn", 0.0, light=(-0.8, -0.6), rim="#ffe2b8", rim_a=0.8)
    C.draw_cat_face(c, W * 0.5, H * 0.47, s, "tabby", sh, pupil=0.92, eye_open=1.0 - 0.25 * a, tilt=-8 + 10 * vnoise1(t, 2, 0.8) - 12 * a,
                    ears=0.8, look=(0.15 * vnoise1(t, 6, 3), 0.1 * vnoise1(t, 7, 3)), tremble=tr, shine=0.6, mouth=0.25 + 0.2 * a)
    F.dust(c, t, 40, 18, "#fff3dc", 0.3)


# S10 -- nobody understood why: a knot of neighbours staring.
@shot(9, 10, "dawn", "S10 villagers stare")
def s10(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_dawn2"); pr = proj(st)
    cam = E.Cam(x=-40 + 70 * x.u, y=0, z=punch(lt, 0.03) * 1.04, shake=handheld(t, 2, 21))
    layers(c, st, cam, skip=("fore",))
    chimney_smoke(c, cam, st, t, "far", "#9aa0a8", 0.45, 0.4)
    F.fog(c, t, H * 0.47, 220, "#cdd6de", 0.28, 8, 23)
    shf = shader("dawn", 0.3)
    extras(c, cam, pr, 0.36, t, [("woman", 61, -1.8, 18, {}, 0), ("man", 62, 1.9, 21, {}, 0)], shf)
    layers(c, st, cam, only=("fore",))
    sh = shader("dawn", 0.0, light=(-0.7, -0.7), rim="#ffe0b0", rim_a=0.6)
    cast = [("old_man", 51, -1.05, 3.4, "worried", (0.5, 0.4), 0.3), ("woman2", 52, -0.35, 3.0, "fear", (0.6, 0.5), 0.35),
            ("fisherman2", 53, 0.55, 3.6, "shock", (0.3, 0.5), 0.2), ("girl", 54, 0.05, 2.6, "fear", (0.5, 0.6), 0.4),
            ("old_woman", 55, 1.2, 2.9, "grief", (-0.2, 0.5), -0.1)]
    for kind, sd, X, Z, ex, look, turn in sorted(cast, key=lambda q: -q[3]):
        p = merge(C.idle_pose(t, sd), dict(expr=ex, look=(look[0] + 0.1 * vnoise1(t, sd, 0.6), look[1]), turn=turn))
        if kind == "woman2":
            p.update(armL=(0.2, 1.9), armR=(-0.2, -1.9))     # hands to mouth
        if kind == "girl":
            p.update(armR=(-0.9, -0.4))
        human_at(c, cam, pr, 1.0, X, Z, C.Human(kind, sd), p, sh)
    # cat crossing the foreground, spinning, out of focus
    dX, dZ, pose = cat_spin(t, lt, 25, 0.8, 0.3, 0.9, F.acc(t, "chu", 0.1))
    blurred(c, 12, lambda: cat_at(c, cam, pr, 1.0, 0.5 - 0.5 * x.u + dX, 1.0 + dZ * 0.3, "black", pose, sh, 1, seed=25))
    F.dust(c, t, 40, 22, "#fff3dc", 0.3)


# S11 -- an old woman's face; behind her a mother yanks her child back from a spinning cat.
@shot(10, 11, "dawn", "S11 old woman, mother pulls child")
def s11(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_dawn"); pr = proj(st)
    cam = E.Cam(x=20 * x.u, y=0, z=1.05 + 0.03 * x.u, shake=handheld(t, 2.5, 31))
    def bg():
        layers(c, st, cam)
        u = ease_out(clamp((lt - 0.25) / 0.5))
        sh2 = shader("dawn", 0.1)
        human_at(c, cam, pr, 1.0, 0.65 + 0.35 * u, 4.4, C.Human("woman", 71),
                 merge(C.idle_pose(t, 71), dict(expr="fear", lean=0.1 * u, look=(-0.5, 0.5), armL=(-1.1 - 0.4 * u, 0.3), armR=(0.4, 0.5))), sh2)
        human_at(c, cam, pr, 1.0, 0.15 + 0.6 * u, 4.2, C.Human("child", 72),
                 merge(C.idle_pose(t, 72), dict(expr="fear", lean=0.2 * u, armL=(-0.3, 0.2), armR=(0.9, 0.4))), sh2)
        dX, dZ, pose = cat_spin(t, lt, 33, 1.1, 0.25, 1.0, F.acc(t, "chu", 0.1))
        cat_at(c, cam, pr, 1.0, -0.55 + dX, 3.8 + dZ, "gray", pose, sh2, 1, seed=33)
    blurred(c, 7, bg)
    F.fog(c, t, H * 0.5, 300, "#cfd8e0", 0.2, 5, 29)
    sh = shader("dawn", 0.0, light=(-0.9, -0.5), rim="#ffe2b8", rim_a=0.7)
    p = merge(C.idle_pose(t, 73), dict(expr=C.blend_expr("fear", "grief", ease(x.u)), look=(0.55, 0.15), turn=0.35, head_tilt=-0.05,
                                       armL=(0.25, 2.2), armR=(-0.2, -0.3), handL_open=0.3))
    p["head_tilt"] += 0.02 * tremor(t, 1, 3, 6)
    C.draw_human(c, W * 0.3, H * 1.62, 3100, C.Human("old_woman", 73), p, sh)
    F.dust(c, t, 30, 24, "#fff3dc", 0.25)


# S12 -- the family meal (warm), the last ordinary moment.
@shot(11, 12, "warm", "S12 family meal")
def s12(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("interior")
    cam = E.Cam(x=-10 * x.u, y=40 + 10 * x.u, z=punch(lt, 0.03) * (1.12 + 0.05 * ease(x.u)))
    layers(c, st, cam)
    sh = C.Shader(light=(0.5, -0.8), key="#ffd9a0", shadow="#2a1a10", rim="#ffbe78", fog="#3a2a1c", rim_a=0.65)
    shb = C.Shader(light=(0.5, -0.8), key="#ffd9a0", shadow="#2a1a10", rim="#ffbe78", fog="#3a2a1c", fogt=0.12, rim_a=0.55)
    c.drawCircle(W * 0.5, H * 0.32, 900, paint(shader=radial((W * 0.5, H * 0.32), 900, ["#ffcf8a", "#ffcf8a"], None, [0.3, 0.0]), blend="Screen"))
    tr = ease(clamp((lt - 1.0) / 0.8))     # father's hand begins to shake
    pf = merge(C.idle_pose(t, 81), dict(expr=C.blend_expr("neutral", "worried", tr), look=(0.4, 0.4), turn=0.4, armL=(0.2, 1.8),
                                        armR=(-0.15 + 0.12 * tr * tremor(t, 1, 3, 9), -1.7 + 0.25 * tr * tremor(t, 1, 4, 10))))
    pm = merge(C.idle_pose(t, 82), dict(expr="neutral", look=(-0.5, 0.3), turn=-0.4, armL=(0.3, 1.6), armR=(-0.3, -1.6)))
    pc = merge(C.idle_pose(t, 83), dict(expr="neutral", look=(-0.3, 0.4), armL=(0.3, 1.7), armR=(-0.3, -1.7)))
    pg = merge(C.idle_pose(t, 84), dict(expr="neutral", look=(-0.2, 0.3), turn=-0.2, armL=(0.2, 1.9), armR=(-0.2, -1.9)))
    ty = H * 0.7
    c.save(); c.clipRect(skia.Rect.MakeLTRB(-50, -50, W + 50, ty + 120))
    # back row (child, grandmother), then the parents at the sides, then the table
    C.draw_human(c, W * 0.42, ty + 520, 1150, C.Human("child", 83), pc, shb)
    C.draw_human(c, W * 0.64, ty + 560, 1150, C.Human("old_woman", 84), pg, shb)
    C.draw_human(c, W * 0.12, ty + 760, 1500, C.Human("man", 81), pf, sh)
    C.draw_human(c, W * 0.9, ty + 780, 1500, C.Human("woman", 82), pm, sh)
    c.restore()
    for zx in (W * 0.1, W * 0.9):     # zabuton cushions under the kneeling parents
        c.drawPath(E.blob(zx, ty + 150, 260, 70, 0.08, 12, 3), paint("#5a2e2a"))
        c.drawPath(E.blob(zx, ty + 140, 250, 60, 0.08, 12, 4), paint("#7a3e36"))
    P.chabudai(c, W * 0.5, ty, 440, 165, 300, t=t, scale=1.3)
    # cushion corners and floor shadow in the very foreground
    c.drawPath(ellipse(W * 0.5, H * 0.98, 700, 120), paint("#1a1008", 0.55, blur=40))
    c.drawRect(skia.Rect.MakeWH(W, H), paint(shader=radial((W * 0.5, H * 0.55), H * 0.7, ["#000000", "#000000"], [0.4, 1], [0.0, 0.45])))
    F.dust(c, t, 30, 44, "#ffd8a0", 0.25, (0, 0, W, H * 0.6), (1, 3), (6, -4))


# S13 -- close: chopsticks shaking over the rice.
@shot(12, 13, "warm", "S13 chopsticks shake")
def s13(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("interior")
    cam = E.Cam(x=0, y=120, z=1.6)
    layers(c, st, cam, blur=22)
    c.drawRect(skia.Rect.MakeWH(W, H), paint("#2a1a10", 0.35))
    c.drawRect(skia.Rect.MakeXYWH(0, H * 0.62, W, H * 0.4), paint(shader=linear((0, H * 0.62), (0, H), ["#5a3e28", "#2a1c12"])))
    # bowl in the free hand, chopsticks in the other
    sev = 0.3 + 0.7 * ease(x.u)
    a = F.acc(t, "hook_acc", 0.1) + 0.8 * F.acc(t, "chu", 0.1)
    z = 1.0 + 0.08 * ease(x.u)
    c.save(); c.translate(W / 2, H / 2); c.scale(z, z); c.translate(-W / 2, -H / 2)
    P.bowl(c, W * 0.5, H * 0.66, 210, rice=True)
    P.steam(c, t, W * 0.5, H * 0.6, 1.6, 5, 0.22)
    jx = sev * (18 * tremor(t, 1, 1, 9) + 26 * a * vnoise1(t * 5, 3, 2))
    jy = sev * (12 * tremor(t, 1, 2, 11) + 16 * a)
    hx, hy = W * 0.74 + jx, H * 0.36 + jy
    ang = -0.55 + 0.08 * sev * tremor(t, 1, 7, 7)
    th, ix = P.big_hand(c, hx, hy, 300, ang, 0.55, "#c99470", t, trem=sev * 1.2, seed=2, sleeve="#e6e1d6", flip=True)
    d = (-math.cos(ang), -math.sin(ang))          # finger direction (mirrored hand)
    d = (d[0] * math.cos(-0.2) - d[1] * math.sin(-0.2), d[0] * math.sin(-0.2) + d[1] * math.cos(-0.2))
    base = ((th[0] + ix[0]) / 2, (th[1] + ix[1]) / 2)
    tips = []
    for k, off in enumerate((-10, 12)):
        dd = (d[0] + 0.04 * k, d[1] - 0.03 * k)
        p0 = (base[0] - 160 * dd[0] + off, base[1] - 160 * dd[1])
        p1_ = (base[0] + 380 * dd[0] + off * 0.3, base[1] + 380 * dd[1])
        c.drawPath(E.tapered([p0, p1_], 13, 6), paint("#5e1e14"))
        c.drawPath(E.tapered([p0, p1_], 4, 2), paint("#d0806a", 0.55))
        tips.append(p1_)
    tipx, tipy = (tips[0][0] + tips[1][0]) / 2, (tips[0][1] + tips[1][1]) / 2
    # rice clump at the tips, grains shaken loose
    c.drawPath(E.blob(tipx, tipy, 26, 18, 0.3, 10, 2), paint("#f2efe6"))
    rng = np.random.default_rng(3)
    for i in range(12):
        ph = (lt * 1.5 + i * 0.13) % 1.0
        if ph * sev > 0.15:
            c.drawPath(ellipse(tipx + rng.uniform(-20, 20), tipy + ph * 300, 5, 3), paint("#f2efe6", 1 - ph))
    c.restore()
    c.drawCircle(W * 0.5, H * 0.2, 900, paint(shader=radial((W * 0.5, H * 0.2), 900, ["#ffcf8a", "#ffcf8a"], None, [0.22, 0.0]), blend="Screen"))


# S14 -- the bowl drops (on the taiko fill, 23.85 s).
@shot(13, 14, "warm", "S14 the bowl drops")
def s14(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("interior"); pr = proj(st)
    TD = 23.85
    cam = E.Cam(x=-60, y=60, z=1.35 * punch(lt, 0.03), shake=hit_shake(t, "odaiko", 8))
    layers(c, st, cam, blur=6)
    sh = C.Shader(light=(0.6, -0.8), key="#ffd9a0", shadow="#2a1a10", rim="#ffbe78", fog="#3a2a1c", rim_a=0.7)
    # the mother, behind, in shock
    shock = ease_out(clamp((t - TD - 0.12) / 0.3))
    pm = merge(C.idle_pose(t, 82), dict(expr=C.blend_expr("worried", "shock", shock), look=(-0.6, 0.4), turn=-0.4,
                                        armL=(0.3 - 0.4 * shock, 1.5 + 0.6 * shock), armR=(-0.3, -1.5 - 0.6 * shock)))
    blurred(c, 5, lambda: C.draw_human(c, W * 0.86, H * 1.18, 2000, C.Human("woman", 82), pm, sh))
    P.chabudai(c, W * 0.55, H * 0.84, 560, 160, 300, t=t, scale=1.4)
    # the father, close, holding his bowl; it slips at TD
    sev = 0.6 + 0.4 * clamp((t - 23.0) / 0.8)
    a = F.acc(t, "chu", 0.1) + F.acc(t, "odaiko", 0.12)
    pf = C.ataxic(t, 0.35 * sev, 91, a)
    pf.update(expr=C.blend_expr("worried", "fear", clamp((t - TD) / 0.4)), look=(0.1, 0.8), turn=0.3, head_tilt=0.05)
    pf["armL"] = (0.35 + 0.05 * tremor(t, 1, 3, 9), 1.65 + 0.1 * sev * tremor(t, 1, 4, 10))
    if t > TD:
        f = clamp((t - TD) / 0.2)
        pf["armL"] = (0.35 - 0.6 * f, 1.65 - 1.4 * f)
        pf["handL_open"] = 1.0
    j = C.draw_human(c, W * 0.28, H * 1.75, 2900, C.Human("man", 81), pf, sh)
    hx, hy = j["handL"]
    if t < TD:
        P.bowl(c, hx + 60, hy - 30, 95, rice=True, tilt=0.08 * tremor(t, 1, 8, 9))
    else:
        d = t - TD
        fy = hy - 30 + 1800 * d * d + 60 * d
        if fy < H * 0.9:
            P.bowl(c, hx + 60 + 140 * d, fy, 95, rice=True, tilt=4.0 * d)
            rng = np.random.default_rng(4)
            for i in range(30):
                c.drawPath(ellipse(hx + 60 + rng.uniform(-60, 60) + 300 * d * rng.uniform(-1, 1), fy - 40 + rng.uniform(-30, 30) - 200 * d,
                                   6, 4), paint("#f2efe6", 0.9))
        else:
            dd = t - TD - math.sqrt(max(0.0, (H * 0.9 - hy + 30) / 1800))
            P.bowl(c, hx + 160, H * 0.9 + 20, 95, rice=False, tilt=2.6)
            rng = np.random.default_rng(5)
            for i in range(60):   # spilled rice spreading
                rx = rng.uniform(-1, 1) * (90 + 400 * ease_out(clamp(dd / 0.4)))
                c.drawPath(ellipse(hx + 160 + rx, H * 0.91 + rng.uniform(-10, 30), 6, 3.5), paint("#f2efe6"))
    c.drawCircle(W * 0.4, H * 0.15, 900, paint(shader=radial((W * 0.4, H * 0.15), 900, ["#ffcf8a", "#ffcf8a"], None, [0.25, 0.0]), blend="Screen"))
    return dict(flash=0.10 * math.exp(-max(0, t - TD) / 0.08) if t > TD else 0.0)


# S15 -- (mode shift) he tries to stand, and falls. Warm drains to sick.
@shot(14, 15, lambda u: F.mix_grade("warm", "sick", ease(clamp(u * 1.4))), "S15 he falls")
def s15(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("interior"); pr = proj(st)
    cam = E.Cam(x=0, y=20, z=1.12 * punch(lt, 0.06, 0.3), rot=1.5 * vnoise1(t, 4, 0.6),
                shake=addv(hit_shake(t, "odaiko", 10), handheld(t, 6, 41)))
    layers(c, st, cam)
    lamp_sw = 0.2 * math.sin(lt * 3.0) * math.exp(-lt * 0.5)
    sh = C.Shader(light=(0.4 + lamp_sw, -0.9), key="#ffd9a0", shadow="#1a1a14", rim="#d8e0b0", fog="#3a3a2c", rim_a=0.6)
    cam.push(c, 0.5)
    fy = pr(0, 0, 2.6)[1]
    P.chabudai(c, W * 0.62, H * 0.74, 360, 130, 170, t=t, items=True, scale=1.1)
    # mother reaching out (right)
    pm = merge(C.idle_pose(t, 82), dict(expr="fear", look=(-0.7, 0.4), turn=-0.5, lean=-0.12, armL=(-1.4, -0.2), armR=(-0.7, -0.5),
                                        handL_open=1.0))
    C.draw_human(c, W * 0.88, H * 1.05, 1500, C.Human("woman", 82), pm, sh)
    # father: rising, wobbling, then collapsing sideways onto the tatami
    TF = 0.95
    a = F.acc(t, "odaiko", 0.14) + F.acc(t, "chu", 0.1)
    p = C.ataxic(t, 1.0, 91, a)
    p.update(expr="pain", look=(0.0, 0.6), turn=0.2)
    rise = ease(clamp(lt / 0.7))
    p["crouch"] = 0.28 * (1 - rise) + 0.05
    fx, fyy = W * 0.3, H * 0.86
    rot = 0.0
    if lt > TF:
        f = ease_in(clamp((lt - TF) / 0.35))
        rot = -1.35 * f
        p["armL"] = (-1.2 * f + p["armL"][0], -0.4)
        p["armR"] = (-0.8 * f, 0.3)
        p["expr"] = "pain"
    c.save(); c.translate(fx, fyy); c.rotate(math.degrees(rot)); c.translate(-fx, -fyy)
    C.draw_human(c, fx, fyy, 1250, C.Human("man", 81), p, sh)
    c.restore()
    if lt > TF + 0.35:
        F.dust(c, t, 40, 33, "#e8dcc0", 0.5 * clamp(1 - (lt - TF - 0.35) / 0.5), (0, H * 0.75, W * 0.6, H * 0.15), (2, 6), (80, -30))
    cam.pop(c)
    # swinging lamp light
    lx = W * 0.5 + 300 * lamp_sw
    c.drawCircle(lx, H * 0.18, 1000, paint(shader=radial((lx, H * 0.18), 1000, ["#ffd890", "#ffd890"], None, [0.22, 0.0]), blend="Screen"))


# S16 -- the street, now sick: neighbours carry a man on a door; a cat staggers and cries out (27.88 s).
@shot(15, 16, "sick", "S16 carrying the sick")
def s16(x):
    c, t, lt = x.c, x.t, x.lt
    st = get("street_sick"); pr = proj(st)
    cam = E.Cam(x=-10 * x.u, y=0, z=punch(lt, 0.03) * (1.0 + 0.04 * x.u), shake=addv(hit_shake(t, "kick", 4, 0.06, 6), handheld(t, 3, 51)))
    layers(c, st, cam, skip=("fore",))
    chimney_smoke(c, cam, st, t, "far", "#7a8478", 0.6, 0.55)
    F.fog(c, t, H * 0.47, 300, "#a8b4a6", 0.4, 10, 31)
    shf = shader("sick", 0.35)
    extras(c, cam, pr, 0.36, t, [("woman2", 91, -2.2, 16, {"expr": "fear"}, 0), ("man", 92, 2.3, 14, {"expr": "worried"}, 0),
                                 ("old_woman", 93, 2.1, 20, {}, 0)], shf)
    layers(c, st, cam, only=("fore",))
    sh = shader("sick", 0.0, light=(-0.5, -0.9), rim="#d8e4c8", rim_a=0.5)
    Z = 4.6
    X0 = -2.4 + 3.0 * x.u            # the procession crosses the street, left to right
    pa = merge(C.walk_pose(t, 0.9, 5), dict(expr="focus", look=(0.6, 0.2), turn=0.5, armL=(0.4, 1.2), armR=(0.9, 0.6), lean=0.04))
    pb = merge(C.walk_pose(t + 0.3, 0.9, 6), dict(expr="worried", look=(0.6, 0.3), turn=0.5, armL=(0.6, 1.0), armR=(1.0, 0.5), lean=0.04))
    # a woman following, hands at her mouth
    pw = merge(C.walk_pose(t + 0.6, 0.9, 7), dict(expr="grief", look=(0.5, 0.4), turn=0.4, armL=(0.2, 1.9), armR=(-0.2, -1.9)))
    human_at(c, cam, pr, 1.0, X0 - 1.5, Z + 1.2, C.Human("woman", 98), pw, sh)
    jb = human_at(c, cam, pr, 1.0, X0 - 0.95, Z, C.Human("fisherman2", 95), pb, sh)
    cam.push(c, 1.0)
    sc = pr.scale(Z)
    xa, ya = pr(X0 - 1.05, 0.95, Z)
    xb, yb = pr(X0 + 1.05, 0.95, Z)
    c.drawPath(ellipse((xa + xb) / 2, pr(X0, 0, Z)[1], (xb - xa) * 0.55, 30), paint("#000000", 0.3, blur=20))
    # patient on the door, lying on his side-back, an arm hanging and twitching
    pp = merge(C.ataxic(t, 0.6, 97, F.acc(t, "kick", 0.08)), dict(expr="pain", look=(0, -0.3), legL=(0.0, 0.0), legR=(0.0, 0.0)))
    pp["armR"] = (0.6 + 0.3 * tremor(t, 1, 9, 7), 0.2)
    c.save(); c.translate((xa + xb) / 2, ya - 0.05 * sc); c.rotate(-88); c.translate(-(xa + xb) / 2, -(ya - 0.05 * sc))
    C.draw_human(c, (xa + xb) / 2, ya - 0.05 * sc + 0.8 * sc, 1.6 * sc, C.Human("patient", 97), pp, sh)
    c.restore()
    c.drawRect(skia.Rect.MakeLTRB(xa - 10, ya - 0.02 * sc, xb + 10, ya + 0.06 * sc), paint("#5e4830"))
    c.drawRect(skia.Rect.MakeLTRB(xa - 10, ya + 0.06 * sc, xb + 10, ya + 0.1 * sc), paint("#2e2216"))
    cam.pop(c)
    human_at(c, cam, pr, 1.0, X0 + 0.95, Z - 0.1, C.Human("fisherman", 96), pa, sh)
    # cat at the foreground left, staggering, crying out on the mew
    m = F.acc(t, "mew", 0.35, 1.2)
    cp = C.cat_walk(t, 0.3, 41, ataxia=0.9, acc=m)
    cp.update(mouth=min(1.0, 0.2 + m), head=(0.03, -0.1 * m), pupil=1.0, ears=0.9)
    cat_at(c, cam, pr, 1.0, -0.6 + 0.1 * x.u, 1.5, "ginger", cp, sh, 1, seed=41)
    F.dust(c, t, 60, 36, "#e0e8d0", 0.3, (0, H * 0.3, W, H * 0.6), (1.5, 4.0), (20, -8))
