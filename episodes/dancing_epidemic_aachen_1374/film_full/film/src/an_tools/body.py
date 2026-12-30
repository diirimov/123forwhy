"""What the atlas does not contain: the peripheral nerves (laid along their textbook landmarks on its bones and arteries), the outlines of the lungs, and poses: bones turn in their joints, soft parts follow smoothly.
Metres; x > 0 is HIS left, y up, z forward. Paths are written for the left side and mirrored."""
import numpy as np, functools
from scipy.spatial.transform import Rotation as Rot
from atlas import *
def one(rx): return find(rx)[0]
def cen(rx): V = verts(find(rx)); return (V.min(0) + V.max(0)) / 2
def spl(P, n=8):
    """a smooth line through the points"""
    P = np.asarray(P, float); Q = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for i in range(1, len(Q) - 2):
        a, b, c, d = Q[i - 1:i + 3]
        for u in np.arange(n) / n: o.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u ** 3))
    return np.array(o + [P[-1]])
def tube(rx, k=10, down=True):
    """middle line of a vessel"""
    V = verts(find(rx)); c = V.mean(0); e = np.linalg.eigh(np.cov((V - c).T))[1][:, 2]; t = (V - c) @ e; q = np.linspace(t.min(), t.max(), k + 1); L = [V[(t >= a) & (t <= b)].mean(0) for a, b in zip(q[:-1], q[1:]) if ((t >= a) & (t <= b)).any()]; L = np.array(L); return L if (L[0, 1] > L[-1, 1]) == down else L[::-1]
ORD = "First Second Third Fourth Fifth Sixth Seventh Eighth Ninth Tenth Eleventh Twelfth".split()
VERT = {"C1": "^Atlas$", "C2": "^Axis$", **{f"C{i}": f"^{ORD[i-1]} cervical vertebra" for i in range(3, 8)}, **{f"T{i}": f"^{ORD[i-1]} thoracic vertebra" for i in range(1, 13)}, **{f"L{i}": f"^{ORD[i-1]} lumbar vertebra" for i in range(1, 6)}}
@functools.lru_cache(None)
def vert(k): V = verts(find(VERT[k])); m = np.abs(V[:, 0]) < .02; return np.array([0, (V[:, 1].min() + V[:, 1].max()) / 2, np.median(V[m, 2])]), V[:, 1].min(), V[:, 1].max(), V[:, 2].max()
def canal(k): c, lo, hi, zf = vert(k); h = {"C": .020, "T": .031, "L": .038}[k[0]]; return np.array([0, c[1], zf - h])
def foramen(k): c = canal(k); lo = vert(k)[1]; return np.array([{"C": .014, "T": .014, "L": .019}[k[0]], lo + .004, c[2] + .008])
def ribline(n, k=14):
    V = verts(find(f"^Left {ORD[n-1].lower()} rib$")); c = np.array([0, 0, .0]); a = np.arctan2(V[:, 0], -(V[:, 2] - .01)); q = np.linspace(a.min(), a.max(), k + 1); L = [V[(a >= p) & (a <= r)] for p, r in zip(q[:-1], q[1:])]; return np.array([np.r_[(l[:, 0].min() + l[:, 0].max()) / 2, l[:, 1].min() + .003, (l[:, 2].min() + l[:, 2].max()) / 2] for l in L if len(l)])


def nerves(seed=4, twigs=True):
    """-> [dict(n name, w width in m, p points, lv level: 0 centre, 1 trunk, 2 branch, 3 twig, side)]"""
    O = []; A = lambda n, w, P, lv=1, **k: O.append(dict(n=n, w=w, p=spl(P, k.get("m", 6)), lv=lv, side=0)); f = foramen
    cord = [np.array([0, 1.535, -.040])] + [canal(k) for k in ["C2", "C3", "C4", "C5", "C6", "C7"] + [f"T{i}" for i in range(1, 13)] + ["L1"]]; O.append(dict(n="spinal cord", w=.0105, p=spl(cord, 4), lv=0, side=2))
    for j, x in enumerate((-.006, -.003, 0, .003, .006)): O.append(dict(n="cauda equina", w=.0016, p=spl([canal("L1") + [x * .3, 0, 0], canal("L3") + [x, 0, 0], canal("L5") + [x * 1.1, 0, 0], np.array([x * 1.2, .925, -.07])], 5), lv=2, side=2))
    left = len(O); ax = np.array([.118, 1.372, -.014]); cl = np.array([.066, 1.408, -.004])
    for k, dy in zip(("C5", "C6", "C7", "T1"), (.012, .006, 0, -.005)): A("brachial plexus", .0026, [canal(k), f(k), (f(k) + cl) / 2 + [0, .004, 0], cl + [0, dy * .5, 0], ax + [0, dy * .5, 0]], 1)
    for k in ("C2", "C3", "C4"): A("cervical plexus", .0018, [canal(k), f(k), f(k) + [.018, -.012, .012], f(k) + [.030, -.034, .016]], 2)
    br = tube("^Left brachial artery", 7); ul, ra = tube("^Left ulnar artery", 7), tube("^Left radial artery", 7); tip = lambda n: verts(find(f"^Distal phalanx of left {n}$")).min(0) * [0, 1, 0] + cen(f"^Distal phalanx of left {n}$") * [1, 0, 1]
    dig = lambda rx: tube(rx, 4); palm = np.array([.2535, .872, .031]); mp = lambda n: cen(f"^{n} metacarpal bone of left hand|^Left {n.lower()} metacarpal") if find(f"^{n} metacarpal bone of left hand|^Left {n.lower()} metacarpal") else None
    med = [ax] + [p + [-.003, 0, .005] for p in br[1:]] + [np.array([.219, 1.05, -.004]), np.array([.232, .985, .007]), np.array([.246, .92, .022]), palm]; A("median nerve", .0036, med)
    for rx in ("proper palmar digital artery of left index", "Lateral proper palmar digital artery of left middle", "Lateral proper palmar digital artery of left ring", "arteria radialis indicis"):
        try: d = dig(("^Left " if "arteria" in rx else ".*") + rx); A("palmar digital nerve", .0014, [palm, palm + (d[0] - palm) * .55 + [0, 0, .004]] + list(d), 2)
        except Exception: pass
    un = [ax + [-.004, -.004, -.004], np.array([.152, 1.30, -.024]), np.array([.173, 1.21, -.034]), np.array([.189, 1.135, -.050]), np.array([.196, 1.108, -.047]), np.array([.203, 1.075, -.026])] + [p + [-.005, 0, 0] for p in ul[3:]]; A("ulnar nerve", .0030, un); e = un[-1]
    d = dig("Lateral proper palmar digital artery of left little"); A("palmar digital nerve", .0014, [e, e + (d[0] - e) * .5 + [0, 0, .004]] + list(d), 2)
    A("radial nerve", .0032, [ax + [.004, .002, -.008], np.array([.146, 1.325, -.042]), np.array([.176, 1.255, -.056]), np.array([.206, 1.195, -.046]), np.array([.225, 1.145, -.026]), np.array([.231, 1.105, -.010])] + [p + [.007, 0, .001] for p in ra[2:6]] + [np.array([.283, .885, .008]), np.array([.292, .845, .018])]); A("deep radial nerve", .0018, [np.array([.231, 1.105, -.010]), np.array([.240, 1.07, -.030]), np.array([.243, 1.0, -.030]), np.array([.254, .93, -.008])], 2)
    A("musculocutaneous nerve", .0022, [ax + [.004, .004, .004], np.array([.152, 1.30, .004]), np.array([.186, 1.20, .006]), np.array([.219, 1.12, .010]), np.array([.248, 1.01, .012]), np.array([.268, .93, .022])], 2); A("axillary nerve", .0022, [ax, np.array([.142, 1.352, -.034]), np.array([.166, 1.352, -.044]), np.array([.180, 1.362, -.020])], 2)
    for n in range(1, 12): R = ribline(n); k = f"T{n}"; A("intercostal nerve", .0015, [canal(k), f(k)] + [p + [0, -.005, 0] for p in R[1:-1]], 2)
    A("subcostal nerve", .0015, [canal("T12"), f("T12"), np.array([.07, 1.09, -.045]), np.array([.115, 1.045, .005]), np.array([.10, 1.0, .055])], 2)
    A("sympathetic trunk", .0014, [np.array([.024, vert(k)[0][1], canal(k)[2] + .020]) for k in ("C3", "C6", "T2", "T5", "T8", "T11", "L2", "L4")], 2); A("vagus nerve", .0019, [np.array([.024, 1.545, -.018]), np.array([.030, 1.49, -.006]), np.array([.026, 1.43, .002]), np.array([.022, 1.375, .008]), np.array([.018, 1.33, -.016]), np.array([.010, 1.26, -.006]), np.array([.014, 1.20, .010]), np.array([.032, 1.165, .030])], 2); A("phrenic nerve", .0014, [f("C4"), np.array([.036, 1.45, .002]), np.array([.036, 1.40, .010]), np.array([.052, 1.33, .030]), np.array([.060, 1.27, .036]), np.array([.062, 1.235, .034])], 2)
    fem = np.array([.080, .905, .034]); fa = tube("^Left femoral artery", 8)
    for k in ("L2", "L3", "L4"): A("lumbar plexus", .0026, [canal(k), f(k), f(k) + [.018, -.018, .004], np.array([.056, .962, -.006]), fem], 1)
    A("lateral cutaneous nerve of thigh", .0014, [f("L2"), np.array([.062, 1.01, -.02]), np.array([.112, .962, .022]), np.array([.128, .86, .040]), np.array([.130, .74, .034]), np.array([.122, .62, .022])], 2); A("obturator nerve", .0020, [f("L3"), np.array([.036, .975, -.030]), np.array([.036, .90, .008]), np.array([.046, .84, .014]), np.array([.046, .76, .006]), np.array([.042, .68, -.004])], 2)
    for a, b in ((np.array([.112, .80, .030]), np.array([.120, .66, .022])), (np.array([.092, .78, .040]), np.array([.092, .62, .034])), (np.array([.078, .74, .036]), np.array([.066, .56, .022]))): A("muscular branch of femoral nerve", .0018, [fem, (fem + a) / 2 + [0, .01, .006], a, b], 2)
    A("saphenous nerve", .0022, [fem] + [p + [.006, 0, .002] for p in fa[1:7]] + [np.array([.043, .50, -.020]), np.array([.036, .43, -.026]), np.array([.040, .31, -.006]), np.array([.046, .19, -.002]), np.array([.043, .085, .004]), np.array([.054, .052, .040])], 2)
    gsf = np.array([.054, .925, -.084])
    for k in ("L4", "L5"): A("lumbosacral trunk", .0030, [canal(k), f(k), np.array([.034, .955, -.056]), gsf], 1)
    for y, z in ((.955, -.070), (.932, -.080), (.910, -.086)): A("sacral plexus", .0028, [np.array([.004, y + .012, z - .004]), np.array([.020, y, z]), gsf], 1)
    pop = np.array([.080, .535, -.054]); A("sciatic nerve", .0085, [gsf, np.array([.082, .872, -.078]), np.array([.089, .80, -.062]), np.array([.088, .70, -.052]), np.array([.084, .60, -.052]), pop])
    pt = tube("^Left posterior tibial artery", 9); mm = np.array([.047, .076, -.034]); A("tibial nerve", .0062, [pop, np.array([.078, .455, -.064]), np.array([.076, .395, -.056])] + [p + [.006, 0, -.003] for p in pt[1:7]] + [mm])
    toe = lambda n: cen(f"^Distal phalanx of left {n}$"); tn = [t for t in ("big toe", "great toe", "second toe", "third toe", "fourth toe", "fifth toe", "little toe") if find(f"^Distal phalanx of left {t}$")]
    mpn, lpn = np.array([.064, .030, .008]), np.array([.088, .026, .000])
    A("medial plantar nerve", .0030, [mm, np.array([.052, .048, -.018]), mpn], 1); A("lateral plantar nerve", .0028, [mm, np.array([.058, .036, -.020]), lpn], 1)
    for j, t in enumerate(tn): q = toe(t); s = mpn if j < 3 else lpn; A("plantar digital nerve", .0013, [s, s + (q - s) * .5 + [0, .004, 0], q + [0, -.003, 0]], 2)
    cf = np.array([.121, .402, -.030]); A("common fibular nerve", .0044, [pop, np.array([.096, .475, -.058]), np.array([.112, .428, -.050]), cf]); at_ = tube("^Left anterior tibial artery", 8); dp = tube("^Left dorsalis pedis artery", 4)
    A("deep fibular nerve", .0026, [cf, np.array([.112, .372, -.010])] + [p + [.004, 0, .002] for p in at_[2:]] + [p + [.003, .002, 0] for p in dp] + [toe(tn[0]) + [.010, .010, -.02]], 1)
    sf = np.array([.103, .115, .004]); A("superficial fibular nerve", .0024, [cf, np.array([.121, .33, -.020]), np.array([.117, .22, -.008]), sf], 1)
    for t in tn[1:4]: q = toe(t); A("dorsal digital nerve", .0012, [sf, np.array([.094, .066, .030]) * .5 + (sf + q) / 4, q + [0, .010, -.006]], 2)
    A("sural nerve", .0018, [np.array([.078, .44, -.066]), np.array([.084, .36, -.082]), np.array([.092, .24, -.074]), np.array([.104, .10, -.062]), np.array([.111, .055, -.040]), np.array([.114, .024, .020])], 2)
    if twigs:                                                          # small branches: they leave at a sharp angle, always away from the centre, and divide once or twice
        rg = np.random.default_rng(seed); lim = dict(sciatic=(.05, 9), tibial=(.036, 11), saphenous=(.034, 11), femoral=(.045, 5), obturator=(.036, 4), fibular=(.030, 8), sural=(.026, 6), median=(.026, 9), ulnar=(.024, 9), radial=(.028, 9), musculo=(.024, 6), intercostal=(.020, 5), lateral=(.034, 5), axillary=(.03, 4))
        def grow(p, d, l, w, lv, depth):
            q = [p]; d = d / np.linalg.norm(d); b = rg.normal(size=3) * .5
            for s in range(5): d = d + b * .18 + rg.normal(size=3) * .10; d /= np.linalg.norm(d); q.append(q[-1] + d * l / 5)
            O.append(dict(n="twig", w=w, p=spl(q, 3), lv=3, side=0))
            if depth:
                for _ in range(2): j = rg.integers(2, 5); e = d + rg.normal(size=3) * .75; grow(q[j], e, l * .55, w * .62, 3, depth - 1)
        for o in [o for o in O[left:]]:
            k = next((v for q, v in lim.items() if q in o["n"]), None)
            if not k or "plexus" in o["n"]: continue
            P = o["p"]; S = np.r_[0, np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]
            for j in range(k[1]):
                u = (j + .35 + .5 * rg.random()) / k[1]; i = min(np.searchsorted(S, u * S[-1]), len(P) - 2); t = P[i + 1] - P[i]; t /= np.linalg.norm(t) + 1e-9; n = rg.normal(size=3); n -= (n @ t) * t; n /= np.linalg.norm(n); grow(P[i], t + n * (.65 + .4 * rg.random()), k[0] * (.6 + .7 * rg.random()), o["w"] * .15 + .0005, 3, 1 if k[0] > .024 else 0)
    L = O[left:]; [o.update(side=1) for o in L]; return O[:left] + L + [dict(o, p=o["p"] * [-1, 1, 1], side=-1) for o in L]


# ---------------------------------------------------------------- poses
def Rx(a): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); return np.array([[1, 0, 0], [0, c, -s], [0, s, c]])
def Ry(a): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]])
def Rz(a): c, s = np.cos(np.radians(a)), np.sin(np.radians(a)); return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]])
sst = lambda x, a, b: (lambda u: u * u * (3 - 2 * u))(np.clip((x - a) / (b - a), 0, 1))
class Pose:
    """turn: joint -> 3x3 matrix (relative to the parent). Joints: pelvis, lumbar, thorax, neck, head, hipL, kneeL, ankleL, shoulderL, elbowL, wristL (and R)"""
    J = dict(pelvis=(0, .94, -.04), lumbar=(0, 1.02, -.035), thorax=(0, 1.13, -.045), neck=(0, 1.44, -.045), head=(0, 1.545, -.025)); LIMB = dict(hip=(.088, .885, -.020), knee=(.079, .468, -.026), ankle=(.070, .070, -.028), shoulder=(.158, 1.392, -.028), elbow=(.216, 1.112, -.026), wrist=(.258, .884, .016), digits=(.262, .806, .038))
    PAR = dict(pelvis=None, lumbar="pelvis", thorax="lumbar", neck="thorax", head="neck", hip="pelvis", knee="hip", ankle="knee", shoulder="thorax", elbow="shoulder", wrist="elbow", digits="wrist")
    def __init__(s, **turn):
        s.M = {}; s.turn_ = turn
        for sd, sg in (("", 0), ("L", 1), ("R", -1)):
            for j, par in s.PAR.items():
                limb = j in s.LIMB
                if limb != bool(sd): continue
                c = np.array(s.LIMB[j], float) * [sg, 1, 1] if limb else np.array(s.J[j]); R = turn.get(j + sd, np.eye(3)); T = np.eye(4); T[:3, :3] = R; T[:3, 3] = c - R @ c; pk = None if par is None else par + (sd if par in s.LIMB else ""); s.M[j + sd] = (s.M[pk] if pk else np.eye(4)) @ T
        for sd, sg in (("L", 1), ("R", -1)):                              # the kneecap glides in its groove: it turns a little more than half as far as the shin
            c = np.array(s.LIMB["knee"], float) * [sg, 1, 1]; R = Rot.from_rotvec(Rot.from_matrix(turn.get("knee" + sd, np.eye(3))).as_rotvec() * .56).as_matrix(); T = np.eye(4); T[:3, :3] = R; T[:3, 3] = c - R @ c - R @ (np.array([0, -.008, .038]) * .42 * np.sin(np.linalg.norm(Rot.from_matrix(R).as_rotvec()))); s.kc = getattr(s, "kc", {}); s.kc["patella" + sd] = s.M["hip" + sd] @ T
        s.names = list(s.M); s.A = np.stack([s.M[k] for k in s.names])
    def weights(s, P):
        x, y, z = np.abs(P[:, 0]), P[:, 1], P[:, 2]; W = np.zeros((len(P), len(s.names))); ix = s.names.index; edge = np.interp(y, [.70, .90, 1.02, 1.10, 1.20, 1.27, 1.34, 1.42], [.195, .193, .178, .163, .146, .134, .128, .128]); wa = sst(x, edge - .004 - .012 * (y > 1.24), edge + .006 + .022 * (y > 1.24)) * (y < 1.47); sd = np.where(P[:, 0] >= 0, "L", "R")
        # the trunk
        t = 1 - wa; a, b, c, d = sst(y, .965, 1.05), sst(y, 1.07, 1.18), sst(y, 1.41, 1.47), sst(y, 1.515, 1.565); W[:, ix("pelvis")] = t * (1 - a); W[:, ix("lumbar")] = t * a * (1 - b); W[:, ix("thorax")] = t * b * (1 - c); W[:, ix("neck")] = t * c * (1 - d); W[:, ix("head")] = t * d
        for S in "LR":
            m = sd == S; hy = .905 - .55 * np.clip(x - .085, -.06, .08); h = (1 - sst(y, hy - .055, hy + .045)) * m * t; h = np.where(y < .80, m * t, h); k = 1 - sst(y, .405, .490); q = 1 - sst(y - .35 * (z + .028), .050, .090); wp = W[:, ix("pelvis")].copy(); W[:, ix("pelvis")] = np.where(m, wp * (1 - h), wp); g = np.where(m, wp * h, 0); W[:, ix("hip" + S)] = g * (1 - k); W[:, ix("knee" + S)] = g * k * (1 - q); W[:, ix("ankle" + S)] = g * k * q
            u = (y * .977 + (x - .216) * -.21); e = 1 - sst(u, 1.055, 1.120); w = 1 - sst(u, .845, .885); f_ = (1 - sst(u, .770, .800)) * (np.abs(P[:, 0]) < .30); g = wa * m; W[:, ix("shoulder" + S)] = g * (1 - e); W[:, ix("elbow" + S)] = g * e * (1 - w); W[:, ix("wrist" + S)] = g * e * w * (1 - f_); W[:, ix("digits" + S)] = g * e * w * f_
        return W / (W.sum(1, keepdims=True) + 1e-12)
    BONE = [("femur", "hip"), ("patella$", "patella"), ("tibia$|fibula$", "knee"), ("calcaneus|talus|navicular|cuboid|cuneiform bone|of (left|right) foot$|toe$|metatarsal", "ankle"), ("humerus$", "shoulder"), ("radius$|ulna$", "elbow"), ("of (left|right) hand$|metacarpal|scaphoid|lunate|triquetral|pisiform|trapez|capitate|hamate|thumb$", "wrist"), ("finger$", "digits"), ("hip bone|sacrum|coccyx", "pelvis")]
    def rigid(s, i):
        p = PARTS[i]
        if p["system"] != "skeletal": return None
        n = p["name"]; sd = "L" if re.search("left", n, re.I) else "R"
        for r, j in s.BONE:
            if re.search(r, n, re.I): return j if j == "pelvis" else j + sd
        c = verts(i).mean(0); return "head" if c[1] > 1.50 and not re.search("vertebra|^Atlas|^Axis|yoid|rytenoid|picoid|ornicul|uneiform cart", n) else None
    def move(s, P): W = s.weights(P); H = np.c_[P, np.ones(len(P))]; return np.einsum("nj,jab,nb->na", W, s.A, H)[:, :3]
    def __call__(s, i):
        V, F = mesh(i); r = s.rigid(i)
        if r is not None: M = s.kc[r] if r in s.kc else s.M[r]; return V @ M[:3, :3].T + M[:3, 3], F
        if PARTS[i]["system"] == "skeletal":                              # vertebrae, ribs: whole pieces
            M = np.einsum("j,jab->ab", s.weights(verts(i).mean(0)[None])[0], s.A); U, _, Vt = np.linalg.svd(M[:3, :3]); c = verts(i).mean(0); return (V - c) @ (U @ Vt).T + (M @ np.r_[c, 1])[:3], F
        return s.move(V), F
    def turn(s, i, D): V, _ = mesh(i); W = s.weights(V); d = np.einsum("nj,jab,nb->na", W, s.A[:, :3, :3], D); return d / (np.linalg.norm(d, axis=1, keepdims=True) + 1e-12)


def seated():
    """Lin on the floor, his back against the bed: he has slid down a little, the sick right leg half stretched on its heel, the left foot flat, both hands at the right knee"""
    from scipy.optimize import minimize
    k = dict(pelvis=Rx(-24), lumbar=Rx(16), thorax=Rx(21), neck=Rx(12), head=Rx(13), hipR=Rx(-95) @ Rz(5), kneeR=Rx(68), ankleR=Rx(6), hipL=Rx(-120) @ Rz(-9), kneeL=Rx(137), ankleL=Rx(6)); p = Pose(**k); at = lambda P, q: P.move(np.array([q], float))[0]
    kn = (p.M["kneeR"] @ np.r_[np.array(Pose.LIMB["knee"]) * [-1, 1, 1], 1])[:3]; kl = (p.M["kneeL"] @ np.r_[np.array(Pose.LIMB["knee"]), 1])[:3]; tr = kn + [-.020, .020, .105]; tl = kl + [-.030, -.020, .085]          # his right hand clasps the sick shin below the knee, his left lies over the other knee
    def arm(S, sg, goal, x0):
        f = lambda v: Pose(**k, **{"shoulder" + S: Rx(v[0]) @ Rz(v[1]) @ Ry(v[2]), "elbow" + S: Rx(v[3])}); h = np.array([sg * .262, .845, .025]); cost = lambda v: ((at(f(v), h) - goal) ** 2).sum() * 1e4 + .0006 * ((np.array(v) - x0) ** 2).sum() + .05 * max(v[3] + 12, 0) ** 2
        v = minimize(cost, x0, method="Nelder-Mead", options=dict(maxiter=900, xatol=.05, fatol=1e-3)).x; return {"shoulder" + S: Rx(v[0]) @ Rz(v[1]) @ Ry(v[2]), "elbow" + S: Rx(v[3])}
    k.update({**arm("R", -1, tr, np.array([-42., -4., 0., -30.])), **arm("L", 1, tl, np.array([-50., 8., 0., -34.]))}); return Pose(**k, wristR=Rx(46), wristL=Rx(44), digitsR=Rx(52), digitsL=Rx(48))


def lungs():
    """front view outlines (x, y) in metres of his right and left lung with the fissures: apex 2.5 cm above the inner third of the clavicle, front borders behind the sternum, cardiac notch on the left, lower border from the 6th rib in front to the 8th at the side"""
    R = [(-.030, 1.437), (-.046, 1.432), (-.064, 1.408), (-.084, 1.374), (-.101, 1.330), (-.113, 1.280), (-.120, 1.228), (-.122, 1.180), (-.114, 1.170), (-.096, 1.195), (-.076, 1.212), (-.052, 1.216), (-.030, 1.208), (-.016, 1.206), (-.012, 1.230), (-.010, 1.280), (-.009, 1.330), (-.012, 1.372), (-.017, 1.408)]
    L = [(.030, 1.437), (.046, 1.432), (.064, 1.408), (.084, 1.374), (.101, 1.330), (.113, 1.280), (.120, 1.228), (.122, 1.176), (.114, 1.166), (.098, 1.186), (.082, 1.200), (.066, 1.200), (.054, 1.196), (.050, 1.206), (.060, 1.222), (.062, 1.246), (.052, 1.270), (.034, 1.292), (.016, 1.308), (.010, 1.335), (.012, 1.372), (.017, 1.408)]
    return dict(R=np.array(R), L=np.array(L), fR=[np.array([(-.116, 1.268), (-.086, 1.281), (-.050, 1.288), (-.010, 1.291)]), np.array([(-.118, 1.262), (-.100, 1.240), (-.080, 1.222), (-.060, 1.214)])], fL=[np.array([(.114, 1.276), (.100, 1.246), (.084, 1.220), (.068, 1.200)])])
