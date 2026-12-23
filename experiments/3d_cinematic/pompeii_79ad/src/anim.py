"""Staging helpers: gait loops found in the capture, headings, look-at, two-bone arm IK, easing, and the Actor that ties a person to a motion."""
import numpy as np, functools
from scipy.spatial.transform import Rotation as Ro
from human import eul, rot
from mocap import Clip, align
def sm(a, b, x): u = np.clip((x - a) / (b - a), 0, 1); return u * u * (3 - 2 * u)
def key(t, *ks):
    """smooth keys: (time, value) pairs, values scalars or vectors, monotone cubic."""
    from scipy.interpolate import PchipInterpolator as PI
    T = [k[0] for k in ks]; V = np.array([k[1] for k in ks], float); return PI(T, V, axis=0)(np.clip(t, T[0], T[-1]))
def wob(t, seed, f=1., k=1.): r = np.random.default_rng(seed).uniform(0, 6.28, 4); return k * (np.sin(t * f * 6.28 + r[0]) * .5 + np.sin(t * f * 6.28 * 1.71 + r[1]) * .3 + np.sin(t * f * 6.28 * 2.9 + r[2]) * .2)
def slerp(A, B, w): return A @ Ro.from_rotvec(Ro.from_matrix(A.T @ B).as_rotvec() * w).as_matrix()
def head_of(R): v = R @ np.array([0, -1., 0]); return np.arctan2(v[0], -v[1])                         # yaw of a facing direction; 0 faces -y
def yawm(a): return rot((0, 0, 1), a)
def look_R(d, roll=0.): d = np.asarray(d, float) / np.linalg.norm(d); y = np.arctan2(d[0], -d[1]); p = np.arcsin(np.clip(d[2], -1, 1)); return yawm(y) @ rot((1, 0, 0), -p) @ rot((0, 1, 0), roll)

def best_loop(c, lo, hi, t0=.1):
    q = c.q; n = c.n; best = None; a0 = int(t0 * c.fps)
    for a in range(a0, n - int(lo * c.fps) - 4, 4):
        for L in range(int(lo * c.fps), min(int(hi * c.fps), n - a - 3), 2): 
            d = (1 - np.abs((q[a] * q[a + L]).sum(-1))).sum() + (1 - np.abs((q[a + 3] * q[a + L + 3]).sum(-1))).sum()
            if best is None or d < best[0]: best = (d, a, L)
    return best[1] / c.fps, best[2] / c.fps
@functools.lru_cache(None)
def _clip(hid, name): return Clip(_H[hid], name)
_H = {}
def clip(h, name): _H[id(h)] = h; return _clip(id(h), name)
def gait(h, name, kind='run', start=(0, 0), toward=(0, -1), t_ref=0., rate=1., phase=0.):
    """endless locomotion: at time t_ref the hips are over `start`, travelling `toward`."""
    c = clip(h, name); a, L = best_loop(c, *((.60, .86) if kind == 'run' else (.90, 1.32))); 
    def raw(t):
        n = np.floor(t / L); u = t - n * L; R, p = c.world(a + u); w = sm(.70 * L, L, u)
        R0, p0 = c.world(a); R1, p1 = c.world(a + L); st = p1 - p0; st = st * [1, 1, 0]
        if w > 0 and a + u - L > 1 / c.fps: R2, p2 = c.world(a + u - L); p2 = p2 + st; R = {k: slerp(R[k], R2[k], w) for k in R}; p = p * (1 - w) + p2 * w
        elif w > 0: R = {k: slerp(R[k], R0[k] if u > .97 * L else R[k], w * (u / L)) for k in R}
        return R, p + st * n, st
    _, p0, st = raw(phase * L); y = yawm(np.arctan2(toward[0], -toward[1]) - np.arctan2(st[0], -st[1])); at = np.array([start[0], start[1], 0]) - y @ (p0 * [1, 1, 0]); sp = np.linalg.norm(st) / L * rate
    def f(t): R, p, _ = raw(phase * L + (t - t_ref) * rate); return dict(RW=R, root=p, yaw=y, at=at)
    f.speed = sp; f.period = L / rate; return f
def stand(h, name, at, facing, t0=0., rate=1., keep=True, drift=0.):
    """play a clip on the spot: hips over `at` at t=0, facing (degrees, 0 = towards -y; or a function of t)."""
    c = clip(h, name); R0, p0 = c.world(t0); h0 = head_of(R0['root'])
    def f(t):
        R, p = c.world(t0 + t * rate); fc = facing(t) if callable(facing) else facing; y = yawm(np.radians(fc) - (head_of(R['root']) if callable(facing) and keep else h0)); q = (p - p0) * [1, 1, 0] * drift; a = at(t) if callable(at) else at; return dict(RW=R, root=np.array([0, 0, p[2]]), yaw=y, at=np.array([a[0], a[1], 0.]) + y @ q)
    return f

def aim_head(p, d, w=1., roll=0., neck=.45):
    """turn head and neck so that the face points along world direction d."""
    y = p['yaw']; T = look_R(d, roll); T = y.T @ T; H = p['RW']['head']; D = slerp(np.eye(3), T @ H.T, w); 
    for k, a in (('neck01', neck * .35), ('neck02', neck * .7), ('neck03', neck)): p['RW'][k] = slerp(np.eye(3), D, a) @ p['RW'][k]
    p['RW']['head'] = slerp(H, T, w); return p
def lean(p, x=0, z=0, y=0):
    """bend the spine (degrees, body axes)."""
    B = p['RW']['root']; 
    for k, a in (('spine04', .15), ('spine03', .3), ('spine02', .6), ('spine01', 1.)): R = B @ eul(x * a, y * a, z * a) @ B.T; p['RW'][k] = R @ p['RW'][k]
    R = B @ eul(x, y, z) @ B.T
    for k in list(p['RW']):
        if k.startswith(('neck', 'head', 'clavicle', 'shoulder', 'upperarm', 'lowerarm', 'wrist')): p['RW'][k] = R @ p['RW'][k]
    return p
def reach(h, p, side, target, w=1., elbow=(0, .4, -1.), hand=None):
    """two-bone IK: put the wrist at a world position. elbow: hint direction in body space. hand: world 3x3 for the hand, or None to follow the forearm."""
    R, P = h.fkw(p['RW'], p['root'], p.get('extra'), None, p.get('local')); i = h.ix; y = p['yaw']; T = y.T @ (np.asarray(target, float) - p['at']); s, e, q = [h.head[i[f'{b}.{side}']] for b in ('upperarm01', 'lowerarm01', 'wrist')]; S = P[i[f'upperarm01.{side}']]; l1, l2 = np.linalg.norm(e - s), np.linalg.norm(q - e); d = T - S; D = np.clip(np.linalg.norm(d), .08, (l1 + l2) * .995); d = d / (np.linalg.norm(d) + 1e-9)
    B = R[i['spine01']]; hint = B @ (np.asarray(elbow, float) * [1 if side == 'L' else -1, 1, 1]); hint = hint - d * (hint @ d); hint /= np.linalg.norm(hint) + 1e-9; ca = np.clip((l1 ** 2 + D ** 2 - l2 ** 2) / (2 * l1 * D), -1, 1); E = S + d * l1 * ca + hint * l1 * np.sqrt(1 - ca ** 2); W = S + d * D
    U = B @ align(e - s, B.T @ (E - S)); F = U @ align(q - e, U.T @ (W - E)); RW = p['RW']
    for b, M in ((f'upperarm01.{side}', U), (f'upperarm02.{side}', U), (f'lowerarm01.{side}', F), (f'lowerarm02.{side}', F), (f'wrist.{side}', F if hand is None else slerp(F, y.T @ hand @ np.eye(3), .85))): RW[b] = slerp(RW[b], M, w)
    return p

FEAR = dict(wide=2.0, browIn=2.2, browUp=.9, browOut=-.4, mouthOpen=.45, depRetr=.35, depress=.2, flare=1., worry=.9, wet=.8, platysma=.5)
SCREAM = dict(wide=1.6, browIn=2.0, browUp=.6, mouthOpen=.95, depRetr=.3, flare=1., worry=1., wet=.8, platysma=.7)
SMILE = dict(smile=1.05, slit=.26, upRetr=.18, browUp=.15, browOut=.25)
SMILE_BOY = dict(smile=.85, slit=.12, browUp=.30, browOut=.2)
def mixe(a, b, w): return {k: a.get(k, 0) * (1 - w) + b.get(k, 0) * w for k in set(a) | set(b)}
def blink(t, ts, L=.16): return max([np.exp(-((t - x) / (L * .36)) ** 4) for x in ts] + [0])

class Actor:
    def __init__(s, person, fn, expr=None, gaze=None, fingers=(.4, .4), mods=(), wind=None, pupil=.36, hair=None):
        s.p, s.fn, s.expr, s.gaze, s.mods, s.pupil, s.hair = person, fn, expr or (lambda t: {}), gaze or (lambda t: (0, 0)), mods, pupil, hair; s.fg = person.fingers(*fingers); s.wind = wind or (lambda f, x: np.array([.25 * np.sin(f / 23), .15 * np.sin(f / 31), 0])); s.lift = None
    def raw(s, f):
        p = s.fn(f / 60); p = dict(p, RW=dict(p['RW']), local=s.fg)
        if s.lift: p['at'] = p['at'] + np.array([0, 0, s.lift(f)])
        for m in s.mods: p = m(p, f / 60) or p
        return p
    def prepare(s, f0, f1, tag, force=False, win=12):
        s.lift = None; m = s.mods; s.mods = (); g = s.p.ground(s.raw, f0 - 41, f1, win); s.mods = m; s.lift = g; s.p.simulate(s.raw, f0, f1, s.wind, warm=40, tag=tag, force=force)
    def set(s, f):
        t = f / 60; e = s.expr(t); s.p.pose(s.raw(f), f, e, s.gaze(t), s.pupil(t) if callable(s.pupil) else s.pupil, s.hair(t) if callable(s.hair) else s.hair)
    def show(s, on):
        for o in s.p.objs: o.hide_render = not on
