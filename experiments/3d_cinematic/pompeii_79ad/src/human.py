"""
HUMANS. Anatomy comes from the MakeHuman hm08 base mesh and its morph targets (CC0). Everything after that is ours:
stylised proportions, posing (linear blend skinning in numpy on the 163-bone 'default' rig) and a face rig made of
34 expression units plus a real jaw hinge. A pose is a pure function of its inputs: no state between frames.
World: metres, x right (character's left is +x), -y is the way the character faces, z up.
"""
import json, gzip, os, functools
import numpy as np
from paths import MPFB

NBODY = 13380

def to_world(v):                       # MakeHuman: decimetres, y up, facing +z
    v = np.asarray(v, float)
    return np.stack([v[..., 0], -v[..., 2], v[..., 1]], -1) * 0.1

@functools.lru_cache(None)
def base():
    v, vt, faces, fuv, grp = [], [], [], [], []
    cur = None
    for l in open(f'{MPFB}/3dobjs/base.obj'):
        if l.startswith('v '): v.append([float(a) for a in l.split()[1:4]])
        elif l.startswith('vt '): vt.append([float(a) for a in l.split()[1:3]])
        elif l.startswith('g '): cur = l[2:].strip()
        elif l.startswith('f '):
            p = [q.split('/') for q in l.split()[1:]]
            faces.append([int(q[0]) - 1 for q in p]); fuv.append([int(q[1]) - 1 for q in p]); grp.append(cur)
    return dict(v=np.array(v), vt=np.array(vt), f=np.array(faces), fuv=np.array(fuv), g=np.array(grp))

@functools.lru_cache(None)
def target(path):
    ids, d = [], []
    with gzip.open(f'{MPFB}/targets/{path}.target.gz', 'rt') as fh:
        for l in fh:
            if not l.strip() or l[0] in '#"': continue
            a = l.split(); ids.append(int(a[0])); d.append([float(x) for x in a[1:4]])
    return np.array(ids, int), np.array(d).reshape(-1, 3)

def add(v, path, w):
    if abs(w) < 1e-6: return
    i, d = target(path); v[i] += d * w

def tri(x, stops):                     # piecewise-linear weights over named stops
    names = [s[1] for s in stops]; xs = [s[0] for s in stops]
    x = min(max(x, xs[0]), xs[-1]); out = {}
    for k in range(len(xs) - 1):
        if xs[k] <= x <= xs[k + 1]:
            u = (x - xs[k]) / (xs[k + 1] - xs[k]); out[names[k]] = 1 - u; out[names[k + 1]] = u; break
    return {k: w for k, w in out.items() if w > 1e-6}

def shape(p):
    """p: gender 0..1 (male), age 0..1 (0.1875 child, 0.5 young, 1 old), muscle, weight, race dict, height, detail dict."""
    v = base()['v'].copy()
    G = tri(p.get('gender', 1), [(0, 'female'), (1, 'male')])
    A = tri(p.get('age', .5), [(0, 'baby'), (.1875, 'child'), (.5, 'young'), (1, 'old')])
    M = tri(p.get('muscle', .5), [(0, 'minmuscle'), (.5, 'averagemuscle'), (1, 'maxmuscle')])
    W = tri(p.get('weight', .5), [(0, 'minweight'), (.5, 'averageweight'), (1, 'maxweight')])
    R = p.get('race', {'caucasian': 1})
    H = p.get('height', .5)
    for g, wg in G.items():
        for a, wa in A.items():
            for r, wr in R.items(): add(v, f'macrodetails/{r}-{g}-{a}', wg * wa * wr)
            for m, wm in M.items():
                for w, ww in W.items():
                    add(v, f'macrodetails/universal-{g}-{a}-{m}-{w}', wg * wa * wm * ww)
                    if abs(H - .5) > 1e-3:
                        n = 'maxheight' if H > .5 else 'minheight'
                        add(v, f'macrodetails/height/{g}-{a}-{m}-{w}-{n}', wg * wa * wm * ww * abs(H - .5) * 2)
    for k, w in p.get('detail', {}).items():
        if k.startswith('*'): add(v, k[1:].replace('?', 'l'), w); add(v, k[1:].replace('?', 'r'), w)
        else: add(v, k, w)
    return v

# ---------------------------------------------------------------- expression units (l/r are the character's own)
EU = {
 'closeL': 'eye-left-closure', 'closeR': 'eye-right-closure', 'wideL': 'eye-left-opened-up', 'wideR': 'eye-right-opened-up',
 'slitL': 'eye-left-slit', 'slitR': 'eye-right-slit',
 'browDnL': 'eyebrows-left-down', 'browDnR': 'eyebrows-right-down', 'browOutL': 'eyebrows-left-extern-up', 'browOutR': 'eyebrows-right-extern-up',
 'browInL': 'eyebrows-left-inner-up', 'browInR': 'eyebrows-right-inner-up', 'browUpL': 'eyebrows-left-up', 'browUpR': 'eyebrows-right-up',
 'compress': 'mouth-compression', 'smile': 'mouth-corner-puller', 'depRetr': 'mouth-depression-retraction', 'depress': 'mouth-depression',
 'elev': 'mouth-elevation', 'evert': 'mouth-eversion', 'mouthOpen': 'mouth-open', 'part': 'mouth-parling', 'partLate': 'mouth-part-later',
 'protrude': 'mouth-protusion', 'purse': 'mouth-pursing', 'retract': 'mouth-retraction', 'upRetr': 'mouth-upward-retraction',
 'platysma': 'neck-platysma', 'noseComp': 'nose-compression', 'noseDep': 'nose-depression',
 'flareL': 'nose-left-dilatation', 'flareR': 'nose-right-dilatation', 'sneerL': 'nose-left-elevation', 'sneerR': 'nose-right-elevation'}
PAIR = ['close', 'wide', 'slit', 'browDn', 'browOut', 'browIn', 'browUp', 'flare', 'sneer']

def expand(e):
    o = {}
    for k, w in e.items():
        if k in PAIR: o[k + 'L'] = o.get(k + 'L', 0) + w; o[k + 'R'] = o.get(k + 'R', 0) + w
        else: o[k] = o.get(k, 0) + w
    return o

# ---------------------------------------------------------------- rotations
def rot(axis, a):
    axis = np.asarray(axis, float); axis = axis / (np.linalg.norm(axis) + 1e-12); x, y, z = axis; c, s = np.cos(a), np.sin(a); C = 1 - c
    return np.array([[c + x*x*C, x*y*C - z*s, x*z*C + y*s], [y*x*C + z*s, c + y*y*C, y*z*C - x*s], [z*x*C - y*s, z*y*C + x*s, c + z*z*C]])
def eul(x=0, y=0, z=0):                # degrees; world axes, z (yaw) last
    r = np.radians; return rot((0, 0, 1), r(z)) @ rot((0, 1, 0), r(y)) @ rot((1, 0, 0), r(x))

@functools.lru_cache(None)
def rig_def():
    r = json.load(open(f'{MPFB}/rigs/standard/rig.default.json')); B = r.get('bones', r)
    order, left = [], dict(B)
    while left:
        for k in list(left):
            p = left[k]['parent']
            if not p or p in order: order.append(k); del left[k]
    W = json.load(open(f'{MPFB}/rigs/standard/weights.default.json'))['weights']
    n = 19158; M = np.zeros((n, len(order)), np.float32)
    for j, k in enumerate(order):
        for i, w in W.get(k, []): M[i, j] = w
    # any vertex without weights follows the head
    s = M.sum(1); M[s < 1e-6, order.index('head')] = 1; M /= M.sum(1, keepdims=True)
    return B, order, M

@functools.lru_cache(None)
def joint_cubes():
    b = base(); out = {}
    for g in np.unique(b['g']):
        if g.startswith('joint'): out[g] = np.unique(b['f'][b['g'] == g])
    return out

class Human:
    def __init__(s, params):
        s.p = params; mh = shape(params); s.mh = mh
        s.scale = params.get('scale', 1.0)
        s.rest = to_world(mh) * s.scale
        ground = s.rest[:NBODY, 2].min(); s.rest[:, 2] -= ground
        B, s.order, s.W = rig_def(); s.ix = {k: i for i, k in enumerate(s.order)}
        J = joint_cubes(); s.head, s.tail, s.parent = [], [], []
        def pos(e):
            c = e.get('cube_name')
            if e.get('strategy') == 'VERTEX': return s.rest[e['vertex_index']]
            if e.get('strategy') == 'MEAN': return s.rest[e['vertex_indices']].mean(0)
            return s.rest[J[c]].mean(0)
        for k in s.order:
            s.head.append(pos(B[k]['head'])); s.tail.append(pos(B[k]['tail'])); s.parent.append(s.ix[B[k]['parent']] if B[k]['parent'] else -1)
        s.head = np.array(s.head); s.tail = np.array(s.tail)
        top = np.argsort(-s.W, 1)[:, :6]; s.wi = top; s.ww = np.take_along_axis(s.W, top, 1); s.ww /= s.ww.sum(1, keepdims=True)
        # expression deltas (metres)
        s.exp = {}
        k = s.scale * params.get('expScale', 1.0)
        for name, f in EU.items():
            i, d = target('expression/units/caucasian/' + f); s.exp[name] = (i, to_world(d) * k)
        s.jaw_pivot = None

    def morph(s, e):
        """rest-pose vertices with an expression applied."""
        v = s.rest.copy()
        for k, w in expand(e).items():
            if k in s.exp and abs(w) > 1e-5: i, d = s.exp[k]; v[i] += d * w
        return v

    def fk(s, pose, root=None):
        """pose: bone -> 3x3 rotation about the bone head in WORLD axes, relative to its parent. Returns 3x4 skin matrices."""
        n = len(s.order); R = np.zeros((n, 3, 3)); P = np.zeros((n, 3))
        for j, k in enumerate(s.order):
            q = s.parent[j]; L = pose.get(k)
            if q < 0:
                R[j] = np.eye(3) if L is None else L; P[j] = s.head[j]
                if root is not None: R[j] = root[0] @ R[j]; P[j] = np.asarray(root[1]) + root[0] @ (s.head[j] * 1.0)
            else:
                R[j] = R[q] if L is None else R[q] @ L
                P[j] = P[q] + R[q] @ (s.head[j] - s.head[q])
        return R, P

    def fkw(s, RW, root, extra=None, yaw=None, local=None):
        """RW: bone -> WORLD rotation; missing bones follow their parent. extra: bone -> additional rotation (world axes, applied on top and
        inherited by the children). root: world position of the hips. yaw: 3x3 heading applied to everything."""
        n = len(s.order); R = np.zeros((n, 3, 3)); P = np.zeros((n, 3)); X = np.zeros((n, 3, 3)); extra = extra or {}; local = local or {}
        for j, k in enumerate(s.order):
            q = s.parent[j]; x = extra.get(k); X[j] = (np.eye(3) if q < 0 else X[q]); X[j] = X[j] if x is None else X[j] @ x
            if k in RW: R[j] = X[j] @ RW[k]
            else: R[j] = (np.eye(3) if q < 0 else R[q]) if x is None else (np.eye(3) if q < 0 else R[q]) @ (R[q].T @ X[q] @ x @ X[q].T @ R[q] if q >= 0 else x)
            if k in local: R[j] = R[j] @ local[k]                          # rest-pose axes: fingers, jaw, eyes
            if q < 0: hips = s.head[s.ix['spine05']]; P[j] = np.asarray(root) + R[j] @ (s.head[j] - hips)
            else: P[j] = P[q] + R[q] @ (s.head[j] - s.head[q])
        if yaw is not None: R = np.einsum('ij,njk->nik', yaw, R); P = P @ yaw.T
        return R, P

    def skin(s, v, R, P, idx=None):
        wi, ww = (s.wi, s.ww) if idx is None else (s.wi[idx], s.ww[idx])
        T = P - np.einsum('nij,nj->ni', R, s.head)
        A = np.einsum('vk,vkij->vij', ww, R[wi]); t = np.einsum('vk,vki->vi', ww, T[wi])
        return np.einsum('vij,vj->vi', A, v) + t
