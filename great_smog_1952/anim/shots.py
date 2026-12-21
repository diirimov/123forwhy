"""Shots for THE GREAT SMOG opening (0-15 s). Every shot is a pure function of time.

Timeline at 134 BPM (beat = 0.447761 s); cuts land on beats of the soundtrack."""
import math
import numpy as np
import skia
from core import *
from chars import *
from figures import *
from london import *
from core import _h

BEAT = 60.0 / 134.0


def B(n):
    return n * BEAT


# ---------------------------------------------------------------- camera helpers
class Cam:
    """multiplane zoom camera: world anchor F appears at screen S with zoom Z.
    a layer with depth factor k uses zoom 1+(Z-1)*k (k=1: on the subject plane, k~0: far away)."""

    def __init__(self, Z, F, S, rot=0.0):
        self.Z, self.F, self.S, self.rot = Z, np.asarray(F, float), np.asarray(S, float), rot

    def zl(self, k):
        return 1.0 + (self.Z - 1.0) * k

    def pt(self, x, y, k=1.0):
        z = self.zl(k)
        return self.S + (np.array([x, y], float) - self.F) * z

    def push(self, c, k=1.0):
        z = self.zl(k)
        c.save()
        c.translate(float(self.S[0]), float(self.S[1]))
        if self.rot:
            c.rotate(self.rot)
        c.scale(z, z)
        c.translate(float(-self.F[0]), float(-self.F[1]))
        return _Restore(c)


class _Restore:
    def __init__(self, c):
        self.c = c

    def __enter__(self):
        return self

    def __exit__(self, *a):
        self.c.restore()


def fog_cam(c, t, cam, k, *, scale=1.0, **kw):
    """fog layer whose noise zooms with a camera layer (so billows stay attached to depth)"""
    z = cam.zl(k)
    k0 = 3.0 / (scale * H)
    offs = (-cam.S / z + cam.F) * k0
    fog_layer(c, t, scale=scale * z, offs=(float(offs[0]), float(offs[1])), **kw)


def handheld(t, amp=6.0, seed=0.0, rot=0.25):
    return (amp * fbm1(t * 0.55, seed), amp * fbm1(t * 0.5, seed + 4.0), rot * fbm1(t * 0.4, seed + 8.0))


def lightd(key="#ffcf8a", key_dir=(-0.6, -0.55), rim="#ffb060", rim_a=0.6, amb=1.0):
    return dict(key=hexc(key) if isinstance(key, str) else key, key_dir=key_dir,
                rim=hexc(rim) if isinstance(rim, str) else rim, rim_a=rim_a, amb=amb)


def bokeh(c, x, y, r, col_, a):
    c.drawCircle(x, y, r, rgrad((x, y), r, [(0, list(hexc(col_)[:3]) + [a * 0.9]), (0.8, list(hexc(col_)[:3]) + [a * 0.75]),
                                           (1, list(hexc(col_)[:3]) + [0])], blend=skia.BlendMode.kPlus))


# cough moments (seconds of film time) - matched to the cough recordings in the mix
COUGHS = [0.0, 0.46, 0.90]


def cough_env(t):
    """0..1 envelope of the violent cough spasms (peaks right after each cough onset)"""
    v = 0.0
    for t0 in COUGHS:
        v = max(v, pulse(t, t0 + 0.02, attack=0.04, decay=0.28))
    return v


SMOG = dict(color="#b99d5c", dark="#5a4426")


# ====================================================================== S1: ECU cough (0 - 1.343)
def s1_cough(c, t, u):
    hx, hy, hr = handheld(t, 7, 1.0, 0.3)
    cg = cough_env(t)
    # background: out-of-focus street in the smog (bus red, lamp bokeh)
    c.drawPaint(lgrad((0, 0), (0, H), [(0, hexc("#3b3020")), (0.5, hexc("#6e5a34")), (1, hexc("#2c2216"))]))
    with layer(c, 1.0, blur=26):
        c.drawPath(rrect(-200 + hx * 2, 1050, 620, 1100, 120), fill(RED_BUS, 0.75))
        c.drawPath(rrect(-120 + hx * 2, 1120, 380, 240, 40), fill(hexc("#ffb862"), 0.55))
        for (bx, by, br, bc_, ba) in ((880, 420, 120, "#ffc06a", 0.55), (980, 820, 70, "#ffb050", 0.4), (130, 300, 90, "#ffd08a", 0.35),
                                      (760, 1500, 140, "#ff5a3a", 0.25), (300, 700, 60, "#ffd890", 0.3)):
            bokeh(c, bx + hx * 1.5 + 10 * math.sin(t * 0.7 + bx), by + hy, br, bc_, ba)
    fog_layer(c, t, density=0.55, scale=1.6, wind=(0.06, -0.01), contrast=1.4, ground=1.0, falloff=0.8, floor_d=0.5,
              color="#c4a866", dark="#6b5532", seed=1.3, res_div=4,
              lamps=[(880 + hx, 420 + hy, 260, 0.9, hexc("#ffc06a")), (130, 300, 200, 0.6, hexc("#ffd08a"))])
    # Albert ECU
    s = 780 * (1.0 + 0.04 * u + 0.03 * cg)
    cx = 540 + hx + 6 * cg
    cy = 770 + hy + 55 * cg
    pitch = 0.08 + 0.22 * cg
    roll = math.radians(-2.0 + 3.0 * cg + hr)
    yaw = -0.08 + 0.05 * math.sin(t * 2.0)
    squeeze = clamp(cg * 1.6)
    between = clamp(1 - squeeze)
    e = E(blink=0.92 * squeeze + 0.35 * between, squint=0.3 + 0.7 * squeeze, brow_in=0.4 + 0.6 * squeeze, brow_sad=0.6,
          irritation=0.85, tears=0.5 + 0.4 * u, nostril=0.6 + 0.4 * cg, mouth_open=0.6 + 0.3 * cg, jaw_drop=0.4 * cg,
          eye_y=0.3, lid=0.45)
    lt = lightd(key="#ffd49a", key_dir=(-0.65, -0.45), rim="#ffb25a", rim_a=0.7)
    # body (collar, shoulders) under the head
    st = s * 1.75
    neck_y = cy + s * 0.98
    conductor_torso(c, cx, neck_y, st, ALBERT, t, breath=cg, shoulder=cg, light=lt, rim_a=0.6)
    pr, face = draw_head(c, cx, cy, s, ALBERT, e, yaw=yaw, pitch=pitch, roll=roll, light=lt, cap=True)
    peak_shadow(c, pr, s, face, 0.5)
    collar(c, cx, neck_y - s * 0.05, s, ALBERT["shirt"], max(1.0, 0.013 * s))
    # breath vapour bursting around the handkerchief on every cough
    mouth = pr(0, 0.48, 0.55)
    for k, t0 in enumerate(COUGHS):
        breath_puff(c, t, mouth[0] + 60, mouth[1] - 20, t0 + 0.03, scale=170, dirx=0.7, diry=-0.35, alpha=0.32, col_="#e8e0cc",
                    life=1.0, seed=k)
        breath_puff(c, t, mouth[0] - 80, mouth[1] - 10, t0 + 0.05, scale=140, dirx=-0.6, diry=-0.3, alpha=0.25, col_="#e8e0cc",
                    life=0.9, seed=k + 5)
    # hand pressing the bunched handkerchief to the mouth (back of the hand to camera)
    hk = pr(0.0, 0.52, 0.6)
    wr = (hk[0] + s * 0.24, hk[1] + s * 0.5)
    limb(c, (wr[0] + s * 0.55, wr[1] + s * 1.2), (wr[0] + s * 0.05, wr[1] + s * 0.12), s * 0.3, s * 0.24, ALBERT["jacket"],
         True, max(1.0, 0.013 * s))
    c.drawPath(capsule(np.array([wr[0] + s * 0.12, wr[1] + s * 0.22]), np.array([wr[0] + s * 0.02, wr[1] + s * 0.05]), s * 0.2, s * 0.19),
               fill(ALBERT["shirt"]))
    handkerchief(c, hk[0] - s * 0.03, hk[1] + s * 0.02, s * 0.43, t, stain=0.0, open_=0.15, ang=-12 + 8 * cg, seed=3, light=0.95)
    draw_fist(c, wr[0], wr[1], s * 0.62, -112 + 6 * cg, ALBERT, light=0.12)
    # near smog wisps + soot
    fog_layer(c, t, density=0.28 + 0.1 * cg, scale=2.2, wind=(0.1, -0.03), contrast=1.8, ground=1.1, falloff=1.2, floor_d=0.2,
              color="#cbb27a", dark="#7a6440", seed=4.2, res_div=4)
    soot_particles(c, t, n=70, seed=11, wind=(40, -20), size=(2.0, 7.0), alpha=0.45, color="#1e160e")
    return dict(lift=(0.03, 0.025, 0.0), gamma=(1.0, 0.98, 0.9), gain=(1.08, 1.0, 0.82), sat=0.9, contrast=1.1,
                vignette=0.5, grain=0.035, bloom=0.45)


# ====================================================================== S2: the soot on the handkerchief (1.343 - 2.239)
def s2_soot(c, t, u):
    hx, hy, hr = handheld(t, 5, 2.0, 0.2)
    reveal = smoother(clamp((u - 0.08) / 0.38))
    push = 1.0 + 0.06 * smooth(clamp(u / 0.9))
    c.drawPaint(lgrad((0, 0), (0, H), [(0, hexc("#2f2618")), (1, hexc("#1a140d"))]))
    # background: his jacket and chin, far out of focus
    with layer(c, 1.0, blur=30):
        c.drawPath(rrect(-100, 900, 1280, 1300, 200), fill(ALBERT["jacket"]))
        for k in range(3):
            c.drawCircle(600 + hx, 1250 + k * 300, 26, fill(ALBERT["button"], 0.9))
        c.drawPath(ellipse(560 + hx, 260 + hy, 330, 280), fill(hexc("#a8735c"), 0.8))
        c.drawPath(ellipse(560 + hx, 160 + hy, 260, 60), fill(hexc("#3a2414"), 0.9))
        bokeh(c, 160, 420, 110, "#ffc06a", 0.5)
        bokeh(c, 950, 650, 90, "#ffb050", 0.35)
    fog_layer(c, t, density=0.45, scale=1.4, wind=(0.05, -0.02), contrast=1.4, ground=1.0, falloff=0.9, floor_d=0.4,
              color="#bba062", dark="#5e4a2a", seed=2.1, res_div=4, lamps=[(160, 420, 240, 0.8, hexc("#ffc06a"))])
    with xform(c, 540 + hx, 980 + hy, hr, push, push):
        spread = 140 + 250 * reveal
        Lp = (-spread, -170 + 20 * reveal)
        Rp = (spread, -190 + 15 * reveal)
        # sleeves from the bottom corners
        limb(c, (-spread - 520, 900), (Lp[0] - 230, Lp[1] + 160), 130, 105, ALBERT["jacket"], True, 4)
        limb(c, (spread + 520, 900), (Rp[0] + 230, Rp[1] + 160), 130, 105, ALBERT["jacket"], True, 4)
        held_cloth(c, Lp, Rp, t, drop=0.45 + 0.55 * reveal, stain=reveal ** 0.8, seed=3, light=0.93, sag=0.35 - 0.2 * reveal, lw=4)
        draw_fist(c, Lp[0] - 250, Lp[1] + 120, 300, -28, ALBERT, light=0.1)
        draw_fist(c, Rp[0] + 250, Rp[1] + 120, 300, -152, ALBERT, light=0.1)
        # soot flecks falling from the cloth
        for k in range(18):
            ph = (u * 0.9 + k * 0.137) % 1.0
            if reveal > 0.3:
                fx = (k * 97 % 400) - 200 + 20 * math.sin(k + u * 3)
                c.drawCircle(fx, 260 + ph * 700, 3 + (k % 3), fill(hexc("#140e08"), 0.7 * (1 - ph) * reveal))
    fog_layer(c, t, density=0.22, scale=2.4, wind=(0.12, -0.04), contrast=1.8, ground=1.1, falloff=1.2, floor_d=0.25,
              color="#c9b07a", dark="#7a6440", seed=7.7, res_div=4)
    soot_particles(c, t, n=60, seed=12, wind=(30, -10), size=(2.0, 6.0), alpha=0.45, color="#1e160e")
    return dict(lift=(0.03, 0.025, 0.0), gamma=(1.0, 0.98, 0.9), gain=(1.06, 1.0, 0.84), sat=0.88, contrast=1.12,
                vignette=0.55, grain=0.035, bloom=0.4)


# ====================================================================== S3: fear -> pullback reveal (2.239 - 5.373)
S3_F = np.array([350.0, 1301.0])     # Albert's eyes in the final (zoom = 1) framing
BUS_H = 1000.0
BUS_GROUND = 1780.0
HOR = 1382.0
VX = 540.0
FOC = 2154.0


def proj(X, Y, Zd):
    return VX + FOC * X / Zd, HOR - FOC * (Y - 1.7) / Zd


def s3_cam(u):
    p = smoother(clamp((u - 0.22) / 2.75))
    Z0 = 17.5
    Z = math.exp(math.log(Z0) * (1 - p))
    S = (1 - p) * np.array([540.0, 1010.0]) + p * S3_F
    return Cam(Z, S3_F, S), p


def street_facades(c, t, *, X, side, z0, z1, top=17.0, vis=26.0, fogc="#a68b52", stone="#4f483e", lit_p=0.35, seed=0, v=3.0):
    """a wall of soot-blackened stone buildings along the street, projected in perspective; depth-fogged"""
    r = rng(seed)
    fc = hexc(fogc)
    bay = 3.6
    off = (t * v) % bay
    n = int((z1 - z0) / bay) + 2
    for k in range(n - 1, -1, -1):  # far to near
        za = z0 + k * bay - off
        zb = za + bay
        if zb <= 2.5:
            continue
        za = max(za, 2.5)
        m = 1 - math.exp(-max(0, za - 5) / vis)
        base = mix(shade(hexc(stone), 0.85 + 0.3 * _h(k + int(t * v / bay), seed)), fc, m)
        q = [proj(X, 0, za), proj(X, top, za), proj(X, top, zb), proj(X, 0, zb)]
        c.drawPath(poly(q), fill(base))
        # floors: shopfront (lit) + 3 storeys of windows
        idx = k + int((t * v) // bay)
        rr = rng(seed * 1000 + idx)
        for fl in range(4):
            y0, y1 = (0.6, 3.4) if fl == 0 else (4.2 + (fl - 1) * 4.2, 6.6 + (fl - 1) * 4.2)
            lit = rr.random() < (0.7 if fl == 0 else lit_p)
            wa, wb = za + bay * 0.2, za + bay * 0.8
            if wa < 2.5:
                continue
            wq = [proj(X, y0, wa), proj(X, y1, wa), proj(X, y1, wb), proj(X, y0, wb)]
            wc = hexc("#ffb760") if lit else hexc("#15120e")
            c.drawPath(poly(wq), fill(mix(wc, fc, m * (0.55 if lit else 0.9)), 1.0))
        # cornice line
        c.drawLine(*proj(X, top - 0.6, za), *proj(X, top - 0.6, zb), stroke(mix(hexc("#8a8070"), fc, m), max(1, 6 / za * 3)))
    return


def s3_pullback(c, t, u):
    cam, p = s3_cam(u)
    hx, hy, hr = handheld(t, 4 * (1 - p) + 2, 3.0, 0.15)
    cam.S = cam.S + np.array([hx, hy])
    v = 2.6  # bus speed m/s (crawling in the fog)
    smog_top, smog_hor = hexc("#2e2517"), hexc("#a48748")
    # ---------------- far: sky / smog / Elizabeth Tower (k small)
    c.drawPaint(lgrad((0, 0), (0, H), [(0, smog_top), (0.55, smog_hor), (1, hexc("#6d5a36"))]))
    with cam.push(c, 0.1):
        bb = big_ben(c, 860, 760, 700, body=mix(hexc("#2b241b"), smog_hor, 0.45), face_c="#ffd98a", face_glow=0.9, t=t)
        parliament(c, 900, 1300, 820, 110, body=mix(hexc("#2b241b"), smog_hor, 0.6), lit=0.3)
    bbs = cam.pt(bb[0], bb[1], 0.1)
    fog_cam(c, t, cam, 0.1, density=0.62, scale=1.3, wind=(0.05, 0.0), contrast=1.3, ground=0.7, falloff=0.6, floor_d=0.45,
            color="#b89a58", dark="#6a5530", seed=3.3, res_div=3,
            lamps=[(bbs[0], bbs[1], 160 * cam.zl(0.1), 0.7, hexc("#ffcf7a"))])
    # ---------------- mid: street, facades, lamps, pedestrians (k ~0.7)
    km = 0.7
    lamps_scr = []
    with cam.push(c, km):
        # road (wet setts) from the horizon down
        cobbles(c, -600, HOR - 4, 1700, 2600, HOR, VX, wet=0.8, base="#4a4232", t=t, seed=3,
                reflections=[])
        street_facades(c, t, X=-7.5, side=-1, z0=3, z1=130, seed=1, v=v)
        street_facades(c, t, X=8.5, side=1, z0=3, z1=130, seed=2, v=v)
        # pavements
        c.drawPath(poly([proj(-7.5, 0.12, 3), proj(-4.6, 0.12, 3), proj(-4.6, 0.12, 200), proj(-7.5, 0.12, 200)]), fill(hexc("#5b5240")))
        c.drawPath(poly([proj(8.5, 0.12, 3), proj(5.6, 0.12, 3), proj(5.6, 0.12, 200), proj(8.5, 0.12, 200)]), fill(hexc("#5b5240")))
        # lamp posts (both kerbs, 22 m apart), far to near
        items = []
        for side, X in ((-1, -4.9), (1, 5.9)):
            for k in range(8):
                zd = 6 + k * 22 - (t * v + (11 if side > 0 else 0)) % 22
                items.append((zd, "lamp", X, k))
        for k in range(7):  # pedestrians on both pavements, walking
            r = rng(500 + k)
            X = (-6.2 + r.uniform(0, 1.0)) if k % 2 == 0 else (6.8 + r.uniform(0, 1.0))
            zd = 10 + r.uniform(0, 50) - t * v + (t * (1.2 if k % 2 else -1.2))
            zd = 8 + (zd - 8) % 60
            items.append((zd, "ped", X, k))
        items.sort(key=lambda it: -it[0])
        fcol = hexc("#a68b52")
        for zd, kind, X, k in items:
            if zd < 3.0:
                continue
            m = 1 - math.exp(-max(0, zd - 5) / 22.0)
            if kind == "lamp":
                bx, by = proj(X, 0, zd)
                hpx = FOC * 4.4 / zd
                lpos = lamp_post(c, bx, by, hpx, on=1.0, col_=mix(hexc("#16181a"), fcol, m * 0.9), t=t, seed=k)
                lamps_scr.append((zd, cam.pt(lpos[0], lpos[1], km), hpx))
            else:
                bx, by = proj(X, 0, zd)
                hpx = FOC * 1.72 / zd
                coat_figure(c, bx, by, hpx, t, seed=k, walk=0.9, coat=["#2b2a2c", "#3a2f26", "#252a33", "#40372c"][k % 4],
                            hat=["bowler", "headscarf", "trilby", "flatcap"][k % 4], facing=1 if k % 2 else -1,
                            alpha=max(0.0, 1 - m * 1.05), sil=True, light=0.6)
    # headlights of an oncoming car passing on the right
    car_z = 30 - (u - 1.0) * 9.0
    beams = []
    car_l = []
    if 8 < car_z < 40:
        hl = cam.pt(*proj(3.2, 0.75, car_z), km)
        hl2 = cam.pt(*proj(1.9, 0.75, car_z), km)
        beams = [(hl[0], hl[1], math.atan2(hl[1] - cam.pt(VX, HOR, km)[1], hl[0] - cam.pt(VX, HOR, km)[0]), 900 * cam.zl(km) / car_z * 8,
                  hexc("#fff0c0"), 0.35)]
        car_l = [(hl[0], hl[1], 120 * 10 / car_z, 1.2, hexc("#fff3cc")), (hl2[0], hl2[1], 120 * 10 / car_z, 1.0, hexc("#fff3cc"))]
    lamps_scr.sort(key=lambda a: a[0])
    fl = [(p_[0], p_[1], max(60, 1.1 * hp) * cam.zl(km), 1.0, hexc("#ffc56a")) for (_, p_, hp) in lamps_scr[:5]]
    fog_cam(c, t, cam, km, density=0.55, scale=1.0, wind=(0.08, -0.01), contrast=1.5, ground=0.75, falloff=0.5,
            floor_d=0.35, color="#b39652", dark="#5e4a29", seed=5.1, res_div=3, lamps=fl + car_l, beams=beams)
    soot_particles(c, t, n=60, seed=21, wind=(20, -4), size=(0.8, 2.2), alpha=0.35, color="#2a2016")
    # ---------------- subject: the bus and Albert (k = 1)
    sway = 0.35 * math.sin(t * 2.3) + 0.2 * math.sin(t * 3.7)
    z1 = cam.zl(1.0)
    with cam.push(c, 1.0):
        c.save()
        c.rotate(sway, 540, BUS_GROUND)
        geo = rt_bus_rear(c, 540, BUS_GROUND, BUS_H, t, lw=2.2 / z1, interior=1.0, route="11", dirt=0.5)
        # exhaust smoke from the offside rear, rolling back toward us
        smoke_plume(c, t, 540 + 0.26 * geo["w"], BUS_GROUND - 18, rate=9, life=2.2, rise=-14, spread=10, grow=180, r0=14,
                    wind=(55, 30), color="#3b342a", color2="#8a7a5a", alpha=0.5, seed=8, turb=30)
        # Albert on the platform holding the pole
        fear = smooth(clamp(u / 0.45))
        dart = 0.35 * math.sin(clamp((u - 0.3) / 0.8) * 7.0) * (1 - clamp((u - 1.2) / 0.5))
        blink = max(pulse(u, 1.15, 0.04, 0.12), pulse(u, 2.4, 0.04, 0.12))
        breath = 0.5 + 0.5 * math.sin(t * 5.2)
        e = E(lid=0.3 * (1 - fear), brow_up=0.9 * fear, brow_sad=0.6 + 0.3 * fear, brow_in=0.2 * fear, mouth_open=0.12 + 0.18 * fear + 0.05 * breath,
              irritation=0.65, tears=0.4, eye_x=dart, eye_y=-0.35 * fear, blink=blink, nostril=0.4 + 0.3 * breath)
        ex, ey = S3_F
        sh = 30.0
        hold = (geo["pole_x"], ey + sh * 1.0)
        lt = lightd(key="#ffcf8a", key_dir=(-0.4, -0.7), rim="#ffb862", rim_a=0.85, amb=0.95)
        conductor_full(c, ex, ey, sh, t, e, yaw=-0.12 + 0.12 * dart, pitch=-0.05 * fear, light=lt, breath=breath, hold=hold,
                       rim_a=0.8, lean=-1.5)
        # his breath vapour
        breath_puff(c, t, ex + 8, ey + 18, math.floor(t / 0.9) * 0.9, scale=26, dirx=0.5, diry=-0.4, alpha=0.3, col_="#d8ccb0",
                    life=1.2, seed=int(t / 0.9))
        c.restore()
    tails = [cam.pt(x_, y_, 1.0) for (x_, y_) in geo["tail"]]
    pl = cam.pt(*geo["plat_lamp"], 1.0)
    # ---------------- near smog curling around the bus (k=1.3: between camera and bus)
    fog_cam(c, t, cam, 1.25, density=0.32, scale=1.5, wind=(0.1, -0.02), contrast=2.0, ground=1.0, falloff=0.7, floor_d=0.12,
            color="#c2a868", dark="#6b5634", seed=8.8, res_div=3,
            lamps=[(tails[0][0], tails[0][1], 70 * z1, 0.9, hexc("#ff4a2a")), (tails[1][0], tails[1][1], 70 * z1, 0.9, hexc("#ff4a2a")),
                   (pl[0], pl[1], 160 * z1, 0.5, hexc("#ffc070"))])
    soot_particles(c, t, n=45, seed=22, wind=(35, -12), size=(1.5, 5.0), alpha=0.4, color="#1e160e")
    # colour grade drifts from the warm close-up to the full yellow-brown smog of the reveal
    return dict(lift=(0.035, 0.03, 0.0), gamma=(1.0, 0.97, 0.88), gain=(1.08, 1.0, 0.8), sat=0.85 - 0.05 * p, contrast=1.1,
                vignette=0.45, grain=0.035, bloom=0.5)
