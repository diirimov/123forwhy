"""python3 build_hb.py [seat|low|lung ...] : the plates of the painter hb. Lin on the floor again, lit by the window in front of him and taken apart limb by limb; the chest looked into from below (a near eye: true perspective); lungs with their real lobes (the space between ribs, heart and diaphragm, cut along the fissures)"""
import sys, os, time
from build import *
from skimage.measure import marching_cubes
from scipy.spatial import ConvexHull
from scipy.ndimage import gaussian_filter, map_coordinates
from matplotlib.path import Path as MPath
SP = os.environ.get("SP", "/tmp"); N0 = len(PARTS); XM = {}
def add(name, system, V, F): PARTS.append(dict(name=name, system=system, chunk=-1)); i = len(PARTS) - 1; XM[i] = (np.asarray(V, float), np.asarray(F)); return i
def geo(i): return XM[int(i)] if int(i) in XM else mesh(i)


# ---------------------------------------------------------------- lungs
def dome(X, Z):
    """height of the upper face of the diaphragm over the floor plan"""
    import scipy.ndimage as nd
    V, F = mesh(find("^Diaphragm$")[0]); T = V[F]; w = np.array([(i, j, 6 - i - j) for i in range(7) for j in range(7 - i)]) / 6; a = np.einsum('ka,fab->fkb', w, T).reshape(-1, 3); h = X[1] - X[0]; D = np.full((len(X), len(Z)), -9.); ix = ((a[:, 0] - X[0]) / h).round().astype(int); iz = ((a[:, 2] - Z[0]) / h).round().astype(int); ok = (ix >= 0) & (ix < len(X)) & (iz >= 0) & (iz < len(Z)); np.maximum.at(D, (ix[ok], iz[ok]), a[ok, 1]); m = nd.binary_closing(D > 0, iterations=4); E = D[tuple(nd.distance_transform_edt(D < 0, return_distances=False, return_indices=True))]; return np.where(m, gaussian_filter(nd.median_filter(E, 5), 1.), -9.)
@functools.lru_cache(None)
def lobes(h=.0025):
    X, Y, Z = np.arange(-.150, .151, h), np.arange(1.090, 1.456, h), np.arange(-.135, .125, h); R = verts([i for i in BONES if re.search(r"(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth) (rib|costal cart)|sternum|manubrium", PARTS[i]["name"], re.I)]); G = np.zeros((len(X), len(Y), len(Z)), np.float32); gx, gz = np.meshgrid(X, Z, indexing="ij")
    from matplotlib.path import Path
    H = []
    for j, y in enumerate(Y):                                             # the room inside the ribs
        q = R[np.abs(R[:, 1] - y) < .011][:, [0, 2]]
        if len(q) < 30: H.append(None); continue
        q = q[ConvexHull(q).vertices]; c = q.mean(0); H.append(q); e = q[1:].tolist() + [q[0].tolist()]; e = np.array(e); d = np.full(gx.shape, 1e9); 
        for a, b in zip(q, e): t = b - a; l = np.hypot(*t) + 1e-12; n = np.array([-t[1], t[0]]) / l; d = np.minimum(d, (gx - a[0]) * n[0] + (gz - a[1]) * n[1])
        G[:, j] = d - .0085                                                        # distance from the inner side of the ribs
    top = np.array([[(x - (.032 if x > 0 else -.032)), z + .022] for x in X for z in Z]).reshape(len(X), len(Z), 2); cup = 1.440 - 6.5 * (top[..., 0] ** 2 + top[..., 1] ** 2)     # the dome of the tip above the first rib
    for j, y in enumerate(Y): G[:, j] = np.minimum(G[:, j], (cup - y) * .7)
    D = dome(X, Z); import scipy.ndimage as nd
    under = Y[None, :, None] < D[:, None, :] - .020 * np.clip((Z[None, None, :] + .01) / .03, 0, 1); G = np.minimum(G, nd.distance_transform_edt(~under) * h - .003)
    hv = verts(HEART + WALL + [i for i in GREAT if re.search("aorta|vena cava|trunk", PARTS[i]["name"], re.I)] + find("^(Trachea|Left main bronchus|Right main bronchus)$")); occ = np.zeros(G.shape, bool); q = ((hv - [X[0], Y[0], Z[0]]) / h).round().astype(int); ok = ((q >= 0) & (q < G.shape)).all(1); occ[tuple(q[ok].T)] = 1; far = nd.distance_transform_edt(~nd.binary_closing(occ, iterations=5)) * h; G = np.minimum(G, far - .004)
    vv = verts([i for i in BONES if re.search("thoracic vertebra", PARTS[i]["name"], re.I)]); occ[:] = 0; q = ((vv - [X[0], Y[0], Z[0]]) / h).round().astype(int); ok = ((q >= 0) & (q < G.shape)).all(1); occ[tuple(q[ok].T)] = 1; far = nd.distance_transform_edt(~nd.binary_closing(occ, iterations=4)) * h; G = np.minimum(G, far - .004)
    L = lungs(); xx, yy = np.meshgrid(X, Y, indexing="ij"); out = {}
    for S, sg in (("R", -1), ("L", 1)):
        P = L[S]; pd = np.full(xx.shape, 1e9); E = np.roll(P, -1, 0)
        for a, b in zip(P, E): t = b - a; u = np.clip(((xx - a[0]) * t[0] + (yy - a[1]) * t[1]) / (t @ t), 0, 1); pd = np.minimum(pd, np.hypot(xx - a[0] - u * t[0], yy - a[1] - u * t[1]))
        ins = Path(P).contains_points(np.c_[xx.ravel(), yy.ravel()]).reshape(xx.shape); sd = np.where(ins, pd, -pd); g = G.copy(); g = np.minimum(g, (sg * X - .010)[:, None, None])
        for k, z in enumerate(Z):
            w = float(np.clip((z - .010) / .030, 0, 1)); g[:, :, k] = np.minimum(g[:, :, k], sd + (1 - w) * .055)      # its border as drawn in front; behind, it reaches lower and further in
            g[:, :, k] = np.minimum(g[:, :, k], (Y - (1.158 + .16 * min(z, 0)) + .0008 * 0)[None, :] * .8)
        op = nd.binary_opening(g > 0, iterations=1); lb, nl = nd.label(op); keep = lb == (1 + np.argmax(nd.sum(op, lb, range(1, nl + 1)))); g = np.where(nd.binary_dilation(keep, iterations=1), g, np.minimum(g, -.001)); g = nd.grey_closing(np.clip(g, -.02, .02), 5); g = gaussian_filter(g, 1.5); zz = Z[None, None, :]; YY = Y[None, :, None]; XX = X[:, None, None]; w = .0025 * np.sin(XX * 95 + zz * 40) + .0015 * np.sin(zz * 130); ob = (YY - (1.288 - .98 * zz) + w) * .714; hz = YY - (1.296 + .10 * zz) + .003 * np.sin(XX * 70 + 1); gp = .0011
        for nm, c in ({"Superior lobe of right lung": np.minimum(ob, hz) - gp, "Middle lobe of right lung": np.minimum(ob, -hz) - gp, "Inferior lobe of right lung": -ob - gp} if S == "R" else {"Superior lobe of left lung": ob - gp, "Inferior lobe of left lung": -ob - gp}).items():
            f = gaussian_filter(np.minimum(g, c), .8); V, F, _, _ = marching_cubes(f, 0); V = V * h + [X[0], Y[0], Z[0]]; out[nm] = (V, F[:, ::-1])
    return out
def lungparts():
    if not any("lobe" in PARTS[i]["name"] for i in XM):
        for n, (V, F) in lobes().items(): add(n, "respiratory", V, F)
    return [i for i in XM if "lobe" in PARTS[i]["name"]]
def liver():
    """the atlas hides the liver under the names of its segments; here they are one organ"""
    i = next((k for k in XM if PARTS[k]["name"] == "Liver"), None)
    if i is None:
        V, F, n = [], [], 0
        for k in find("^Hepatovenous segment|^Caudate lobe of liver"): a, b = mesh(k); V.append(a); F.append(b + n); n += len(a)
        i = add("Liver", "endocrine", np.concatenate(V), np.concatenate(F))
    return [i]
class Eye(View):
    """a near eye (perspective): eye e looks at q, f pixels at a distance of one metre"""
    def __init__(v, e, q, f, w, h, roll=0, cy=.5):
        e, q = np.array(e, float), np.array(q, float); fw = (q - e) / np.linalg.norm(q - e); r = np.cross(fw, [0, 1, 0]); r /= np.linalg.norm(r); u = np.cross(r, fw); a = np.radians(roll); r, u = r * np.cos(a) + u * np.sin(a), u * np.cos(a) - r * np.sin(a); v.R = np.stack([r, u, -fw]); v.e, v.f, v.w, v.h, v.cy = e, f, w, h, cy; v.s = f / np.linalg.norm(q - e); v.c = q
    def __call__(v, P): q = (np.asarray(P, float) - v.e) @ v.R.T; d = np.maximum(-q[..., 2], .02); return np.stack([v.w / 2 + v.f * q[..., 0] / d, v.h * v.cy - v.f * q[..., 1] / d, q[..., 2] * v.s], -1)
RIBS = [i for i in BONES if re.search("rib$|sternum|manubrium|xiphoid|costal|thoracic vertebra|lumbar|inferior cervical|seventh cervical", PARTS[i]["name"], re.I)]
CUTY = 1.318
def lowcut(C, i):
    """the front wall is taken off below the third rib, so that one looks in"""
    n = PARTS[i]["name"]
    if i not in RIBS and "ntercostal" not in n or re.search("vertebra", n): return np.ones(len(C), bool)
    if re.search("(first|second|third) (rib|costal)|manubrium", n, re.I): return np.ones(len(C), bool)
    if "sternum" in n: return C[:, 1] > CUTY
    return C[:, 2] < .012
def section(i, c, n, view, eps=.7):
    """the cut face of structure i in the plane through c with normal n, on the paper"""
    V, F = geo(i); h = (V - c) @ n; im = np.zeros((view.h, view.w), np.uint8); k = 0
    for t in F[(h[F].min(1) < 0) & (h[F].max(1) >= 0)]:
        q = [V[t[j]] + (V[t[(j + 1) % 3]] - V[t[j]]) * h[t[j]] / (h[t[j]] - h[t[(j + 1) % 3]]) for j in range(3) if (h[t[j]] < 0) != (h[t[(j + 1) % 3]] < 0)]
        if len(q) == 2: k += 1; cv2.line(im, *[tuple(int(e) for e in np.round(view(x)[:2])) for x in q], 255, 2)
    if not k: return []
    o = np.pad(im, 1).copy(); cv2.floodFill(o, None, (0, 0), 255); return polys(((o == 0)[1:-1, 1:-1]) | (im > 0), np.zeros(2, np.float32), eps, 20)
LOWK = 1.4; LOWV = Eye((-.018, 1.112, .285), (.013, 1.296, 0), 2350 * LOWK, 1960, 2000, 3)
def low():
    v = LOWV; L = lungparts(); K = dict(geo=geo, light=(.35, .72, .60), rim=(-.75, -.60, .1)); W_ = lambda n, **k: write(OUT + f"/at_hb_{n}.js", f"hb_{n}", D(v, **k)); front = [i for i in RIBS if not re.search("vertebra", PARTS[i]["name"])]; up = [i for i in front if re.search("(first|second|third) (rib|costal)|manubrium|sternum", PARTS[i]["name"], re.I)]; rest = [i for i in front if i not in up]; isrib = lambda i: PARTS[i]["name"].endswith("rib"); ZB = {i: float(verts(i)[np.argmax(np.abs(verts(i)[:, 0])), 2]) for i in up if isrib(i)}; print(ZB)
    fr = lambda C, i: lowcut(C, i) & ((C[:, 2] > ZB[i] + .012) if isrib(i) else np.ones(len(C), bool)); bk = lambda C, i: (C[:, 2] <= ZB[i] + .014) if i in up else lowcut(C, i)
    cut = [dict(n=PARTS[i]["name"], p=enc(section(i, np.array([0, CUTY, 0]), np.array([0, 1., 0]), v))) for i in up if "sternum" in PARTS[i]["name"]]
    W_("low_front", parts=pack([dict(d, p=[max(d["p"], key=lambda q: cv2.contourArea(q.astype(np.float32)))]) for d in plate(up, v, clip=fr, least=900, **K)]), cut=[c for c in cut if c["p"]]); W_("low_back", parts=T([i for i in RIBS if i not in up] + [i for i in up if isrib(i)] + find("intercostal"), v, clip=bk, fib=9, **K)); W_("low_lung", parts=T(L, v, ao=(26., 26.), **K)); org = HEART + WALL + GREAT + CORA + CORV + [i for i in AIR if re.search("^(Trachea|Left main|Right main)", PARTS[i]["name"])]; W_("low_org", parts=T(org, v, ao=(20., 26.), **K), sil=enc(outline(HEART + WALL, v)))
    W_("low_lungf", parts=pack([d for d in plate(L + org, v, ao=(26., 26.), fib=0, **K) if "lobe" in d["n"]])); W_("low_dia", parts=T(find("^Diaphragm$"), v, fib=9, **K))
def lung():
    """the chest from the front, the same paper as chest_*: lungs, front and back of the rib cage apart, bronchi without their stumps"""
    v = View(0, 0, 4600, (0, 1.285, 0), 1500, 1700); L = lungparts(); LG = dict(light=(-.45, .62, .64)); write(OUT + "/at_hb_lung.js", "hb_lung", D(v, parts=T(L, v, geo=geo, ao=(26., 30.), **LG)))
    rib = [i for i in BONES if re.search("(rib|sternum|manubrium|xiphoid process|costal cartilage|clavicle)$|manubrium", PARTS[i]["name"], re.I)]; low = [i for i in rib if re.search("eleventh|twelfth", PARTS[i]["name"], re.I)]; va = View(0, 0, 4600, (0, 1.198, 0), 1500, 2500); GUT = [i for i in range(len(PARTS)) if PARTS[i]["system"] == "digestive" and re.search("^(Ascending|Descending|Transverse) colon|ileum|jejun|^Stomach|^Duodenum", PARTS[i]["name"])]; write(OUT + "/at_hb_ch_gut.js", "hb_ch_gut", D(va, parts=T(GUT + liver() + find("^Gallbladder|kidney$|^Spleen$") + find("quadratus lumborum|psoas major|iliacus") + [i for i in BONES if re.search("hip bone|sacrum|lumbar vert", PARTS[i]["name"], re.I)], va, fib=9, geo=geo, **LG))); isrib = lambda i: PARTS[i]["name"].endswith("rib"); ZB = {i: float(verts(i)[np.argmax(np.abs(verts(i)[:, 0])), 2]) for i in rib if isrib(i)}
    fr = lambda C, i: (C[:, 2] > ZB[i] - .004) if i in ZB else np.ones(len(C), bool); bk = lambda C, i: (C[:, 2] <= ZB[i] + .004) if i in ZB else np.ones(len(C), bool); big = lambda A: pack([dict(d, p=[max(d["p"], key=lambda q: cv2.contourArea(q.astype(np.float32)))]) for d in A])
    write(OUT + "/at_hb_ch_front.js", "hb_ch_front", D(v, parts=big(plate([i for i in rib if i not in low], v, clip=fr, least=300, **LG)))); write(OUT + "/at_hb_ch_back.js", "hb_ch_back", D(v, parts=T([i for i in rib if isrib(i)] + [i for i in BONES if re.search("thoracic vertebra|scapula|lumbar vertebra", PARTS[i]["name"], re.I)] + find("intercostal", "muscular"), v, clip=bk, fib=9, **LG)))
def limb(P, i):
    n = PARTS[i]["name"]; w = P.weights(verts(i).mean(0)[None])[0]; j = P.names[int(np.argmax(w))]
    if re.search("clavicle|scapula|deltoid|pector|latissimus|trapez|serratus|hip bone|sacrum|gluteus|psoas|iliacus|teres|spinatus|subscap", n, re.I): return "trunk"
    return "leg" + j[-1] if re.match("hip|knee|ankle|patella", j) else "arm" + j[-1] if re.match("shoulder|elbow|wrist|digits", j) else "trunk"
HAND = dict(armR=(640, [(660, 1003), (590, 950), (520, 868), (440, 783), (360, 706), (290, 652), (222, 626), (160, 645), (122, 700), (122, 765), (165, 815), (240, 850), (310, 900), (390, 975), (480, 1052), (580, 1118), (660, 1142)]), armL=(690, [(710, 1008), (600, 1012), (510, 965), (440, 870), (400, 770), (350, 700), (300, 720), (285, 800), (310, 900), (370, 1010), (460, 1095), (560, 1150), (710, 1118)]), legR=(500, [(520, 1246), (440, 1285), (360, 1335), (280, 1400), (220, 1490), (210, 1590), (260, 1680), (340, 1735), (420, 1722), (480, 1650), (520, 1605)]), legL=(560, [(580, 1010), (500, 1100), (420, 1210), (350, 1310), (290, 1420), (280, 1540), (330, 1660), (420, 1715), (480, 1700), (520, 1650), (545, 1570), (580, 1500)])); HAND_Y = {}
def seat():
    P = seated(); V = np.concatenate([P(i)[0] for i in BONES]); c = (V.min(0) + V.max(0)) / 2; v = View(74, 0, 2800, c, 2940, 3220); LG = dict(light=(.52, .56, .64), rim=(-.90, .10, -.05)); K = dict(geo=P, **LG); L = lungparts(); W_ = lambda n, **k: write(OUT + f"/at_hb_{n}.js", f"hb_{n}", D(v, **k)); G = {}
    for i in BONES + TEETH + MUSC + [i for i in SINEW if not re.search("iliotibial|linea|arch", PARTS[i]["name"], re.I)]: G.setdefault(limb(P, i), []).append(i)
    sk = find("^Skin$")[0]; SV, SF = mesh(sk); w = P.weights(SV); fw = np.stack([w[:, [k for k, n in enumerate(P.names) if re.match(r, n)]].sum(1) for r in ("(hip|knee|ankle)R", "(hip|knee|ankle)L", "(shoulder|elbow|wrist|digits)R", "(shoulder|elbow|wrist|digits)L")], 1)[SF].mean(1)
    pj = lambda n: P.M[n + "R"] if 0 else None; jt = lambda n, S: (P.M[n + S] @ np.r_[np.array(P.LIMB[n]) * [1 if S == "L" else -1, 1, 1], 1])[:3]; PV = P.move(SV); FC = PV[SF].mean(1)
    def arm(S):
        """the skin near the armpit hangs like a web when the arm is moved: only what lies round the bone stays"""
        a, b, c = jt("shoulder", S), jt("elbow", S), jt("wrist", S); t = np.clip((FC - a) @ (b - a) / ((b - a) @ (b - a)), 0, 1); d = np.linalg.norm(FC - a - t[:, None] * (b - a), axis=1); u = np.clip((FC - b) @ (c - b) / ((c - b) @ (c - b)), 0, 1); e = np.linalg.norm(FC - b - u[:, None] * (c - b), axis=1); return (d < .066 - .016 * t) | (e < .055) | (t >= .999)
    def smooth_sil(k, m):
        idm, _, _ = buffers([sk], v, P, lambda C, i: m); q = (idm > 0).astype(np.uint8); el = lambda n: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (n, n))
        if k == "trunk":
            cs, _ = cv2.findContours(q, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE); q[:] = 0; cv2.drawContours(q, [max(cs, key=cv2.contourArea)], -1, 1, -1); w = q.copy(); w[:1230] = 0; w = np.pad(w, 300, mode="edge"); w = cv2.morphologyEx(cv2.morphologyEx(w, cv2.MORPH_CLOSE, el(211)), cv2.MORPH_OPEN, el(151))[300:-300, 300:-300]; q[1330:] = w[1330:]
        else:
            if k[:3] == "arm":
                yy, xx = np.mgrid[:v.h, :v.w]; a, b, c = (v(jt(n, k[-1]))[:2] for n in ("shoulder", "elbow", "wrist")); keep = np.zeros(q.shape, bool)
                for p0, p1, r0, r1 in ((a, b, 175, 132), (b, c, 135, 100)): t = np.clip(((xx - p0[0]) * (p1 - p0)[0] + (yy - p0[1]) * (p1 - p0)[1]) / ((p1 - p0) @ (p1 - p0)), 0, 1); keep |= np.hypot(xx - p0[0] - t * (p1 - p0)[0], yy - p0[1] - t * (p1 - p0)[1]) < r0 + (r1 - r0) * t
                FG = fingers(k[-1]); q = ((q > 0) & keep).astype(np.uint8); kn = [f["p"][0] for f in FG]; hull = cv2.convexHull(np.array([[x + r * np.cos(e), y + r * np.sin(e)] for x, y, r in kn + [[*c, 72.]] for e in np.arange(8) * .785], np.float32).round().astype(np.int32)); cv2.fillPoly(q, [hull], 1)
                for f in FG:
                    for (x0, y0, r0), (x1, y1, r1) in zip(f["p"][:-1], f["p"][1:]):
                        for u in np.linspace(0, 1, 24): cv2.circle(q, (int(x0 + (x1 - x0) * u), int(y0 + (y1 - y0) * u)), int(r0 + (r1 - r0) * u), 1, -1)
                np.savez(SP + f"/hb/{k}.npz", a=a, b=b, c=c)
            q = cv2.morphologyEx(cv2.morphologyEx(q, cv2.MORPH_CLOSE, el(41 if k[:3] == "leg" else 9)), cv2.MORPH_OPEN, el(41 if k[:3] == "leg" else 27)); n, lb, st, _ = cv2.connectedComponentsWithStats(q); q = (lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
        if k in HAND:                                                     # the roots of the limbs, drawn by hand over the torn skin
            x0, H_ = HAND[k]; A = q.copy(); A[:, :int(x0 * 1.597)] = 0; A[int(HAND_Y.get(k, 9e3) * 1.597):, :] = q[int(HAND_Y.get(k, 9e3) * 1.597):, :]; cv2.fillPoly(A, [np.round(spl(np.array(H_ + H_[:1], float), 6) * 1.597).astype(np.int32)], 1); B = cv2.morphologyEx(A, cv2.MORPH_CLOSE, el(51)); xw = int(x0 * 1.597) + 160; q = A; q[:, :xw] = B[:, :xw]; n, lb, st, _ = cv2.connectedComponentsWithStats(q); q = (lb == 1 + np.argmax(st[1:, 4])).astype(np.uint8)
        return enc(polys(q > 0, np.zeros(2, np.float32), .7, 60, 2.5))
    def fingers(S):
        """the five fingers as chains of joints on the paper: knuckle, joints, tip (x, y, half width)"""
        side = "left" if S == "L" else "right"; O = []
        for f in ("thumb", "index finger", "middle finger", "ring finger", "little finger"):
            E = []; ph = [i for i in BONES if re.search("phalanx", PARTS[i]["name"], re.I) and re.search(side + " " + f, PARTS[i]["name"], re.I)]; ph.sort(key=lambda i: ("Prox", "Midd", "Dist").index(PARTS[i]["name"][:4]))
            for i in ph:
                Q = P(i)[0]; c = Q.mean(0); e = np.linalg.eigh(np.cov((Q - c).T))[1][:, 2]; t = (Q - c) @ e; a, b = Q[t < np.quantile(t, .12)].mean(0), Q[t > np.quantile(t, .88)].mean(0); prev = E[-1] if E else jt("wrist", S); E += [a, b] if np.linalg.norm(a - prev) < np.linalg.norm(b - prev) else [b, a]
            q = [E[0]] + [(E[k] + E[k + 1]) / 2 for k in range(1, len(E) - 1, 2)] + [E[-1] + (E[-1] - E[-2]) * .28]; w = np.linspace(.0098 if f == "thumb" else .0092, .0070, len(q)) * (.86 if "little" in f else 1.); p = v(np.array(q)); O.append(dict(n=f, z=float(p[:, 2].mean()), p=[[round(float(x), 1), round(float(y), 1), round(float(r * v.s), 1)] for (x, y, _), r in zip(p, w)]))
        return sorted(O, key=lambda o: o["z"])
    if os.environ.get('SIL'): cols = dict(legR=(0, 0, 255), legL=(0, 255, 255), armR=(0, 255, 0), armL=(255, 255, 0), trunk=(255, 80, 80)); im = np.zeros((v.h, v.w, 3), np.uint8)
    for j, k in enumerate(("legR", "legL", "armR", "armL", "trunk")):
        m = fw[:, j] > .22 if j < 4 else fw.max(1) < .80; m = m & arm(k[-1]) if k[:3] == "arm" else m; cl = lambda C, i, m=m: m; bones = [i for i in G[k] if i in set(BONES + TEETH)]; mus = [i for i in G[k] if i not in set(bones)]
        if os.environ.get('SIL'):
            for q in smooth_sil(k, m): cv2.polylines(im, [np.cumsum(np.array(q).reshape(-1, 2), 0).astype(np.int32)], True, cols[k], 4)
            if k == 'trunk': cv2.imwrite(SP + '/hb/sil.png', im)
            continue
        W_(f"s_{k}_skin", parts=T([sk], v, clip=cl, ao=(30., 40.), **K), sil=smooth_sil(k, m), **(dict(fing=fingers(k[-1])) if k[:3] == 'arm' else {})); W_(f"s_{k}_bone", parts=T(bones, v, **K)); W_(f"s_{k}_mus", parts=T(mus, v, fib=9, **K))
    g2 = type("G", (), {"__call__": lambda s, i: (P.move(XM[i][0]), XM[i][1]) if i in XM else P(i), "turn": lambda s, i, D: P.turn(i, D)})()
    if os.environ.get('SIL'): return
    GUT = [i for i in range(len(PARTS)) if PARTS[i]["system"] == "digestive" and re.search("^(Ascending|Descending|Transverse) colon|ileum|jejun|^Stomach|^Duodenum", PARTS[i]["name"])]; 
    W_("s_gut", parts=T(GUT + liver(), v, geo=g2, **LG)); W_("s_lung", parts=T(L, v, geo=g2, **LG)); W_("s_org", parts=T(ORG + GREAT + WALL + CORA + [i for i in AIR if re.search("^(Trachea|Left main|Right main)", PARTS[i]["name"])], v, fib=9, **K)); W_("s_brain", parts=T(BRAIN, v, **K)); W_("s_ves", parts=T(LIMBV, v, **K)); W_("s_nerv", parts=[], nerves=nv(v, BONES, P.move, geo=P))
if __name__ == "__main__" and sys.argv[1:] == ["proof"]:
    t = time.time(); L = lungparts(); PARTS[L[1]]["system"] = "nervous"; K = dict(clip=lowcut); quick(L + HEART + WALL + GREAT + CORA + AIR + find("^Diaphragm$") + RIBS, LOWV, geo, SP + "/hb/q_low.png", clip=lowcut); quick(HEART + WALL + GREAT + CORA + find("^Diaphragm$") + RIBS + find("intercostal"), LOWV, geo, SP + "/hb/q_lowb.png", clip=lowcut)
elif __name__ == "__main__":
    for n in sys.argv[1:] or ["low", "lung", "seat"]: t = time.time(); globals()[n](); print(n, round(time.time() - t), "s", flush=True)
