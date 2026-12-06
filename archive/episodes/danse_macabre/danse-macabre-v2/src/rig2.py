"""V2 rig: front/three-quarter 2D body with yaw, two-bone IK with planted feet, walk cycles,
and distinct per-character dance styles (anticipation, follow-through, overlapping action)."""
import math
from core import *
from core import _hash

# ------------------------------------------------------------------ proportions (~7 heads, feet at y=0, head top ~ -1000)
BODY = dict(thigh=232, shin=228, ankle=42, torso=318, neck=30, head=150, shw=96, hipw=50, uarm=172, farm=150,
            hand=72, chest=1.0, belly=0.0, foot=1.0)


def body(**kw):
    d = dict(BODY)
    d.update(kw)
    return d


KEYS = ['px', 'py', 'lean', 'bend', 'twist', 'hip', 'yaw', 'head', 'hturn', 'nod', 'jaw', 'shL', 'shR',
        'hLx', 'hLy', 'hRx', 'hRy', 'fLx', 'fLl', 'fLa', 'fRx', 'fRl', 'fRa', 'curl', 'elbL', 'elbR', 'lookx', 'looky']
NEUTRAL = dict(px=0.0, py=8.0, lean=0.0, bend=0.0, twist=0.0, hip=0.0, yaw=0.0, head=0.0, hturn=0.0, nod=0.0,
               jaw=0.0, shL=0.0, shR=0.0, hLx=-28.0, hLy=305.0, hRx=28.0, hRy=305.0, fLx=-72.0, fLl=0.0, fLa=0.0,
               fRx=72.0, fRl=0.0, fRa=0.0, curl=0.35, elbL=0.4, elbR=0.4, lookx=0.0, looky=0.0)


def P_(**kw):
    d = dict(NEUTRAL)
    d.update(kw)
    return d


def ik2(a, t, l1, l2, bend):
    dx, dy = t[0] - a[0], t[1] - a[1]
    d = math.hypot(dx, dy)
    d = min(max(d, abs(l1 - l2) + 1e-3), l1 + l2 - 1e-3)
    base = math.atan2(dy, dx)
    A = math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1))
    j = (a[0] + l1 * math.cos(base + bend * A), a[1] + l1 * math.sin(base + bend * A))
    e = (a[0] + d * math.cos(base), a[1] + d * math.sin(base))
    return j, e


def solve(p, b):
    """joint positions (local coords, ground at y=0). yaw squashes widths; 'far' side = sign(yaw)."""
    yaw = clamp(p['yaw'], -0.95, 0.95)
    kw = 1 - 0.42 * abs(yaw)
    leg = b['thigh'] + b['shin'] + b['ankle']
    pel = (p['px'], -leg + p['py'])
    ha = p['hip']
    hipL = add(pel, rot((-b['hipw'] * kw + yaw * 10, 0), ha))
    hipR = add(pel, rot((b['hipw'] * kw + yaw * 10, 0), ha))
    lean = p['lean']
    tw = p['twist']
    chest = add(pel, rot((tw * 10 + yaw * 14, -b['torso'] * 0.62), lean))
    neck = add(chest, rot((tw * 8 + yaw * 10, -b['torso'] * 0.38), lean + p['bend']))
    sw = b['shw'] * kw
    shL = add(neck, rot((-sw * (1 - 0.16 * tw), 22 - p['shL']), lean + p['bend']))
    shR = add(neck, rot((sw * (1 + 0.16 * tw), 22 - p['shR']), lean + p['bend']))
    hang = lean + p['bend'] + p['head']
    headc = add(neck, rot((yaw * 8, -b['neck'] - b['head'] * 0.46 + p['nod']), lean * 0.5 + p['head'] * 0.4))
    J = dict(pel=pel, hipL=hipL, hipR=hipR, chest=chest, neck=neck, shL=shL, shR=shR, headc=headc, hang=hang,
             yaw=yaw, kw=kw)
    for s, sg in (('L', -1), ('R', 1)):
        hip = J['hip' + s]
        at = (p['f%sx' % s], -b['ankle'] - p['f%sl' % s])
        k1, ank = ik2(hip, at, b['thigh'], b['shin'], 1)
        k2, _ = ik2(hip, at, b['thigh'], b['shin'], -1)
        # knees point outward (front view) / forward when in profile
        knee = k1 if (k1[0] - k2[0]) * (sg if abs(yaw) < 0.5 else math.copysign(1, yaw)) > 0 else k2
        J['knee' + s], J['ank' + s] = knee, ank
        fdir = sg * (1 - abs(yaw)) * 0.75 + yaw * 0.9
        J['toe' + s] = add(ank, rot((fdir * 70 * b['foot'], 30), p['f%sa' % s] * sg))
        sh = J['sh' + s]
        ht = (sh[0] + p['h%sx' % s], sh[1] + p['h%sy' % s])
        e1, wr = ik2(sh, ht, b['uarm'], b['farm'], 1)
        e2, _ = ik2(sh, ht, b['uarm'], b['farm'], -1)
        sc = (e1[0] - e2[0]) * sg + p['elb' + s] * (e1[1] - e2[1])
        J['elb' + s] = e1 if sc > 0 else e2
        J['wr' + s] = wr
        J['ha' + s] = ang(J['elb' + s], wr)
    return J


# ------------------------------------------------------------------ keyframed styles
class Style:
    def __init__(self, keys, snap=0.55, antic=0.45, settle=0.16, bounce=22, bounce_ph=0.0, head_lag=0.07,
                 arm_lag=0.05, half=False, amp=1.0, foot_arc=70, swing=0.0):
        self.keys = [P_(**k) for k in keys]
        self.snap, self.antic, self.settle = snap, antic, settle
        self.bounce, self.bounce_ph = bounce, bounce_ph
        self.head_lag, self.arm_lag, self.half = head_lag, arm_lag, half
        self.amp, self.foot_arc = amp, foot_arc

    def raw(self, b):
        n = len(self.keys)
        rate = 0.5 if self.half else 1.0
        bb = b * rate
        k = math.floor(bb)
        u = bb - k
        prv, cur, nxt = self.keys[(k - 1) % n], self.keys[k % n], self.keys[(k + 1) % n]
        s = clamp((u - self.snap) / (1 - self.snap))
        kk = self.antic
        e = s * s * ((kk + 1) * s - kk)
        out = {}
        for key in KEYS:
            v0, v1 = cur[key], nxt[key]
            v = v0 + (v1 - v0) * e
            if u < self.snap:
                v += (v0 - prv[key]) * self.settle * math.sin(u / 0.22 * math.pi) * math.exp(-u / 0.16)
            out[key] = v
        for f in ('L', 'R'):
            dx = abs(nxt['f%sx' % f] - cur['f%sx' % f])
            if dx > 8 and 0 < s < 1:
                out['f%sl' % f] += min(self.foot_arc, dx * 0.8) * math.sin(math.pi * s)
        return out

    def pose(self, t, delay=0.0, energy=1.0, groove=1.0):
        b = beat(t) - delay
        core_ = self.raw(b)
        hp = self.raw(b - self.head_lag)
        ap = self.raw(b - self.arm_lag)
        out = {}
        for key in KEYS:
            v = core_[key]
            if key in ('head', 'hturn', 'nod', 'jaw', 'lookx', 'looky'):
                v = hp[key]
            elif key[:2] in ('hL', 'hR'):
                v = ap[key]
            n0 = NEUTRAL[key]
            out[key] = n0 + (v - n0) * self.amp * energy
        ph = ((b + self.bounce_ph) % 1.0)
        bnc = math.exp(-ph / 0.17) - 0.25
        out['py'] += self.bounce * bnc * groove * energy
        out['nod'] += -9 * math.exp(-max(0, ph - 0.07) / 0.2) * groove * energy
        return out


def mirror(k):
    sw = {'fLx': 'fRx', 'fRx': 'fLx', 'fLl': 'fRl', 'fRl': 'fLl', 'fLa': 'fRa', 'fRa': 'fLa', 'hLx': 'hRx',
          'hRx': 'hLx', 'hLy': 'hRy', 'hRy': 'hLy', 'shL': 'shR', 'shR': 'shL', 'elbL': 'elbR', 'elbR': 'elbL'}
    m = {}
    for a, v in k.items():
        if a in ('fLx', 'fRx', 'hLx', 'hRx', 'px', 'lean', 'twist', 'head', 'hturn', 'hip', 'yaw', 'lookx', 'bend'):
            v = -v
        m[sw.get(a, a)] = v
    return m


# --- skeleton crowd signature routine (8 beats)
MACABRE = [
    dict(fLx=-140, fRx=140, py=62, head=0.2, shR=34, hLx=-140, hLy=120, hRx=140, hRy=-60, jaw=0.3, lean=0.06, curl=0.8,
         hip=0.08, yaw=0.15),
    dict(fLx=-140, fRx=140, py=62, head=-0.2, shL=34, hLx=-140, hLy=-60, hRx=140, hRy=120, jaw=0.0, lean=-0.06,
         curl=0.8, hip=-0.08, yaw=-0.15),
    dict(fLx=-200, fRx=200, py=140, shL=16, shR=16, hLx=-165, hLy=-205, hRx=165, hRy=-205, jaw=0.65, curl=0.1),
    dict(fLx=-60, fRx=200, fRl=165, fRa=0.4, py=22, lean=-0.2, head=-0.28, hLx=-160, hLy=-180, hRx=120, hRy=80,
         jaw=0.2, hip=0.15, yaw=0.3),
    dict(fLx=-115, fRx=115, py=74, px=-42, twist=-1, lean=-0.1, head=-0.22, hturn=-0.5, shL=28, hLx=-55, hLy=140,
         hRx=-180, hRy=40, yaw=-0.45),
    dict(fLx=-115, fRx=115, py=74, px=42, twist=1, lean=0.1, head=0.22, hturn=0.5, shR=28, hLx=180, hLy=40, hRx=55,
         hRy=140, jaw=0.35, yaw=0.45),
    dict(fLx=-105, fLl=90, fRx=105, fRl=90, py=-100, hLx=-215, hLy=-65, hRx=215, hRy=-65, jaw=0.85, fLa=-0.3,
         fRa=-0.3, curl=0.0),
    dict(fLx=-165, fRx=165, py=112, head=0.36, hLx=-28, hLy=262, hRx=28, hRy=262, lean=0.08, curl=0.6, elbL=-2,
         elbR=-2),
]
# --- Death: elegant, long, flowing (used when NOT fiddling)
DEATH_DANCE = [
    dict(fLx=-60, fRx=210, fRl=10, fRa=0.9, py=60, lean=-0.18, hip=0.18, yaw=0.35, head=-0.25, hLx=-220, hLy=-120,
         hRx=200, hRy=60, curl=0.1, jaw=0.2),
    dict(fLx=-150, fRx=150, py=110, lean=0.0, yaw=0.0, head=0.15, hLx=-160, hLy=-230, hRx=160, hRy=-230, curl=0.0,
         jaw=0.5),
    dict(fLx=-210, fLl=10, fLa=0.9, fRx=60, py=60, lean=0.18, hip=-0.18, yaw=-0.35, head=0.25, hLx=-200, hLy=60,
         hRx=220, hRy=-120, curl=0.1),
    dict(fLx=-30, fRx=30, fRl=150, fRa=0.6, py=-20, lean=0.0, yaw=0.9, head=-0.1, hLx=-120, hLy=-260, hRx=80,
         hRy=-240, curl=0.0, jaw=0.7),
]
FIDDLER = [
    dict(fLx=-70, fRx=110, py=40, lean=0.05, head=0.12, yaw=0.15, hip=0.1),
    dict(fLx=-110, fRx=70, py=22, lean=-0.03, head=-0.05, yaw=-0.1, hip=-0.1),
    dict(fLx=-60, fRx=130, fRl=60, fRa=0.5, py=50, lean=0.1, head=0.2, yaw=0.25, hip=0.15),
    dict(fLx=-125, fRx=80, py=26, lean=-0.06, head=-0.1, yaw=-0.15, hip=-0.12),
    dict(fLx=-150, fRx=60, fLl=0, py=70, lean=-0.12, head=-0.2, yaw=-0.3, hip=-0.18),
    dict(fLx=-80, fRx=80, py=30, head=0.1),
    dict(fLx=-40, fRx=40, fLl=100, fLa=0.8, py=0, head=0.25, yaw=0.4, lean=0.12),
    dict(fLx=-100, fRx=100, py=55, head=-0.15, yaw=-0.1),
]
# --- King: reluctant, awkward (stiff, small, late, arms half-raised)
KING = [
    dict(fLx=-80, fRx=100, py=30, hLx=-110, hLy=90, hRx=90, hRy=140, lean=-0.06, head=-0.15, lookx=0.8, curl=0.7),
    dict(fLx=-100, fRx=80, py=40, hLx=-90, hLy=140, hRx=110, hRy=90, lean=0.06, head=0.1, lookx=-0.6, curl=0.7),
    dict(fLx=-80, fRx=110, fRl=30, py=25, hLx=-130, hLy=30, hRx=60, hRy=170, lean=-0.1, head=-0.2, lookx=0.9),
    dict(fLx=-95, fRx=95, py=55, hLx=-70, hLy=200, hRx=70, hRy=200, lean=0.0, head=0.05, lookx=0.0, jaw=0.2),
]
# --- Knight: heavy armoured stomps (half time)
KNIGHT = [
    dict(fLx=-120, fRx=120, py=95, lean=0.0, hLx=-130, hLy=210, hRx=130, hRy=210, head=0.05, shL=-8, shR=-8),
    dict(fLx=-120, fRx=130, fRl=120, fRa=0.2, py=45, lean=-0.12, hLx=-160, hLy=120, hRx=100, hRy=240, head=-0.1,
         yaw=0.2),
    dict(fLx=-130, fRx=130, py=105, lean=0.05, hLx=-130, hLy=220, hRx=130, hRy=200, head=0.08),
    dict(fLx=-130, fLl=120, fLa=0.2, fRx=120, py=45, lean=0.12, hLx=-100, hLy=240, hRx=160, hRy=120, head=0.1,
         yaw=-0.2),
]
# --- Merchant: frantic, clutching purse, quick hops on 8ths, head darting
MERCHANT = [
    dict(fLx=-70, fRx=70, py=50, hLx=60, hLy=170, hRx=-60, hRy=170, head=0.2, lookx=1, curl=0.9, elbL=-1, elbR=-1),
    dict(fLx=-60, fLl=40, fRx=70, py=20, hLx=60, hLy=160, hRx=-60, hRy=160, head=-0.2, lookx=-1, curl=0.9, elbL=-1,
         elbR=-1),
    dict(fLx=-70, fRx=70, py=50, hLx=60, hLy=170, hRx=-60, hRy=170, head=0.15, lookx=0.5, curl=0.9, elbL=-1, elbR=-1,
         yaw=0.3),
    dict(fLx=-70, fRx=60, fRl=40, py=20, hLx=60, hLy=160, hRx=-60, hRy=160, head=-0.25, lookx=-1, curl=0.9,
         elbL=-1, elbR=-1, yaw=-0.3),
]
# --- Priest: hesitant, hands together in prayer, flinching
PRIEST = [
    dict(fLx=-60, fRx=60, py=20, hLx=60, hLy=120, hRx=-60, hRy=120, head=-0.12, lean=0.05, curl=0.1, elbL=-1, elbR=-1),
    dict(fLx=-75, fRx=60, py=35, hLx=60, hLy=110, hRx=-60, hRy=110, head=0.08, lean=-0.04, curl=0.1, elbL=-1,
         elbR=-1, yaw=0.15),
    dict(fLx=-60, fRx=75, py=20, hLx=50, hLy=130, hRx=-50, hRy=130, head=-0.18, lean=0.08, curl=0.1, elbL=-1,
         elbR=-1, lookx=0.8),
    dict(fLx=-70, fRx=70, py=45, hLx=60, hLy=110, hRx=-60, hRy=110, head=0.12, lean=-0.06, curl=0.1, elbL=-1,
         elbR=-1, yaw=-0.15),
]
# --- Peasants: energetic folk dance - high knees, heel-toe, arms swinging
FOLK = [
    dict(fLx=-90, fRx=60, fRl=190, fRa=-0.3, py=-10, hLx=-150, hLy=-150, hRx=120, hRy=120, head=0.15, jaw=0.4,
         lean=0.08, curl=0.2),
    dict(fLx=-80, fRx=80, py=90, hLx=-60, hLy=230, hRx=60, hRy=230, head=0.0, jaw=0.0),
    dict(fLx=-60, fLl=190, fLa=-0.3, fRx=90, py=-10, hLx=-120, hLy=120, hRx=150, hRy=-150, head=-0.15, jaw=0.4,
         lean=-0.08, curl=0.2),
    dict(fLx=-80, fRx=80, py=90, hLx=-60, hLy=230, hRx=60, hRy=230, head=0.0),
    dict(fLx=-160, fRx=140, fRl=20, fRa=1.0, py=60, hLx=-60, hLy=-240, hRx=40, hRy=-250, head=0.2, jaw=0.6,
         yaw=0.3, curl=0.0),
    dict(fLx=-140, fLl=20, fLa=1.0, fRx=160, py=60, hLx=-40, hLy=-250, hRx=60, hRy=-240, head=-0.2, jaw=0.6,
         yaw=-0.3, curl=0.0),
    dict(fLx=-100, fLl=80, fRx=100, fRl=80, py=-90, hLx=-210, hLy=-120, hRx=210, hRy=-120, jaw=0.8, curl=0.0),
    dict(fLx=-110, fRx=110, py=110, hLx=-30, hLy=250, hRx=30, hRy=250, head=0.25, elbL=-2, elbR=-2),
]
# --- Grand climax: synchronized group phrase (16 beats, bigger, cleaner silhouettes)
GRAND = MACABRE + [
    dict(fLx=-160, fRx=160, py=120, hLx=-220, hLy=-40, hRx=220, hRy=-40, jaw=0.6, curl=0.0),
    dict(fLx=-60, fRx=60, fRl=170, fRa=0.4, py=10, lean=-0.15, hLx=-200, hLy=-200, hRx=100, hRy=160, head=-0.25,
         yaw=0.4),
    dict(fLx=-160, fRx=160, py=120, hLx=-220, hLy=-40, hRx=220, hRy=-40, jaw=0.6, curl=0.0),
    dict(fLx=-60, fLl=170, fLa=0.4, fRx=60, py=10, lean=0.15, hLx=-100, hLy=160, hRx=200, hRy=-200, head=0.25,
         yaw=-0.4),
    dict(fLx=-130, fRx=130, py=70, twist=1, px=40, hLx=-60, hLy=-250, hRx=60, hRy=-250, head=0.3, yaw=0.6, jaw=0.4),
    dict(fLx=-130, fRx=130, py=70, twist=-1, px=-40, hLx=-60, hLy=-250, hRx=60, hRy=-250, head=-0.3, yaw=-0.6),
    dict(fLx=-100, fLl=110, fRx=100, fRl=110, py=-120, hLx=-200, hLy=-220, hRx=200, hRy=-220, jaw=0.9, curl=0.0),
    dict(fLx=-200, fRx=200, py=160, hLx=-150, hLy=60, hRx=150, hRy=60, head=0.0, jaw=0.2, curl=1.0),
]

STYLES = {
    'macabre': Style(MACABRE + [mirror(k) for k in MACABRE]),
    'death': Style(DEATH_DANCE + [mirror(k) for k in DEATH_DANCE], snap=0.35, antic=0.15, settle=0.08, bounce=10,
                   head_lag=0.12, arm_lag=0.1, foot_arc=40),
    'fiddler': Style(FIDDLER, snap=0.4, antic=0.2, settle=0.1, bounce=16, head_lag=0.1),
    'king': Style(KING, snap=0.62, antic=0.1, settle=0.05, bounce=9, head_lag=0.18, arm_lag=0.14, foot_arc=35),
    'knight': Style(KNIGHT, snap=0.7, antic=0.6, settle=0.25, bounce=34, half=False, head_lag=0.04, arm_lag=0.1,
                    foot_arc=110),
    'merchant': Style(MERCHANT, snap=0.45, antic=0.2, settle=0.2, bounce=16, bounce_ph=0.5, head_lag=0.03,
                      arm_lag=0.0, foot_arc=40),
    'priest': Style(PRIEST, snap=0.6, antic=0.05, settle=0.05, bounce=6, head_lag=0.2, arm_lag=0.2, foot_arc=25),
    'folk': Style(FOLK, snap=0.5, antic=0.5, settle=0.2, bounce=26, head_lag=0.06, arm_lag=0.07, foot_arc=60),
    'grand': Style(GRAND + [mirror(k) for k in GRAND]),
}


def dance(style, t, delay=0.0, energy=1.0, groove=1.0):
    return STYLES[style].pose(t, delay, energy, groove)


def blend(a, b, u):
    return {k: lerp(a[k], b[k], u) for k in KEYS}


# ------------------------------------------------------------------ walk cycle (world-planted feet)
def walk(dist, stride=150.0, lift=55.0, sway=1.0, yaw=0.0, arms=1.0, bounce=18.0, heavy=0.0):
    """pose for a character that has travelled `dist` (world units, signed) along x.
    Feet stay planted in world space while the root advances (no sliding)."""
    ph = dist / stride  # one step per stride
    p = P_(yaw=yaw)
    for s, off in (('L', 0.0), ('R', 0.5)):
        q = (ph + off) % 1.0
        # stance (0..0.6): foot fixed in world; swing (0.6..1): foot moves 2 strides forward
        cyc = math.floor(ph + off)
        if q < 0.6:
            fw = (cyc) * stride - (q / 0.6) * 0  # planted
            wx = cyc * stride
            lift_ = 0.0
        else:
            u = (q - 0.6) / 0.4
            wx = lerp(cyc * stride, (cyc + 1) * stride, smooth(u))
            lift_ = lift * math.sin(u * math.pi)
        local = wx - dist + stride * 0.25
        lateral = (-1 if s == 'L' else 1) * 58 * (1 - abs(yaw) * 0.6)
        p['f%sx' % s] = lateral + local * (0.25 + 0.75 * abs(yaw)) * (1 if True else 1)
        p['f%sl' % s] = lift_
        p['f%sa' % s] = 0.0
    # pelvis bob: lowest at contact
    p['py'] = 10 + bounce * (0.5 + 0.5 * math.cos(ph * 4 * math.pi)) + heavy * 20
    p['hip'] = 0.06 * math.sin(ph * 2 * math.pi) * sway
    p['lean'] = 0.03 * math.sin(ph * 2 * math.pi) * sway + 0.04 * math.copysign(1, dist if dist else 1) * abs(yaw)
    sw = math.sin(ph * 2 * math.pi) * arms
    p['hLx'], p['hLy'] = -30 + 50 * sw * abs(yaw), 300 - 20 * abs(sw)
    p['hRx'], p['hRy'] = 30 - 50 * sw * abs(yaw), 300 - 20 * abs(sw)
    if abs(yaw) < 0.3:
        p['hLy'] -= 30 * sw
        p['hRy'] += 30 * sw
    p['head'] = 0.04 * math.sin(ph * 2 * math.pi + 0.5)
    p['nod'] = -6 * (0.5 + 0.5 * math.cos(ph * 4 * math.pi - 0.6))
    return p


# ------------------------------------------------------------------ blinking & secondary
def blink(t, seed=0):
    """returns eyelid closure 0..1; blinks every 2.2-4 s"""
    period = 2.2 + 1.8 * _hash(seed, 77)
    ph = (t + _hash(seed, 3) * period) % period
    if ph < 0.12:
        return math.sin(ph / 0.12 * math.pi)
    return 0.0
