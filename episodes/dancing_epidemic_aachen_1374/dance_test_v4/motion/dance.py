"""AACHEN 1374, dance test V4: the dance with a pulse. One bounce of knees and hips on every beat, a foot on every kick, accents that arrive and stop.

Authored: which foot touches the stones when (plan), the height of the hips through every beat (DIP), where the free foot goes (feet), how it rolls (rolls), and full-body poses in fours:
wind-up, HIT on the beat, the give just after it, the way up on the offbeat (keys). Computed: the way between them for a body of 34 weights that falls freely in the air, stands on its feet
on the ground and does not hold its arms up by magic. Counts 5 to 8 mirror the legs of 1 to 4; the upper body answers with other gestures.
Space: cm, y up, z to the viewer, x to the viewer's right. f runs 1..9, count k falls on f = k and on the kick of the exported file (sync/beatmap.json: they agree within 0.3 ms)."""
import os, sys, json
os.environ.setdefault("XLA_FLAGS", "--xla_cpu_multi_thread_eigen=true"); os.environ["JAX_PLATFORMS"] = "cpu"
import numpy as np, jax, jax.numpy as jnp
from functools import partial
from scipy.optimize import minimize
jax.config.update("jax_enable_x64", True)
JB = 60 / 134; N = 320; PER = 8 * JB; dt = PER / N; f = 1 + 8 * np.arange(N) / N; G = 981.0
# ------------------------------------------------ choreography of the feet. A: the foot that steps first (left of the picture), B: the other
OUT, STAND = 21.0, 12.0
flip = lambda L: [(u + 4 if u < 5 else u - 4,) + tuple(q) for u, *q in L]
def ring(L): return [((c - 1) % 8 + 1,) + tuple(q) for c, *q in L]
def plan(p):
    """contacts (from, to, x, z, carries weight). First half; the other foot does the same four counts later, mirrored"""
    o, w = p["out_"], STAND; a = [(1.0, 2.68, -o, 2, 1), (4.0, 4.68, -w, 3, 1)]; b = [(1.47, 1.60, -o + 13.5, 2, 0), (2.0, 2.50, -o - 4, 17, 1), (3.0, 3.60, o, 2, 1), (4.0, 4.70, w, 3, 1)]
    m = lambda L: [(u + 4, v + 4, -x, z, g) for u, v, x, z, g in L]; return a + m(b), b + m(a)
def feet(p):
    """places the free foot goes through: count, half width, x, y, z. It comes DOWN fast: still high a tenth of a count before the beat"""
    o, w, a = p["out_"], STAND, p["amp"]; A = [(.84, .06, -w - 5, 7.5 * a, 7), (.945, .022, -o + 1, 3.4, 4), (2.84, .06, None, 11 * a, 0), (3.14, .09, -4, 10 * a, 2), (3.44, .09, -4, 9 * a, 1), (3.77, .06, -w + 2, 11 * a, 3), (3.93, .025, -w, 5.5, 3)]
    B = [(.90, .06, 8, 8 * a, 1), (1.20, .08, None, 8 * a, 0), (1.41, .025, -o + 14, 2.6, 1), (1.78, .06, -o + 4, 12 * a, 15), (1.935, .022, -o - 3, 5.0, 17), (2.76, .07, None, 11 * a, 0), (2.94, .022, o - 5, 4.6, 4), (3.79, .05, w + 1, 10 * a, 3), (3.93, .025, w, 5.5, 3)]
    m = lambda L: [(c + 4, h, None if x is None else -x, y, z) for c, h, x, y, z in L]; return dict(A=A + m(B), B=B + m(A))
def rolls():
    """the foot rolls: count, half width, pitch (heel up is positive), weight"""
    A = [(.88, .05, .50, 1), (1.0, .03, .26, 2), (1.10, .03, .0, 3), (1.34, .10, .0, 3), (1.68, .06, .36, 2), (1.96, .025, .16, 2), (2.07, .04, .0, 3), (2.28, .08, .0, 3), (2.66, .04, .66, 2), (2.86, .08, .60, 1), (3.25, .12, .48, 1), (3.72, .08, .78, 1), (4.0, .03, .42, 3), (4.11, .03, .02, 3), (4.32, .10, .0, 3), (4.67, .04, .62, 2)]
    B = [(1.0, .10, .55, 1), (1.52, .06, .52, 2), (1.78, .06, .30, 1), (2.0, .03, .14, 3), (2.08, .03, .0, 3), (2.30, .08, .02, 2), (2.49, .04, .52, 2), (2.78, .08, .42, 1), (3.0, .03, .26, 3), (3.09, .03, .0, 3), (3.28, .07, .0, 3), (3.59, .035, .84, 2), (3.72, .08, .78, 1), (4.0, .03, .42, 3), (4.11, .03, .02, 3), (4.32, .10, .0, 3), (4.69, .04, .62, 2)]
    m = lambda L: [(c + 4,) + tuple(q) for c, *q in L]; return dict(A=A + m(B), B=B + m(A))
# the height of the hips, cm over a soft stand. Down fast, lowest when the kick is loudest (0.08 to 0.1 s after the beat), up on the offbeat
DIP = [(1.0, .03, -2.5), (1.20, .045, -10.0), (1.46, .05, -1.0), (1.72, .05, 3.2), (2.0, .03, -2.5), (2.19, .045, -9.5), (2.45, .05, -1.0), (2.72, .05, 4.0), (3.0, .03, -2.5), (3.19, .045, -9.5), (3.46, .04, -.5), (3.76, .045, 7.5), (4.0, .03, -1.5), (4.23, .06, -17.5), (4.50, .05, -4.5), (4.80, .05, 4.0)]
DIP = DIP + [(c + 4, w, y) for c, w, y in DIP]
def win(a, b, soft=0.06):
    """1 inside (a, b), on the ring of eight counts, with soft edges"""
    o = np.zeros(N)
    for k in (-8, 0, 8): o = np.maximum(o, np.clip((f - (a + k)) / soft + .5, 0, 1) * np.clip(((b + k) - f) / soft + .5, 0, 1))
    return o
def bump(c, w):
    d = (f - c + 4) % 8 - 4; return np.exp(-(d / w) ** 2)
# ------------------------------------------------ the variables: periodic quintic B-splines, 30 a second
NC = 160
def spline():
    from scipy.interpolate import BSpline
    k = 5; t = np.arange(-k, NC + k + 1) * (N / NC); x = np.arange(N).astype(float); M = [np.zeros((N, NC)) for _ in range(4)]
    for i in range(-k, NC):
        c = np.zeros(NC + k); c[i + k] = 1; b = BSpline(t, c, k)
        for d in range(4): M[d][:, i % NC] += b(x, nu=d) / dt ** d
    return M
B0, B1, B2, B3 = [jnp.array(m) for m in spline()]
NAMES = dict(pel=3, prot=3, lrot=3, trot=3, hrot=3, clA=2, clB=2, uaA=3, faA=3, haA=3, uaB=3, faB=3, haB=3, fA=3, fB=3, pA=1, pB=1); OFF = {}; _o = 0
for _k, _n in NAMES.items(): OFF[_k] = (_o, _o + _n); _o += _n
NV = _o
nz = lambda v: v / jnp.sqrt((v ** 2).sum(-1, keepdims=True) + 1e-9)
def rot(e):
    """yaw, roll (positive: the top goes to -x), pitch (positive: forward) -> columns x, y, z of the frame, (T, 3, 3)[:, :, axis]"""
    cy, sy, cr, sr, cp, sp = jnp.cos(e[:, 0]), jnp.sin(e[:, 0]), jnp.cos(e[:, 1]), jnp.sin(e[:, 1]), jnp.cos(e[:, 2]), jnp.sin(e[:, 2]); O, I = 0 * cy, 0 * cy + 1
    Ry = jnp.stack([jnp.stack([cy, O, sy], -1), jnp.stack([O, I, O], -1), jnp.stack([-sy, O, cy], -1)], 1); Rz = jnp.stack([jnp.stack([cr, -sr, O], -1), jnp.stack([sr, cr, O], -1), jnp.stack([O, O, I], -1)], 1); Rx = jnp.stack([jnp.stack([I, O, O], -1), jnp.stack([O, cp, -sp], -1), jnp.stack([O, sp, cp], -1)], 1)
    return Ry @ Rz @ Rx
TH, SHN, UA, FA = 43.0, 41.5, 28.5, 25.5
def knee(h, a, pole):
    d = a - h; D = jnp.sqrt((d ** 2).sum(-1) + 1e-6); Dc = jnp.minimum(D, (TH + SHN) * .999); n = d / D[:, None]; k = (TH ** 2 - SHN ** 2 + Dc ** 2) / (2 * Dc); r = jnp.sqrt(jnp.maximum(1e-4, TH ** 2 - k ** 2)); p = nz(pole - n * (pole * n).sum(-1, keepdims=True)); return h + n * k[:, None] + p * r[:, None], D
def foot(ball, pit, tr):
    """shoe: ball of the foot, pitch, heading -> ankle, heel, toe (cm)"""
    fw = jnp.stack([jnp.sin(tr) + 0 * pit, 0 * pit, jnp.cos(tr) + 0 * pit], -1); s, c = jnp.sin(pit)[:, None], jnp.cos(pit)[:, None]; up = jnp.array([0, 1., 0]); ank = ball - fw * (12 * c) + fw * (10.5 * s) + up * (10.5 * c + 12 * s); heel = ball - fw * (17 * c) + up * (17 * s); return ank, heel, fw
def body(x, p):
    g = lambda k: x[:, OFF[k][0]:OFF[k][1]]; P = rot(g("prot")); M = P @ rot(g("lrot")); C = M @ rot(g("trot")); H = C @ rot(g("hrot")); pel = g("pel"); ex = lambda F, a, b, c: F[:, :, 0] * a + F[:, :, 1] * b + F[:, :, 2] * c
    base = pel - 4 * P[:, :, 1]; ab = base + ex(P, 0, 9, 0); mid = ab + ex(M, 0, 20, 0); N_ = mid + ex(C, 0, 26.6, 0); bs = p["sh"]; o = dict(P=P, M=M, C=C, H=H, pel=pel, base=base, mid=mid, N=N_)
    o["HC"] = N_ + nz(.38 * C[:, :, 1] + .62 * H[:, :, 1]) * 17.6 + H[:, :, 2] * 3.6
    pts, ms = [], []
    def add(q, m): pts.append(q); ms.append(m)
    for sx in (-1, 1):
        for sz in (-1, 1): add(pel + ex(P, sx * 11, -1, sz * 8), .142 / 4); add(ab + ex(M, sx * 11, 8, sz * 7), .139 / 4); add(mid + ex(C, sx * 12.5, 13, sz * 8), .216 / 4)
    for d in (-5, 6): add(o["HC"] + H[:, :, 1] * d, .0405)
    for a, sd in (("A", -1), ("B", 1)):
        cl = g("cl" + a); S = N_ + ex(C, sd * 17.0 * bs, -9.5, -.4) + C[:, :, 1] * cl[:, :1] + C[:, :, 2] * cl[:, 1:]; ua, fa, ha = nz(g("ua" + a)), nz(g("fa" + a)), nz(g("ha" + a)); E = S + ua * UA; W = E + fa * FA
        add(S + ua * 7, .013); add(S + ua * 19, .015); add(E + fa * 6, .009); add(E + fa * 17, .007); add(W + ha * 8, .006); o.update({"S" + a: S, "E" + a: E, "W" + a: W, "ua" + a: ua, "fa" + a: fa, "ha" + a: ha})
        h = pel + ex(P, sd * 8.7, -4, 0); ank, heel, fw = foot(g("f" + a), g("p" + a)[:, 0], sd * p["out"]); pole = fw + .15 * P[:, :, 2] + jnp.array([0, .1, 0]); k, D = knee(h, ank, pole); add(h + (k - h) * .25, .05); add(h + (k - h) * .72, .05); add(k + (ank - k) * .25, .023); add(k + (ank - k) * .75, .0235); add(ank * .4 + g("f" + a) * .6, .0145)
        o.update({"hip" + a: h, "kn" + a: k, "an" + a: ank, "heel" + a: heel, "D" + a: D})
    m = jnp.array(ms); o["pts"] = jnp.stack(pts, 1); o["m"] = m / m.sum(); return o
d1 = lambda q: (jnp.roll(q, -1, 0) - jnp.roll(q, 1, 0)) / (2 * dt); d2 = lambda q: (jnp.roll(q, -1, 0) - 2 * q + jnp.roll(q, 1, 0)) / dt ** 2
hinge = lambda v: jnp.maximum(0., v) ** 2
# ------------------------------------------------ key poses. Hands: place in the frame of the ribs, measured from the pit of the neck: x outward (from the middle to that side), y up, z forward
#   f: (count, half width)   hands (A, B)   el: how the elbows are held   p/l/t/h: yaw, roll, pitch in degrees of pelvis, waist, ribs, head   y: height of the hips over the standing height   roll > 0 leans to A's side (-x)
def keys(p):
    k = []
    def K(c, w, A=None, B=None, P=None, C=None, H=None, S=None, EA=None, EB=None, HA=None, HB=None, ww=1.0): k.append(dict(c=c, w=w, A=A, B=B, P=P, C=C, H=H, S=S, EA=EA, EB=EB, HA=HA, HB=HB, ww=ww))
    # hands A, B: place in the frame of the ribs from the pit of the neck: outward, up, forward. P hips, C ribs, H head: yaw (+ to the viewer's right), lean (+ to the left of the picture), nod, in the world.
    # S: shoulders lifted (A, B), cm. E: how far out and up the elbow points. H?: where the fingers point (outward, up, forward)
    K(1.02, .05, A=(35, -50, 5), B=(6, -43, 26), P=(-10, 4, 4), C=(-17, 7, 9), H=(-19, 3, 8), S=(-1.5, 0), ww=1.5)              # 1 HIT: the weight drops onto the foot, both hands are thrown to that side
    K(1.21, .06, A=(33, -55, 3), B=(2, -48, 25), P=(-10, 5, 6), C=(-19, 9, 13), H=(-20, 4, 11), S=(-1.5, -1))                     # the give
    K(1.52, .08, A=(29, -45, 13), B=(18, -39, 21), P=(-9, 2, 1), C=(-6, 2, -2), H=(-12, 0, -3), S=(1, 1))                          # up, light foot
    K(1.79, .05, A=(24, -53, 15), B=(22, -53, 17), P=(-10, 0, 3), C=(1, 0, 5), H=(-8, 0, 2), S=(-1.5, -1.5))                       # shoulders drop to snap up
    K(2.02, .05, A=(21, -23, 20), B=(17, -27, 23), P=(-13, 3, 4), C=(13, -3, 3), H=(-3, 1, 6), S=(5.0, 4.0), EA=(.80, -.30), EB=(.78, -.38), ww=1.5)   # 2 HIT: the foot crosses, shoulders and elbows jump, ribs turn against the hips
    K(2.21, .06, A=(22, -26, 20), B=(18, -30, 23), P=(-13, 4, 6), C=(14, -3, 8), H=(-2, 1, 9), S=(2.0, 1.0))
    K(2.54, .08, A=(35, -47, 0), B=(-2, -47, 25), P=(-6, 3, 2), C=(-13, 5, 2), H=(-4, 1, 0), S=(1, 1))                             # wind-up: arms and ribs go back for the sweep
    K(2.80, .05, A=(31, -50, 4), B=(6, -49, 27), P=(2, 0, 3), C=(-8, 1, 4), H=(6, -1, 1), S=(0, 0))
    K(3.02, .05, A=(24, -47, 4), B=(43, -15, 17), P=(10, -4, 3), C=(16, -8, -1), H=(20, -4, -5), S=(-1, 2.5), EA=(.55, -.80), ww=1.5)    # 3 HIT: out to the other side, one arm cuts a great arc up
    K(3.20, .06, A=(24, -50, 2), B=(44, -12, 15), P=(11, -5, 6), C=(18, -8, 5), H=(20, -4, -1), S=(-1, 2.5))
    K(3.48, .06, A=(21, -29, 22), B=(28, -13, 22), P=(4, -2, -1), C=(6, -3, -7), H=(8, -1, -9), S=(3, 3.5), EA=(.78, -.55), EB=(.78, -.45))   # the spring: both hands are gathered in to the breast
    K(3.78, .05, A=(10, -9, 26), B=(9, -6, 27), P=(0, 0, 0), C=(0, 0, -5), H=(0, 0, -7), S=(3.5, 3.5), EA=(.80, -.42), EB=(.80, -.42))
    K(4.02, .05, A=(31, -45, 16), B=(28, -43, 18), P=(0, 0, 7), C=(-2, 1, 11), H=(0, 0, 9), S=(-2, -2), ww=1.6)                     # 4 HIT: both feet, both arms strike down
    K(4.23, .07, A=(32, -48, 15), B=(29, -46, 17), P=(0, 0, 11), C=(-2, 1, 18), H=(0, 0, 14), S=(-2.5, -2.5))
    K(4.54, .08, A=(29, -46, 13), B=(27, -45, 15), P=(3, 0, 2), C=(3, 0, -1), H=(4, 0, -4), S=(1.5, 1.5))
    K(4.78, .05, A=(27, -47, 14), B=(25, -48, 15), P=(5, -2, 3), C=(-7, 2, 3), H=(6, -1, 1), S=(1, 1))
    K(5.02, .05, A=(6, -43, 26), B=(35, -50, 5), P=(10, -4, 4), C=(17, -7, 9), H=(19, -3, 8), S=(0, -1.5), ww=1.5)                 # 5 HIT: 1 the other way
    K(5.21, .06, A=(2, -48, 25), B=(33, -55, 3), P=(10, -5, 6), C=(19, -9, 13), H=(20, -4, 11), S=(-1, -1.5))
    K(5.52, .08, A=(18, -41, 21), B=(29, -42, 14), P=(9, -2, 1), C=(6, -2, -2), H=(12, 0, -3), S=(1, 1))
    K(5.80, .05, A=(22, -49, 14), B=(24, -46, 20), P=(10, 0, 3), C=(-1, 0, 5), H=(8, 0, 2), S=(-1, -2))
    K(6.02, .05, A=(24, -49, 3), B=(15, -17, 21), P=(13, -3, 4), C=(-14, 5, 3), H=(2, 2, 6), S=(-1.5, 5.5), EA=(.60, -.75), EB=(.86, -.10), ww=1.5)  # 6 HIT: one hand on the hip, the other shoulder and elbow jump alone
    K(6.21, .06, A=(24, -51, 2), B=(16, -18, 21), P=(13, -4, 6), C=(-15, 5, 8), H=(2, 2, 9), S=(-1.5, 2.5))
    K(6.54, .08, A=(-2, -46, 25), B=(35, -45, 2), P=(6, -3, 2), C=(15, -5, 2), H=(4, -1, 0), S=(1, 1))
    K(6.80, .05, A=(8, -45, 27), B=(30, -45, 8), P=(-2, 0, 3), C=(8, -1, 4), H=(-6, 1, 1), S=(0, 0))
    K(7.02, .05, A=(42, -16, 16), B=(-3, -21, 27), P=(-10, 4, 3), C=(-17, 7, -1), H=(-20, 4, -4), S=(2.5, 1.5), ww=1.5)              # 7 HIT: both arms cut across like a scythe
    K(7.20, .06, A=(43, -13, 14), B=(-4, -18, 26), P=(-11, 5, 6), C=(-19, 7, 5), H=(-20, 4, 0), S=(2.5, 1.5))
    K(7.49, .06, A=(41, -25, 12), B=(20, -29, 21), P=(-4, 2, -1), C=(-5, 2, -7), H=(-7, 1, -9), S=(3.5, 3.5))
    K(7.77, .05, A=(40, -21, 16), B=(40, -21, 16), P=(0, 0, 0), C=(0, 0, -4), H=(0, 0, -6), S=(3, 3))
    K(8.02, .05, A=(3.3, -17, 30), B=(3.3, -17, 30), P=(0, 0, 7), C=(0, 0, 11), H=(0, 0, 9), S=(-1, -1), HA=(-.22, .72, .66), HB=(-.22, .72, .66), ww=1.7)   # 8 HIT: both feet, and the hands clap with the clap of the band
    K(8.20, .06, A=(3.6, -20, 29), B=(3.6, -20, 29), P=(0, 0, 11), C=(0, 0, 17), H=(0, 0, 13), S=(-2, -2), HA=(-.22, .72, .66), HB=(-.22, .72, .66))
    K(8.52, .08, A=(24, -32, 19), B=(24, -30, 20), P=(-3, 0, 2), C=(-3, 0, -1), H=(-4, 0, -4), S=(1.5, 1.5))
    K(8.78, .05, A=(26, -40, 17), B=(28, -38, 15), P=(-5, 2, 3), C=(7, -2, 3), H=(-6, 1, 1), S=(1, 1))
    return k
D2R = np.pi / 180
def curve(L):
    """a smooth ring through (count, value) points"""
    from scipy.interpolate import PchipInterpolator
    L = sorted(L); c = np.array([q[0] for q in L]); v = np.array([q[1] for q in L]); return PchipInterpolator(np.r_[c - 8, c, c + 8], np.tile(v, 3))(f)
def make(p):
    A, B = plan(p); st = {}; F, R = feet(p), rolls()
    for a, L in (("A", A), ("B", B)):
        con = np.zeros(N); wg = np.zeros(N); pos = np.zeros((N, 3))
        for (u, v, x, z, g) in L: q = win(u, v, .026); con = np.maximum(con, q); wg = np.maximum(wg, q * g); pos[q > 0] = (x, 0, z)
        st["c" + a], st["w" + a], st["x" + a] = con, wg, pos; t = np.zeros(N); w = np.zeros(N)
        for (c, h, v, ww) in R[a]: b = bump(c, h) * ww; t += b * v; w += b
        w += .04; t += .04 * .3; st["pt" + a], st["pw" + a] = t / w, w
    st["air"] = 1 - np.maximum(st["wA"], st["wB"]); st["K"] = keys(p); st["F"] = {a: [(bump(c, h), np.array([x or 0., y, z]), np.array([x is not None, True, x is not None], float)) for c, h, x, y, z in F[a]] for a in "AB"}; st["dip"] = [(bump(c, h), y) for c, h, y in DIP]
    for i, a in enumerate("AB"): st["S" + a] = curve([(k["c"], k["S"][i]) for k in st["K"]])
    return st
def cost(c, p, st, W, parts=False):
    c = c.reshape(NC, NV); x = B0 @ c; o = body(x, p); g = lambda k: x[:, OFF[k][0]:OFF[k][1]]; J = {}; amp, armk = p["amp"], p["arms"]; kc = p["k"]            # kc: size of the person (cm of the skeleton -> real cm)
    pts, m = o["pts"], o["m"]; cm = (pts * m[None, :, None]).sum(1); acc = d2(pts); vel = d1(pts); ac = (acc * m[None, :, None]).sum(1); g_ = G / kc; Fy = (ac[:, 1] + g_) / g_; air = jnp.array(st["air"]); cA, cB = jnp.array(st["wA"]), jnp.array(st["wB"]); gnd = 1 - air
    # in the air: free fall, and no turning out of nothing
    rel = pts - cm[:, None]; vr = vel - (vel * m[None, :, None]).sum(1)[:, None]; Hm = (jnp.cross(rel, vr) * m[None, :, None]).sum(1); dH = d1(Hm)
    J["fall"] = (air[:, None] * ((ac + jnp.array([0, g_, 0])) / g_) ** 2).sum(1).mean() * 400; J["spin"] = (air[:, None] * (dH / 6e3) ** 2).sum(1).mean() * 30
    # on the ground: pressure under the feet that stand, no pulling at the floor
    ay = acc[:, :, 1] + g_; Fz = jnp.maximum(.12, Fy) * g_; zx = ((ay * pts[:, :, 0] - acc[:, :, 0] * pts[:, :, 1]) * m).sum(1) / Fz; zz = ((ay * pts[:, :, 2] - acc[:, :, 2] * pts[:, :, 1]) * m).sum(1) / Fz
    fa = g("fA") + jnp.array([.6, 0, -5.5]); fb = g("fB") + jnp.array([-.6, 0, -5.5]); u = fb - fa; L2 = (u[:, 0] ** 2 + u[:, 2] ** 2) + 1; lam = ((zx - fa[:, 0]) * u[:, 0] + (zz - fa[:, 2]) * u[:, 2]) / L2; lam = jnp.clip(lam, jnp.where(cA > .5, 0., 1.), jnp.where(cB > .5, 1., 0.)); q = fa + u * lam[:, None]
    J["press"] = (gnd * (hinge((jnp.abs(zx - q[:, 0]) - 3.0) / 4) + hinge((jnp.abs(zz - q[:, 2]) - 5.5) / 5))).mean() * 6; J["pull"] = (gnd * hinge(.12 - Fy)).mean() * 200; J["hit"] = (hinge((Fy - 3.2) / .5)).mean() * W["hit"]
    J["slip"] = (gnd * hinge(jnp.abs(ac[:, 0]) / g_ - .50 * jnp.maximum(.2, Fy))).mean() * 60; ty = ((pts[:, :, 2] - zz[:, None]) * acc[:, :, 0] - (pts[:, :, 0] - zx[:, None]) * acc[:, :, 2]) @ m; J["twist"] = (hinge(jnp.abs(ty) / 2.4e3 - .7)).mean() * 3
    # little force in arms, neck and back. Arm: weight and inertia of its five points about shoulder, elbow, wrist
    grav = jnp.array([0, g_, 0]); i0 = 14
    for a, k in (("A", 0), ("B", 1)):
        s_ = i0 + k * 10; Q, qa, mm = pts[:, s_:s_ + 5], acc[:, s_:s_ + 5] + grav, m[s_:s_ + 5]
        for nm, J_, n, sc in (("S", o["S" + a], 0, 900.), ("E", o["E" + a], 2, 260.), ("W", o["W" + a], 4, 45.)): tq = (jnp.cross(Q[:, n:] - J_[:, None], qa[:, n:]) * mm[None, n:, None]).sum(1) / sc; J["t" + nm] = J.get("t" + nm, 0) + (tq ** 2).sum(1).mean() * W["t" + nm]; J["r" + nm] = J.get("r" + nm, 0) + ((d1(tq) / 9) ** 2).sum(1).mean() * W["r" + nm]
    up = [i for i in range(12) if i % 3 != 0] + [12, 13] + list(range(i0, i0 + 5)) + list(range(i0 + 10, i0 + 15)); up = jnp.array(up); tb = (jnp.cross(pts[:, up] - (o["base"] + 9 * o["P"][:, :, 1])[:, None], acc[:, up] + grav) * m[None, up, None]).sum(1) / 5e3; J["back"] = (tb ** 2).sum(1).mean() * W["back"]; J["rback"] = ((d1(tb) / 10) ** 2).sum(1).mean() * W["back"] * .6
    # joints within what a body can do and likes to do
    for n_, lim in (("prot", (17, 8, 14)), ("lrot", (16, 9, 12)), ("trot", (17, 9, 12)), ("hrot", (34, 11, 16))): e = g(n_) / D2R; J["lim"] = J.get("lim", 0) + sum(hinge((jnp.abs(e[:, i]) - l) / 4).mean() for i, l in enumerate(lim)) * 3
    J["spine"] = (((g("lrot") - g("trot")) / D2R / 5) ** 2).sum(1).mean() * .12
    for a, sd in (("A", -1), ("B", 1)):
        J["reach"] = J.get("reach", 0) + (hinge((o["D" + a] - 82.8) / .7) + hinge((58 - o["D" + a]) / 8) * .5).mean() * 8; cl = g("cl" + a); ua, fa_, ha = o["ua" + a], o["fa" + a], o["ha" + a]; C = o["C"]; ce = (ua * fa_).sum(1); lift = jnp.clip((ua * C[:, :, 1]).sum(1) + .55, 0, 2)
        J["clav"] = J.get("clav", 0) + (((cl[:, 0] - 1.8 * lift - jnp.array(st["S" + a]) * amp) / .8) ** 2 + ((cl[:, 1] - .8) / 1.6) ** 2).mean() * .8
        # elbows soft, never locked and never sharp; they bend forward and their point looks down and out
        J["elb"] = J.get("elb", 0) + (hinge((ce - .945) / .03) + hinge((-.05 - ce) / .2)).mean() * 3; out = C[:, :, 0] * sd; bend = nz(fa_ - ua * ce[:, None]); J["hinge"] = J.get("hinge", 0) + (hinge(.15 - (bend * C[:, :, 2]).sum(1) - .55 * (bend * C[:, :, 1]).sum(1) - .25 * (bend * -out).sum(1))).mean() * 6; J["pt"] = J.get("pt", 0) + (hinge(.02 - (ua * out).sum(1))).mean() * 60; low_ = jnp.clip(-(ua * C[:, :, 1]).sum(1) * 1.6 - .5, 0, 1); J["elbow"] = J.get("elbow", 0) + (low_ * hinge((ua * out).sum(1) - .30)).mean() * 12 * W["el"] + hinge(-.30 - (ua * C[:, :, 2]).sum(1)).mean() * 14 * W["el"]
        cw = (ha * fa_).sum(1); J["wrist"] = J.get("wrist", 0) + (hinge((.80 - cw) / .1)).mean() * 3
        hd = o["W" + a] - o["pel"]; dx, dz = (hd * o["P"][:, :, 0]).sum(1) / 21., (hd * o["P"][:, :, 2]).sum(1) / 17.; low = jax.nn.sigmoid(((o["N"] - o["W" + a])[:, 1] - 16) / 5); J["skin"] = J.get("skin", 0) + (low * hinge(1.0 - jnp.sqrt(dx ** 2 + dz ** 2 + 1e-6))).mean() * 60
        # feet
        con, pos = jnp.array(st["c" + a]), jnp.array(st["x" + a]); q = g("f" + a); J["plant"] = J.get("plant", 0) + (con[:, None] * (q - pos) ** 2).sum(1).mean() * 60; J["floor"] = J.get("floor", 0) + (hinge(-q[:, 1]) + hinge(-o["heel" + a][:, 1] + .2)).mean() * 30; J["pit"] = J.get("pit", 0) + (jnp.array(st["pw" + a]) * (g("p" + a)[:, 0] - jnp.array(st["pt" + a])) ** 2).mean() * 6
        sw = (1 - con) * gnd; J["clear"] = J.get("clear", 0) + (sw * hinge((2.4 * jnp.sin(jnp.pi * jnp.array(st["sw" + a])) - q[:, 1]) / 2)).mean() * 4; J["neat"] = J.get("neat", 0) + sum((b_ * ((((q - v_) / jnp.array([4., 2., 5.])) ** 2) * m_).sum(1)).sum() / b_.sum() for b_, v_, m_ in st["F"][a]) * W["foot"]
    for a in "AB":   # an accent arrives and STOPS: right after a hit the hand stands still against the ribs
        rel_ = jnp.stack([((o["W" + a] - o["N"]) * o["C"][:, :, i]).sum(1) for i in range(3)], 1); vh = d1(rel_) / 60.; J["stop"] = J.get("stop", 0) + (jnp.array(st["stop"])[:, None] * vh ** 2).sum(1).mean() * W["stop"]
    for a in "AB": q = g("f" + a); v_ = d1(q); J["scuff"] = J.get("scuff", 0) + (jnp.exp(-jnp.maximum(0., q[:, 1]) / .9) * ((v_[:, 0] ** 2 + v_[:, 2] ** 2) / 12. ** 2)).mean() * W["scuff"]   # a foot near the stones does not travel: first it lifts
    J["kiss"] = hinge((13.5 - jnp.sqrt(((g("fA") - g("fB")) ** 2).sum(1) + 1e-6)) / 2).mean() * 4
    # the poses
    for k in st["K"]:
        w = jnp.array(k["b"]); s = lambda v: (w * v).sum() / w.sum() * k["ww"]
        for a, sd in (("A", -1), ("B", 1)):
            if k[a] is None: continue
            h = o["W" + a] - o["N"]; C = o["C"]; hx, hy, hz = (h * C[:, :, 0]).sum(1) * sd, (h * C[:, :, 1]).sum(1), (h * C[:, :, 2]).sum(1); tx, ty_, tz = k[a]; e = armk if k["c"] % 8 > .3 or True else 1.; base = (22., -40., 18.); tx, ty_, tz = [b_ + (v - b_) * e for v, b_ in zip((tx, ty_, tz), base)]
            J["hand"] = J.get("hand", 0) + s(((hx - tx) / 5) ** 2 + ((hy - ty_) / 5) ** 2 + ((hz - tz) / 6) ** 2) * W["hand"]
            if k["E" + a] is not None: u_ = o["ua" + a]; J["elkey"] = J.get("elkey", 0) + s((((u_ * C[:, :, 0]).sum(1) * sd - k["E" + a][0]) / .15) ** 2 + (((u_ * C[:, :, 1]).sum(1) - k["E" + a][1]) / .15) ** 2) * W["hand"] * .5
            if k["H" + a] is not None: u_ = o["ha" + a]; d_ = k["H" + a]; J["point"] = J.get("point", 0) + s((((u_ * C[:, :, 0]).sum(1) * sd - d_[0]) / .12) ** 2 + (((u_ * C[:, :, 1]).sum(1) - d_[1]) / .12) ** 2 + (((u_ * C[:, :, 2]).sum(1) - d_[2]) / .12) ** 2) * W["hand"] * .5
        for n_, F in (("P", "P"), ("C", "C"), ("H", "H")):
            if k[n_] is None: continue
            F_ = o[F]; yw = jnp.arctan2(F_[:, 0, 2], F_[:, 2, 2]); rl = jnp.arctan2(-F_[:, 0, 1], F_[:, 1, 1]); pt = jnp.arctan2(-F_[:, 1, 2], jnp.sqrt(F_[:, 0, 2] ** 2 + F_[:, 2, 2] ** 2)); e = p["amp"]; q = [v * D2R for v in k[n_]]; bias = p["stoop"] * D2R if n_ != "P" else 0.; J["pose"] = J.get("pose", 0) + s(((yw - q[0] * e) / .06) ** 2 + ((rl - q[1] * e) / .045) ** 2 + ((pt - q[2] * e - bias) / .06) ** 2) * W["pose"]
    J["dip"] = sum((b_ * ((o["pel"][:, 1] - (93.0 + (y_ * p["dip"] if y_ < 0 else y_ * p["lift"]))) / 1.3) ** 2).sum() / b_.sum() for b_, y_ in st["dip"]) * W["dip"]
    # nothing jumps
    j = (B3 @ c); sc = jnp.concatenate([jnp.full(n, v) for n, v in zip(NAMES.values(), (5e3, 60, 45, 45, 60, 400, 400, 170, 230, 300, 170, 230, 300, 1.5e4, 1.5e4, 600, 600))]); J["jerk"] = ((j / sc) ** 2).sum(1).mean() * W["jerk"]
    J["tidy"] = sum(((jnp.sqrt((g(k) ** 2).sum(1)) - 1) ** 2).mean() for k in ("uaA", "faA", "haA", "uaB", "faB", "haB")) * 2; J["hairline"] = ((g("hrot")[:, 1] / .12) ** 2).mean() * .3
    return J if parts else sum(J.values())
WT = dict(foot=.6, el=.35, scuff=.5, hit=2., tS=.16, tE=.14, tW=.12, rS=.035, rE=.03, rW=.035, back=.16, hand=.9, pose=.45, dip=.9, jerk=.0022, stop=.25)
def start(p, st):
    x = np.zeros((N, NV)); s = lambda k, v: x.__setitem__((slice(None), slice(*OFF[k])), v); per = lambda F, V: np.stack([np.interp(f, np.r_[np.array(F) - 8, F, np.array(F) + 8], np.tile(np.array(V, float)[:, i], 3)) for i in range(np.array(V).shape[1])], 1)
    yy = curve([(c, 93 + v) for c, _, v in DIP]); xx = curve([(1.0, -11), (1.4, -15), (2.2, -17), (2.6, -13), (3.0, 9), (3.3, 12), (3.7, 7), (4.0, 2), (4.5, 1), (5.0, 11), (5.4, 15), (6.2, 17), (6.6, 13), (7.0, -9), (7.3, -12), (7.7, -7), (8.0, -2), (8.5, -1)]); s("pel", np.stack([xx, yy, 0 * xx + 2], 1))
    K = st["K"]; F = [k["c"] for k in K]
    for a, sd in (("A", -1), ("B", 1)):
        h = per(F, [k[a] for k in K]); S = np.array([17 * p["sh"], -9.5, 0]); r = h - S; d = np.linalg.norm(r, axis=1, keepdims=True); d_ = np.minimum(d, 51); n = r / d; e = (UA ** 2 - FA ** 2 + d_ ** 2) / (2 * d_); hh = np.sqrt(np.maximum(4, UA ** 2 - e ** 2)); pl = np.array([.75, -.35, -.55]); pl = pl - n * (n @ pl)[:, None]; pl /= np.linalg.norm(pl, axis=1, keepdims=True); E = n * e + pl * hh; ua = E / UA; fa = (r - E); fa /= np.linalg.norm(fa, axis=1, keepdims=True); m = np.array([sd, 1, 1]); s("ua" + a, ua * m); s("fa" + a, fa * m); s("ha" + a, fa * m)
        pos = st["x" + a].copy(); c = st["c" + a]; ix = np.where(c > .5)[0]; pos = np.stack([np.interp(np.arange(N), np.r_[ix - N, ix, ix + N], np.tile(st["x" + a][ix, i], 3)) for i in range(3)], 1); pos[:, 1] = np.where(c > .5, 0, 5); s("f" + a, pos); s("p" + a, st["pt" + a][:, None])
    return np.linalg.lstsq(np.array(B0), x, rcond=None)[0]
def solve(p, W=WT, it=700, c0=None, log=1):
    st = make(p)
    for a in "AB":   # how far a swing has come, 0..1
        c = st["c" + a] > .5; sw = np.zeros(N); i = 0; idx = np.where(~c)[0]
        for i in idx: b = i; e = i; 
        r = np.r_[c, c, c]; 
        for i in idx:
            u = i + N; v = i + N
            while not r[u]: u -= 1
            while not r[v]: v += 1
            sw[i] = (i + N - u) / (v - u)
        st["sw" + a] = sw
    for k in st["K"]: k["b"] = bump(k["c"], k["w"])
    st["stop"] = sum(bump(c + .11, .055) for c in range(1, 9))
    c0 = start(p, st) if c0 is None else c0; fg = jax.jit(jax.value_and_grad(lambda c: cost(c, p, st, W))); sc = np.repeat(1.0, NC * NV)
    pre = np.concatenate([np.full(n, v) for n, v in zip(NAMES.values(), (8, .1, .1, .1, .15, 1, 1, .3, .3, .3, .3, .3, .3, 8, 8, .3, .3))]); pre = np.tile(pre, NC)
    def F(z): v, g = fg(jnp.array(z * pre)); return float(v), np.array(g) * pre
    r = minimize(F, c0.ravel() / pre, jac=True, method="L-BFGS-B", options=dict(maxiter=it, maxcor=40, maxfun=it * 2)); c = (r.x * pre).reshape(NC, NV)
    if log: J = cost(jnp.array(c), p, st, W, True); print("cost %.3f after %d | " % (r.fun, r.nit) + " ".join("%s %.3f" % (k, float(v)) for k, v in sorted(J.items(), key=lambda q: -float(q[1])) if float(v) > .004))
    return c, p, st
BASE = dict(out_=OUT, out=.42, sh=.90, k=.945, amp=1.0, arms=1.0, dip=1.0, lift=1.0, stoop=0.0)
if __name__ == "__main__":
    import time; t = time.time(); c, p, st = solve(BASE, it=int(sys.argv[1]) if len(sys.argv) > 1 else 700); print("%.0f s" % (time.time() - t)); np.savez(os.path.join(os.environ.get("OUT", "/tmp"), "dance.npz"), c=c, x=np.array(B0 @ c), p=json.dumps(p))
