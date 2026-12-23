"""Motion capture (CMU Graphics Lab Motion Capture Database, BVH conversion by B. Hahne) retargeted to our rig."""
import functools, numpy as np
from paths import CMU
from scipy.spatial.transform import Rotation as Ro
from scipy.ndimage import gaussian_filter1d

@functools.lru_cache(None)
def bvh(name):
    L = open(f'{CMU}/data/{int(name.split("_")[0]):03d}/{name}.bvh').read().split('\n'); J, stack, i = [], [], 0; cur = None; end = False
    while not L[i].startswith('MOTION'):
        t = L[i].split()
        if t and t[0] in ('ROOT', 'JOINT'): J.append(dict(n=t[1], p=stack[-1] if stack else -1, c=[])); cur = len(J) - 1
        elif t and t[0] == 'End': end = True
        elif t and t[0] == '{': stack.append(cur if not end else -9)
        elif t and t[0] == '}':
            if stack.pop() == -9: end = False
        elif t and t[0] == 'OFFSET':
            if end: J[cur]['end'] = np.array([float(a) for a in t[1:]])
            else: J[cur]['o'] = np.array([float(a) for a in t[1:]])
        elif t and t[0] == 'CHANNELS': J[cur]['c'] = t[2:]
        i += 1
    n = int(L[i + 1].split()[1]); D = np.array([[float(a) for a in l.split()] for l in L[i + 3:i + 3 + n]]); k = 0; W, P = [], []
    M = np.array([[1, 0, 0], [0, 0, -1], [0, 1, 0]], float)                # y-up to our world
    for j in J:
        c = j['c']; d = D[:, k:k + len(c)]; k += len(c); r = d[:, -3:]; R = Ro.from_euler('ZYX', r, degrees=True).as_matrix(); off = np.broadcast_to(j['o'], (n, 3))
        if j['p'] < 0: W.append(R); P.append(d[:, :3] + off * 0)
        else: q = j['p']; W.append(W[q] @ R); P.append(P[q] + np.einsum('nij,nj->ni', W[q], off))
    ends = {a: P[a] + np.einsum('nij,j->ni', W[a], J[a]['end']) for a in range(len(J)) if 'end' in J[a]}
    names = [j['n'] for j in J]; W = np.array(W); W = np.einsum('ij,anjk,lk->anil', M, W, M); P = np.einsum('ij,anj->ani', M, np.array(P)); ends = {names[a]: e @ M.T for a, e in ends.items()}
    return dict(names=names, W=W, P=P, n=n, ends=ends, kids={names[a]: [names[b] for b in range(len(J)) if J[b]['p'] == a] for a in range(len(J))})

MAP = {'root': 'Hips', 'spine05': 'Hips', 'spine04': 'LowerBack', 'spine03': 'LowerBack', 'spine02': 'Spine', 'spine01': 'Spine1', 'neck01': 'Neck', 'neck02': 'Neck', 'neck03': 'Neck1', 'head': 'Head'}
for a, b in (('L', 'Left'), ('R', 'Right')):
    MAP.update({f'clavicle.{a}': f'{b}Shoulder', f'shoulder01.{a}': f'{b}Shoulder', f'upperarm01.{a}': f'{b}Arm', f'upperarm02.{a}': f'{b}Arm', f'lowerarm01.{a}': f'{b}ForeArm', f'lowerarm02.{a}': f'{b}ForeArm', f'wrist.{a}': f'{b}Hand',
                f'pelvis.{a}': 'Hips', f'upperleg01.{a}': f'{b}UpLeg', f'upperleg02.{a}': f'{b}UpLeg', f'lowerleg01.{a}': f'{b}Leg', f'lowerleg02.{a}': f'{b}Leg', f'foot.{a}': f'{b}Foot'})
CHILD = {'LeftArm': 'LeftForeArm', 'LeftForeArm': 'LeftHand', 'LeftUpLeg': 'LeftLeg', 'LeftLeg': 'LeftFoot'}; CHILD.update({k.replace('Left', 'Right'): v.replace('Left', 'Right') for k, v in list(CHILD.items())})

def align(a, b):
    a = a / np.linalg.norm(a); b = b / np.linalg.norm(b); v = np.cross(a, b); c = a @ b; K = np.array([[0, -v[2], v[1]], [v[2], 0, -v[0]], [-v[1], v[0], 0]]); return np.eye(3) + K + K @ K / (1 + c + 1e-9)

class Clip:
    """world rotations for our rig at any time. t in seconds of the clip."""
    def __init__(s, hum, name, smooth=1.5, foot='auto'):
        s.h = hum; m = bvh(name); s.m = m; ix = {k: i for i, k in enumerate(m['names'])}; s.n = m['n']; W, P = m['W'], m['P']
        s.fps = 120.0; s.bones = [b for b in hum.order if b in MAP]; hi = hum.ix; src_leg = P[ix['Hips']][0][2] - min(P[ix['LeftFoot']][0][2], P[ix['RightFoot']][0][2]); tgt = hum.head[hi['upperleg01.L']][2] - hum.head[hi['foot.L']][2]; s.k = tgt / src_leg * 1.02
        Rw = np.zeros((s.n, len(s.bones), 3, 3))
        for j, b in enumerate(s.bones):
            q = MAP[b]; D = np.einsum('nij,kj->nik', W[ix[q]], W[ix[q]][0]); A = np.eye(3)
            if q in CHILD:
                c = CHILD[q]; sd = P[ix[c]][0] - P[ix[q]][0]; side = b[-1]; base = b.split('.')[0][:-2]; h0 = hum.head[hi[f'{base}01.{side}']]; nxt = {'upperarm': f'lowerarm01.{side}', 'lowerarm': f'wrist.{side}', 'upperleg': f'lowerleg01.{side}', 'lowerleg': f'foot.{side}'}[base]; A = align(hum.head[hi[nxt]] - h0, sd)
            elif q.endswith('Hand'):
                A = align(hum.head[hi[f'finger3-1.{b[-1]}']] - hum.head[hi[b]], P[ix[q.replace('Hand', 'FingerBase')]][0] - P[ix[q]][0] if np.linalg.norm(P[ix[q.replace('Hand', 'FingerBase')]][0] - P[ix[q]][0]) > 1e-3 else P[ix[q]][0] - P[ix[q.replace('Hand', 'ForeArm')]][0])
            Rw[:, j] = D @ A
        q = Ro.from_matrix(Rw.reshape(-1, 3, 3)).as_quat().reshape(s.n, -1, 4)
        for i in range(1, s.n): f = (q[i] * q[i - 1]).sum(-1) < 0; q[i][f] *= -1
        s.q = q; s.q[1:] = gaussian_filter1d(q[1:], smooth, axis=0, mode='nearest') if smooth else q[1:]; s.q /= np.linalg.norm(s.q, axis=-1, keepdims=True)
        s.pos = P[ix['Hips']] * s.k; s.pos[1:] = gaussian_filter1d(s.pos[1:], smooth, axis=0, mode='nearest') if smooth else s.pos[1:]
        s.len = (s.n - 2) / s.fps
    def world(s, t):
        x = np.clip(t * s.fps, 1, s.n - 1.001); i = int(x); u = x - i; j = min(i + 1, s.n - 1); q = s.q[i] * (1 - u) + s.q[j] * u; q /= np.linalg.norm(q, axis=-1, keepdims=True); R = Ro.from_quat(q).as_matrix(); return dict(zip(s.bones, R)), s.pos[i] * (1 - u) + s.pos[j] * u

def cyc(clip, t0, t1):
    """a clip window that loops: returns f(t) with the root travel accumulated and the seam cross-faded."""
    L = t1 - t0; a, pa = clip.world(t0); b, pb = clip.world(t1); step = pb - pa; step[2] = 0; X = .22 * L
    def f(t):
        n = np.floor(t / L); u = t - n * L; R, p = clip.world(t0 + u); p = p + step * n
        if u > L - X:                                              # blend towards the next pass
            w = (u - (L - X)) / X; w = w * w * (3 - 2 * w); R2, p2 = clip.world(t0 + u - L); p2 = p2 + step * (n + 1)
            if t0 + u - L < 1 / clip.fps: return R, p
            for k in R: m = R[k] * (1 - w) + R2[k] * w; U, _, V = np.linalg.svd(m); R[k] = U @ V
            p = p * (1 - w) + p2 * w
        return R, p
    f.step = step; f.L = L; return f
