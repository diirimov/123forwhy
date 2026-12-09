"""Shared shot-building helpers: set cache, shot registry, placement of characters in projected sets."""
import math
import numpy as np
import skia
import engine as E
import characters as C
import sets as S
import sets2 as S2
import fx as F
from engine import W, H, paint, linear, radial, poly, smooth, ellipse, mixc, shade, clamp, ease, ease_out, ease_in, lerp, vnoise1, tremor

BUILD = {
    "street_cat": lambda: S.build_street("dawn", cam_h=0.3, vpy=H * 0.58, seed=3),
    "street_dawn": lambda: S.build_street("dawn", cam_h=1.45, seed=5),
    "street_dawn2": lambda: S.build_street("dawn", cam_h=1.25, seed=8, cam_x=0.5),
    "street_sick": lambda: S.build_street("sick", cam_h=1.6, seed=13, lanterns_lit=False),
    "street_gray": lambda: S.build_street("gray", cam_h=1.4, seed=17, lanterns_lit=False, debris=True),
    "bay_dawn": lambda: S2.build_bay("dawn"),
    "bay_gray": lambda: S2.build_bay("gray", seed=12),
    "dock_dawn": lambda: S2.build_dock("dawn"),
    "dock_low": lambda: S2.build_dock("dawn", seed=22, cam_h=0.45, vpy=H * 0.56),
    "dock_sick": lambda: S2.build_dock("sick", seed=23),
    "basket": lambda: S2.build_basket("dawn"),
    "alley": lambda: S2.build_alley("dawn"),
    "interior": lambda: S2.build_interior("dawn"),
    "clinic": lambda: S2.build_clinic("sick"),
    "exam": lambda: S2.build_exam("sick"),
    "under": lambda: S2.build_underwater("sick"),
    "under_pipe": lambda: S2.build_underwater("sick", pipe=True),
    "factory": lambda: S2.build_factory("toxic"),
    "shore": lambda: S2.build_shore("gray"),
}
_SETS = {}


def get(key):
    if key not in _SETS:
        _SETS[key] = S.cached(key, BUILD[key])
    return _SETS[key]


# --------------------------------------------------------------------------- #
SHOTS = []


class Ctx:
    def __init__(self, c, t, lt, dur, frame):
        self.c, self.t, self.lt, self.dur, self.frame = c, t, lt, dur, frame
        self.u = clamp(lt / dur)


def shot(b0, b1, grade, name, t0=None, t1=None):
    def deco(fn):
        SHOTS.append(dict(t0=F.bar_t(b0) if t0 is None else t0, t1=F.bar_t(b1) if t1 is None else t1,
                          grade=grade, name=name, fn=fn))
        return fn
    return deco


def find_shot(t):
    for s in SHOTS:
        if s["t0"] - 1e-9 <= t < s["t1"] - 1e-9:
            return s
    return SHOTS[-1]


# --------------------------------------------------------------------------- #
def layers(c, st, cam, only=None, skip=(), alpha=1.0, blur=0.0):
    for n, d, img in st.layers:
        if (only is not None and n not in only) or n in skip:
            continue
        if blur:
            c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(blur, blur)))
            E.draw_layer(c, cam, img, d, alpha)
            c.restore()
        else:
            E.draw_layer(c, cam, img, d, alpha)


def depth_of(st, name):
    return st.layer(name)[0]


def proj(st):
    return E.Proj(*st.meta["proj"])


def punch(lt, amt=0.035, tau=0.22):
    """Zoom settle at the start of a shot: cuts land on the beat with a push."""
    return 1.0 + amt * math.exp(-lt / tau)


def hit_shake(t, kind="odaiko", amp=10.0, decay=0.09, seed=0):
    a = F.acc(t, kind, decay) * amp
    return (a * vnoise1(t * 9, seed, 3.0), a * vnoise1(t * 9, seed + 7, 3.0))


def handheld(t, amp=4.0, seed=0):
    return (amp * vnoise1(t, seed, 0.7), amp * vnoise1(t, seed + 3, 0.6))


def addv(a, b):
    return (a[0] + b[0], a[1] + b[1])


def shader(pal, fogt=0.0, light=(-0.6, -0.8), key=None, rim=None, rim_a=0.55, shade_a=0.5, fog=None):
    p = S.PAL[pal]
    return C.Shader(light=light, key=key or p["key"], shadow=p["shadow"], rim=rim or p["glow"], fog=fog or p["fog"],
                    fogt=fogt, rim_a=rim_a, shade_a=shade_a)


def ground_shadow(c, x, y, rx, a=0.35):
    c.drawPath(ellipse(x, y, rx, rx * 0.22), paint("#000000", a, blur=rx * 0.25))


def human_at(c, cam, pr, dep, X, Z, hum, pose=None, sh=None, height=1.62, flip=False, detail=True, Y=0.0, rot=0.0,
             shadow=True, pivot=None):
    cam.push(c, dep)
    x, y = pr(X, Y, Z)
    s = pr.scale(Z) * height
    if shadow:
        ground_shadow(c, x, y, s * 0.13)
    if rot:
        c.save(); px, py = pivot or (x, y); c.translate(px, py); c.rotate(math.degrees(rot)); c.translate(-px, -py)
    j = C.draw_human(c, x, y, s, hum, pose, sh, detail, flip)
    if rot:
        c.restore()
    cam.pop(c)
    return j


def cat_at(c, cam, pr, dep, X, Z, coat, pose=None, sh=None, facing=1, length=0.46, seed=0, eyeshine=0.0, shadow=True, Y=0.0):
    cam.push(c, dep)
    x, y = pr(X, Y, Z)
    s = pr.scale(Z) * length
    if shadow:
        ground_shadow(c, x, y, s * 0.55, 0.4)
    C.draw_cat(c, x, y, s, coat, pose, sh, facing, seed, eyeshine)
    cam.pop(c)
    return x, y, s


def blurred(c, sigma, fn):
    c.saveLayer(None, skia.Paint(ImageFilter=skia.ImageFilters.Blur(sigma, sigma)))
    fn()
    c.restore()


def merge(*ds):
    out = {}
    for d in ds:
        out.update(d)
    return out


def cat_spin(t, lt, seed=0, speed=1.6, R=0.22, sev=1.0, acc_=0.0):
    """Circling on the spot: orbit offset (dX,dZ) + pose. Irregular angular speed, hind legs giving way."""
    ang = speed * lt * 2 * math.pi + 0.9 * math.sin(lt * 1.7 + seed) + seed
    ang += 0.35 * vnoise1(t, seed + 30, 1.2)
    dX, dZ = R * math.cos(ang), R * math.sin(ang) * 0.8
    vx = -math.sin(ang)
    vz = math.cos(ang)
    pose = C.cat_walk(t, 1.2 * speed, seed, ataxia=sev, acc=acc_)
    pose["spin"] = math.atan2(vz, vx) * 0.5 + (0 if vx >= 0 else math.pi)
    pose["spin"] = math.acos(clamp(vx, -1, 1))
    pose["roll"] = 0.15 * sev * vnoise1(t, seed + 40, 2)
    pose["crouch"] = pose.get("crouch", 0) + 0.06 * sev * max(0, vnoise1(t, seed + 41, 0.9))
    pose["pitch"] = pose.get("pitch", 0) + 0.12 * sev * vnoise1(t, seed + 42, 1.1) - 0.18 * acc_ * sev
    pose["mouth"] = 0.35 * sev * max(0, vnoise1(t, seed + 43, 0.7))
    return dX, dZ, pose


def extras(c, cam, pr, dep, t, people, sh):
    """Background villagers: list of (kind, seed, X, Z, mode, dir)."""
    out = []
    for kind, seed, X, Z, mode, d in people:
        hum = C.Human(kind, seed)
        if mode == "walk":
            Xn = X + d * 0.9 * t
            pose = C.walk_pose(t, 1.0, seed)
            pose["blink"] = C.blink(t, seed)
            out.append(human_at(c, cam, pr, dep, Xn, Z, hum, pose, sh, flip=d < 0, detail=Z < 12))
        else:
            pose = C.idle_pose(t, seed)
            if isinstance(mode, dict):
                pose.update(mode)
            out.append(human_at(c, cam, pr, dep, X, Z, hum, pose, sh, detail=Z < 12))
    return out


def chimney_smoke(c, cam, st, t, layer="far", color="#8a8c86", scale=1.0, alpha=0.5, n=22, wind=(0.8, -1.0)):
    tops = st.meta.get("chimneys") or []
    d = depth_of(st, layer)
    cam.push(c, d)
    for i, (x, y) in enumerate(tops):
        F.smoke(c, t + i * 1.7, x, y, scale, color, n, seed=i * 13 + 5, wind=wind, alpha=alpha)
    cam.pop(c)


def lantern_glow(c, cam, dep, x, y, r, color="#ffb35a", a=0.35, t=0.0, seed=0):
    fl = 0.85 + 0.15 * vnoise1(t * 3, seed, 4)
    cam.push(c, dep)
    c.drawCircle(x, y, r, paint(shader=radial((x, y), r, [color, color], None, [a * fl, 0.0]), blend="Screen"))
    cam.pop(c)


def light_wash(c, color, a, p0=(0, 0), p1=(W, H), blend="Screen"):
    c.drawRect(skia.Rect.MakeWH(W, H), paint(shader=linear(p0, p1, [color, color], None, [a, 0.0]), blend=blend))


def letterbox_dark(c, a):
    if a > 0:
        c.drawRect(skia.Rect.MakeWH(W, H), paint("#000000", a))


def collapsed(t, seed=0, twitch=1.0, acc_=0.0, f=1.0):
    """A cat down on the ground: legs splayed and stiff, head on the boards, small involuntary spasms."""
    p = C.cat_pose()
    p.update(crouch=0.32 * f, legs=tuple(v * f + twitch * 0.14 * tremor(t, 1, seed + i, 9 + i) for i, v in enumerate((1.4, 1.2, -1.3, -1.4))),
             knees=tuple(twitch * 0.12 * tremor(t, 1, seed + 10 + i, 11) for i in range(4)),
             head=(0.08 * f, 0.3 * f - 0.08 * acc_), head_rot=0.4 * f + 0.15 * twitch * tremor(t, 1, seed + 20, 6) - 0.35 * acc_,
             tail=(2.2 * f + 0.6 * (1 - f), -0.3 + 0.2 * twitch * vnoise1(t, seed + 30, 2)), mouth=0.5 * f, ears=0.8, pupil=1.0)
    return p
