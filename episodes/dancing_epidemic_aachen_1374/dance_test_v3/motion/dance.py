"""AACHEN 1374, dance test V3: ONE dance, eight counts, worked out as a body and not as a set of hinges.

What is authored: the choreography (which foot stands where on which count, when both leave the ground), and full-body key poses with breakdowns
(KEYS: where the hands are, how deep the knees go, how pelvis, ribs and head turn against each other).
What is computed: everything between the poses. The whole body (34 weights) is moved so that it obeys what a real one obeys: in the air the centre of mass
falls freely and the body cannot start to turn; on the ground the pressure stays inside the standing feet; arms, neck and back use little force, so they
swing, lag and settle by themselves. The feet are nailed to the stones while they carry weight.
Space: cm, y up, z to the viewer, the dancer looks to the viewer, x to the viewer's right. phase f runs 1..9, count k falls on f = k; one count = 60/134 s."""
import os, sys, json
os.environ.setdefault("XLA_FLAGS", "--xla_cpu_multi_thread_eigen=true"); os.environ["JAX_PLATFORMS"] = "cpu"
import numpy as np, jax, jax.numpy as jnp
from functools import partial
from scipy.optimize import minimize
jax.config.update("jax_enable_x64", True)
JB = 60 / 134; N = 240; PER = 8 * JB; dt = PER / N; f = 1 + 8 * np.arange(N) / N; G = 981.0
# ------------------------------------------------ choreography of the feet. A: the foot that steps first (left of the picture), B: the other
STEP = 30.0
def plan(p):
    """contact windows (from, to, x, z) and swings"""
    s = p["step"]; h1, h2 = p["hop1"], p["hop2"]; w = 8.2
    A = [(1.0, h1[0] - .10, -w - s, 5), (h1[1], 5.46, -w - s, 5), (6.0, h2[0], -w, 1)]          # step on 1, spring, LAND ON THIS FOOT on 4, close on 6
    B = [(2.0, h1[0], w - s, 1), (5.0, h2[0] - .10, w, 5), (h2[1], 9.46, w, 5)]                  # close on 2, step on 5, spring, LAND ON THIS ONE on 8
    return A, B
def win(a, b, soft=0.06):
    """1 inside (a, b), on the ring of eight counts, with soft edges"""
    o = np.zeros(N)
    for k in (-8, 0, 8): o = np.maximum(o, np.clip((f - (a + k)) / soft + .5, 0, 1) * np.clip(((b + k) - f) / soft + .5, 0, 1))
    return o
def bump(c, w):
    d = (f - c + 4) % 8 - 4; return np.exp(-(d / w) ** 2)
# ------------------------------------------------ the variables: periodic quintic B-splines, 30 a second
NC = 108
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
    a = p["amp"]; o = p["arms"]; k = []
    def K(c, w, A=None, B=None, P=None, C=None, H=None, y=None, ww=1.0): k.append(dict(c=c, w=w, A=A, B=B, P=P, C=C, H=H, y=y, ww=ww))
    #                 hand A              hand B              pelvis          ribs (in the world)   head (in the world)
    K(1.08, .15, A=(20, -58, 13), B=(33, -53, 9), P=(-13, -4, 4), C=(-3, -6, 5), H=(-8, -2, 3), y=-1.5)     # the step falls: hips go first and turn into the way, ribs and hands are still behind
    K(1.58, .14, A=(34, -54, 11), B=(19, -56, 18), P=(-12, 2, 3), C=(-15, 0, 3), H=(-19, 1, 0), y=3.2)       # up over the foot
    K(2.10, .15, A=(47, -45, 7), B=(3, -49, 25), P=(-4, 4, 4), C=(-20, 5, 6), H=(-21, 5, 5), y=-1.5)        # the other foot comes in, the arms arrive with it
    K(2.76, .14, A=(20, -53, 24), B=(13, -52, 26), P=(0, 0, 10), C=(-4, 0, 17), H=(-6, 0, 9), y=-9.0)      # breakdown: everything gathers and sinks
    K(3.18, .10, A=(33, -44, 22), B=(32, -43, 24), C=(2, 0, 4), H=(1, 0, -2))                                  # breakdown: the push goes through the back into the elbows
    K(3.64, .14, A=(55, -29, 13), B=(52, -21, 16), P=(-5, -3, -1), C=(-8, -5, -6), H=(-6, -3, -8), ww=1.2)      # in the air: the arms open low and wide, the breast opens
    K(4.06, .10, A=(56, -31, 13), B=(54, -23, 16), P=(-6, -4, 2), C=(-9, -4, 4), H=(-6, -2, 2))                # down on one foot, the hands still float
    K(4.40, .12, A=(45, -45, 14), B=(42, -43, 17), P=(-6, -4, 7), C=(-8, 0, 10), H=(-4, 1, 7), y=-7.5)       # deepest point of the landing
    K(5.08, .15, A=(33, -53, 9), B=(20, -58, 13), P=(13, 4, 4), C=(3, 6, 5), H=(8, 2, 3), y=-1.5)
    K(5.58, .14, A=(19, -56, 18), B=(34, -54, 11), P=(12, -2, 3), C=(17, 0, 3), H=(20, -1, 0), y=3.2)
    K(6.10, .15, A=(0, -47, 26), B=(49, -42, 5), P=(3, -4, 4), C=(26, -5, 6), H=(23, -5, 5), y=-1.5)        # the upper body turns on over the closing foot
    K(6.76, .14, A=(17, -53, 25), B=(31, -50, 20), P=(0, 0, 10), C=(8, -1, 17), H=(8, 0, 9), y=-9.0)
    K(7.16, .10, A=(33, -46, 20), B=(44, -27, 21), C=(2, 2, 3), H=(1, 1, -1))
    K(7.66, .14, A=(53, -33, 12), B=(23, 32, 15), P=(5, 3, -1), C=(7, 8, -6), H=(5, 6, -8), ww=1.2)            # in the air: one arm goes up in a round bow, the other lies on the air
    K(8.06, .11, A=(54, -35, 12), B=(26, 31, 15), P=(6, 4, 2), C=(8, 8, 3), H=(5, 6, 0))
    K(8.42, .12, A=(43, -47, 14), B=(50, 0, 15), P=(6, 4, 7), C=(7, 2, 10), H=(4, 2, 7), y=-7.5)
    K(8.76, .10, A=(28, -56, 14), B=(47, -34, 14), P=(1, 1, 5), C=(3, -2, 6), H=(5, 0, 4), y=-1.5)            # the way back into the opening pose
    return k
D2R = np.pi / 180
def feet(p):
    s = p["step"]; w = 8.2; a = p["amp"]
    return dict(A=[(5.75, .10, -w - s * .42, 5.0, 3, .45), (7.62, .12, -w - 5, 13.5 * a, 4, .70), (8.38, .14, -w + 9, 8.0 * a, 13, .62), (8.74, .09, -w - s * .42, 5.0, 10, .40)],
                B=[(1.75, .10, w - s * .58, 5.0, 3, .45), (3.62, .12, w - s + 5, 13.5 * a, 4, .70), (4.38, .14, w - s - 9, 8.0 * a, 13, .62), (4.74, .09, w - s * .55, 5.0, 10, .40)])
def make(p):
    A, B = plan(p); st = {}
    for a, L in (("A", A), ("B", B)):
        con = np.zeros(N); pos = np.zeros((N, 3)); w = np.zeros(N)
        for (u, v, x, z) in L: q = win(u, v, .034); con = np.maximum(con, q); pos[q > 0] = (x, 0, z)
        st["c" + a] = con; st["x" + a] = pos; air = 1 - con
    # targets of the pitch of the foot: ball first, then the heel; the heel leaves first
    for a, L in (("A", A), ("B", B)):
        t = np.zeros(N); w = np.zeros(N); 
        for (u, v, x, z) in L:
            hop_off = any(abs(v - h[0]) < .02 for h in (p["hop1"], p["hop2"])); hop_on = any(-.01 <= u - h[1] < .1 for h in (p["hop1"], p["hop2"])); hop_off = any(-.12 < v - h[0] < .02 for h in (p["hop1"], p["hop2"]))
            for c, wd, val, ww in ((u, .05, .50 if hop_on else .30, 3), (u + .13, .04, .22 if hop_on else .10, 1), (v, .06, .85 if hop_off else .55, 3), (v - .16, .05, .40 if hop_off else .24, 1.5)): b = bump(c, wd) * ww; t += b * val; w += b
            flat = win(u + .30, v - (.34 if hop_off else .42), .1) * 6; w += flat
        for (c_, wd, x_, y_, z_, pt_) in feet(p)[a]: b = bump(c_, wd * 1.3) * 3; t += b * pt_; w += b
        w += .15; t += .15 * .2; st["pt" + a] = t / w; st["pw" + a] = w
    st["air"] = np.maximum(win(p["hop1"][0], p["hop1"][1], .034), win(p["hop2"][0], p["hop2"][1], .034)); st["K"] = keys(p); st["F"] = {a: [(bump(c, w), np.array([x, y, z])) for c, w, x, y, z, _ in feet(p)[a]] for a in "AB"}; return st
def cost(c, p, st, W, parts=False):
    c = c.reshape(NC, NV); x = B0 @ c; o = body(x, p); g = lambda k: x[:, OFF[k][0]:OFF[k][1]]; J = {}; kc = p["k"]            # kc: size of the person (cm of the skeleton -> real cm)
    pts, m = o["pts"], o["m"]; cm = (pts * m[None, :, None]).sum(1); acc = d2(pts); vel = d1(pts); ac = (acc * m[None, :, None]).sum(1); g_ = G / kc; Fy = (ac[:, 1] + g_) / g_; air = jnp.array(st["air"]); cA, cB = jnp.array(st["cA"]), jnp.array(st["cB"]); gnd = 1 - air
    # in the air: free fall, and no turning out of nothing
    rel = pts - cm[:, None]; vr = vel - (vel * m[None, :, None]).sum(1)[:, None]; Hm = (jnp.cross(rel, vr) * m[None, :, None]).sum(1); dH = d1(Hm)
    J["fall"] = (air[:, None] * ((ac + jnp.array([0, g_, 0])) / g_) ** 2).sum(1).mean() * 400; J["spin"] = (air[:, None] * (dH / 6e3) ** 2).sum(1).mean() * 30
    # on the ground: pressure under the feet that stand, no pulling at the floor
    ay = acc[:, :, 1] + g_; Fz = jnp.maximum(.12, Fy) * g_; zx = ((ay * pts[:, :, 0] - acc[:, :, 0] * pts[:, :, 1]) * m).sum(1) / Fz; zz = ((ay * pts[:, :, 2] - acc[:, :, 2] * pts[:, :, 1]) * m).sum(1) / Fz
    fa = g("fA") + jnp.array([.6, 0, -5.5]); fb = g("fB") + jnp.array([-.6, 0, -5.5]); u = fb - fa; L2 = (u[:, 0] ** 2 + u[:, 2] ** 2) + 1; lam = ((zx - fa[:, 0]) * u[:, 0] + (zz - fa[:, 2]) * u[:, 2]) / L2; lam = jnp.clip(lam, jnp.where(cA > .5, 0., 1.), jnp.where(cB > .5, 1., 0.)); q = fa + u * lam[:, None]
    J["press"] = (gnd * (hinge((jnp.abs(zx - q[:, 0]) - 3.0) / 4) + hinge((jnp.abs(zz - q[:, 2]) - 5.5) / 5))).mean() * 6; J["pull"] = (gnd * hinge(.12 - Fy)).mean() * 200; J["hit"] = (hinge(Fy - 1.0) + .25 * (Fy - 1) ** 2 * gnd).mean() * W["hit"]
    J["slip"] = (gnd * hinge(jnp.abs(ac[:, 0]) / g_ - .35 * jnp.maximum(.2, Fy))).mean() * 60; ty = ((pts[:, :, 2] - zz[:, None]) * acc[:, :, 0] - (pts[:, :, 0] - zx[:, None]) * acc[:, :, 2]) @ m; J["twist"] = (hinge(jnp.abs(ty) / 1.2e3 - .7)).mean() * 6
    # little force in arms, neck and back. Arm: weight and inertia of its five points about shoulder, elbow, wrist
    grav = jnp.array([0, g_, 0]); i0 = 14
    for a, k in (("A", 0), ("B", 1)):
        s_ = i0 + k * 10; Q, qa, mm = pts[:, s_:s_ + 5], acc[:, s_:s_ + 5] + grav, m[s_:s_ + 5]
        for nm, J_, n, sc in (("S", o["S" + a], 0, 900.), ("E", o["E" + a], 2, 260.), ("W", o["W" + a], 4, 45.)): tq = (jnp.cross(Q[:, n:] - J_[:, None], qa[:, n:]) * mm[None, n:, None]).sum(1) / sc; J["t" + nm] = J.get("t" + nm, 0) + (tq ** 2).sum(1).mean() * W["t" + nm]; J["r" + nm] = J.get("r" + nm, 0) + ((d1(tq) / 9) ** 2).sum(1).mean() * W["r" + nm]
    up = [i for i in range(12) if i % 3 != 0] + [12, 13] + list(range(i0, i0 + 5)) + list(range(i0 + 10, i0 + 15)); up = jnp.array(up); tb = (jnp.cross(pts[:, up] - (o["base"] + 9 * o["P"][:, :, 1])[:, None], acc[:, up] + grav) * m[None, up, None]).sum(1) / 5e3; J["back"] = (tb ** 2).sum(1).mean() * W["back"]; J["rback"] = ((d1(tb) / 10) ** 2).sum(1).mean() * W["back"] * .6
    # joints within what a body can do and likes to do
    for n_, lim in (("prot", (17, 7, 13)), ("lrot", (14, 8, 11)), ("trot", (15, 8, 11)), ("hrot", (30, 9, 14))): e = g(n_) / D2R; J["lim"] = J.get("lim", 0) + sum(hinge((jnp.abs(e[:, i]) - l) / 4).mean() for i, l in enumerate(lim)) * 3
    J["spine"] = (((g("lrot") - g("trot")) / D2R / 5) ** 2).sum(1).mean() * .12
    for a, sd in (("A", -1), ("B", 1)):
        J["reach"] = J.get("reach", 0) + (hinge((o["D" + a] - 82.2) / .7) + hinge((66 - o["D" + a]) / 8) * .5).mean() * 8; cl = g("cl" + a); ua, fa_, ha = o["ua" + a], o["fa" + a], o["ha" + a]; C = o["C"]; ce = (ua * fa_).sum(1); lift = jnp.clip((ua * C[:, :, 1]).sum(1) + .55, 0, 2)
        J["clav"] = J.get("clav", 0) + (((cl[:, 0] - 2.6 * lift) / 1.2) ** 2 + ((cl[:, 1] - .8) / 1.6) ** 2).mean() * .5
        # elbows soft, never locked and never sharp; they bend forward and their point looks down and out
        J["elb"] = J.get("elb", 0) + (hinge((ce - .955) / .03) + hinge((.28 - ce) / .2)).mean() * 3; out = C[:, :, 0] * sd; bend = nz(fa_ - ua * ce[:, None]); J["hinge"] = J.get("hinge", 0) + (hinge(.15 - (bend * C[:, :, 2]).sum(1) - .55 * (bend * C[:, :, 1]).sum(1) - .25 * (bend * -out).sum(1))).mean() * 6; J["pt"] = J.get("pt", 0) + (hinge(.02 - (ua * out).sum(1))).mean() * 60; low_ = jnp.clip(-(ua * C[:, :, 1]).sum(1) * 1.6 - .5, 0, 1); J["elbow"] = J.get("elbow", 0) + (low_ * hinge((ua * out).sum(1) - .30)).mean() * 12 * W["el"] + hinge(-.30 - (ua * C[:, :, 2]).sum(1)).mean() * 14 * W["el"]
        cw = (ha * fa_).sum(1); J["wrist"] = J.get("wrist", 0) + (hinge((.80 - cw) / .1)).mean() * 3
        hd = o["W" + a] - o["pel"]; dx, dz = (hd * o["P"][:, :, 0]).sum(1) / 21., (hd * o["P"][:, :, 2]).sum(1) / 17.; low = jax.nn.sigmoid(((o["N"] - o["W" + a])[:, 1] - 16) / 5); J["skin"] = J.get("skin", 0) + (low * hinge(1.0 - jnp.sqrt(dx ** 2 + dz ** 2 + 1e-6))).mean() * 60
        # feet
        con, pos = jnp.array(st["c" + a]), jnp.array(st["x" + a]); q = g("f" + a); J["plant"] = J.get("plant", 0) + (con[:, None] * (q - pos) ** 2).sum(1).mean() * 60; J["floor"] = J.get("floor", 0) + (hinge(-q[:, 1]) + hinge(-o["heel" + a][:, 1] + .2)).mean() * 30; J["pit"] = J.get("pit", 0) + (jnp.array(st["pw" + a]) * (g("p" + a)[:, 0] - jnp.array(st["pt" + a])) ** 2).mean() * 6
        sw = (1 - con) * gnd; J["clear"] = J.get("clear", 0) + (sw * hinge((3.4 * jnp.sin(jnp.pi * jnp.array(st["sw" + a])) - q[:, 1]) / 2)).mean() * 4; J["neat"] = J.get("neat", 0) + sum((b_ * (((q - v_) / jnp.array([4., 2.5, 5.])) ** 2).sum(1)).sum() / b_.sum() for b_, v_ in st["F"][a]) * W["foot"]
    for a in "AB": q = g("f" + a); v_ = d1(q); J["scuff"] = J.get("scuff", 0) + (jnp.exp(-jnp.maximum(0., q[:, 1]) / .9) * ((v_[:, 0] ** 2 + v_[:, 2] ** 2) / 12. ** 2)).mean() * W["scuff"]   # a foot near the stones does not travel: first it lifts
    J["kiss"] = hinge((13.5 - jnp.sqrt(((g("fA") - g("fB")) ** 2).sum(1) + 1e-6)) / 2).mean() * 4
    # the poses
    for k in st["K"]:
        w = jnp.array(k["b"]); s = lambda v: (w * v).sum() / w.sum() * k["ww"]
        for a, sd in (("A", -1), ("B", 1)):
            if k[a] is None: continue
            h = o["W" + a] - o["N"]; C = o["C"]; hx, hy, hz = (h * C[:, :, 0]).sum(1) * sd, (h * C[:, :, 1]).sum(1), (h * C[:, :, 2]).sum(1); tx, ty_, tz = k[a]; e = p["arms"]; base = (24., -54., 14.); tx, ty_, tz = [b_ + (v - b_) * e for v, b_ in zip((tx, ty_, tz), base)]
            J["hand"] = J.get("hand", 0) + s(((hx - tx) / 5) ** 2 + ((hy - ty_) / 5) ** 2 + ((hz - tz) / 7) ** 2) * W["hand"]
        for n_, F in (("P", "P"), ("C", "C"), ("H", "H")):
            if k[n_] is None: continue
            F_ = o[F]; yw = jnp.arctan2(F_[:, 0, 2], F_[:, 2, 2]); rl = jnp.arctan2(-F_[:, 0, 1], F_[:, 1, 1]); pt = jnp.arctan2(-F_[:, 1, 2], jnp.sqrt(F_[:, 0, 2] ** 2 + F_[:, 2, 2] ** 2)); e = p["amp"]; q = [v * D2R for v in k[n_]]; bias = p["stoop"] * D2R if n_ != "P" else 0.; J["pose"] = J.get("pose", 0) + s(((yw - q[0] * e) / .06) ** 2 + ((rl - q[1] * e) / .045) ** 2 + ((pt - q[2] * e - bias) / .06) ** 2) * W["pose"]
        if k["y"] is not None: J["dip"] = J.get("dip", 0) + s(((o["pel"][:, 1] - (93.0 + k["y"] * p["dip"])) / 1.6) ** 2) * W["dip"]
    # nothing jumps
    j = (B3 @ c); sc = jnp.concatenate([jnp.full(n, v) for n, v in zip(NAMES.values(), (5e3, 60, 45, 45, 60, 400, 400, 170, 230, 300, 170, 230, 300, 2.4e4, 2.4e4, 700, 700))]); J["jerk"] = ((j / sc) ** 2).sum(1).mean() * W["jerk"]
    J["tidy"] = sum(((jnp.sqrt((g(k) ** 2).sum(1)) - 1) ** 2).mean() for k in ("uaA", "faA", "haA", "uaB", "faB", "haB")) * 2; J["hairline"] = ((g("hrot")[:, 1] / .12) ** 2).mean() * .3
    return J if parts else sum(J.values())
WT = dict(scuff=.9, foot=.35, el=2.2, hit=1.6, tS=.55, tE=.5, tW=.35, rS=.30, rE=.32, rW=.30, back=.5, hand=.42, pose=.20, dip=.55, jerk=.018)
def start(p, st):
    x = np.zeros((N, NV)); s = lambda k, v: x.__setitem__((slice(None), slice(*OFF[k])), v); per = lambda F, V: np.stack([np.interp(f, np.r_[np.array(F) - 8, F, np.array(F) + 8], np.tile(np.array(V, float)[:, i], 3)) for i in range(np.array(V).shape[1])], 1)
    q = p["step"]; s("pel", per([1.0, 1.7, 3.6, 4.4, 5.0, 5.7, 7.6, 8.4], [(-.55 * q, 90, 1), (-q, 90, 3), (-q, 99, 3), (-q - 6, 85, 4), (-.45 * q, 90, 2), (0, 90, 0), (0, 99, 0), (6, 85, 4)]))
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
    c0 = start(p, st) if c0 is None else c0; fg = jax.jit(jax.value_and_grad(lambda c: cost(c, p, st, W))); sc = np.repeat(1.0, NC * NV)
    pre = np.concatenate([np.full(n, v) for n, v in zip(NAMES.values(), (8, .1, .1, .1, .15, 1, 1, .3, .3, .3, .3, .3, .3, 8, 8, .3, .3))]); pre = np.tile(pre, NC)
    def F(z): v, g = fg(jnp.array(z * pre)); return float(v), np.array(g) * pre
    r = minimize(F, c0.ravel() / pre, jac=True, method="L-BFGS-B", options=dict(maxiter=it, maxcor=40, maxfun=it * 2)); c = (r.x * pre).reshape(NC, NV)
    if log: J = cost(jnp.array(c), p, st, W, True); print("cost %.3f after %d | " % (r.fun, r.nit) + " ".join("%s %.3f" % (k, float(v)) for k, v in sorted(J.items(), key=lambda q: -float(q[1])) if float(v) > .004))
    return c, p, st
BASE = dict(step=STEP, hop1=(3.33, 3.95), hop2=(7.33, 7.95), out=.42, sh=.90, k=.945, amp=1.0, arms=1.0, dip=1.0, stoop=0.0)
if __name__ == "__main__":
    import time; t = time.time(); c, p, st = solve(BASE, it=int(sys.argv[1]) if len(sys.argv) > 1 else 700); print("%.0f s" % (time.time() - t)); np.savez(os.path.join(os.environ.get("OUT", "/tmp"), "dance.npz"), c=c, x=np.array(B0 @ c), p=json.dumps(p))
