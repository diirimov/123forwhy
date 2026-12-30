"""AACHEN 1374, the brain from its left side in the outline of a head: python3 build_brain.py -> ../data/at_bn_brain.js
Parts of the cortex, cerebellum, brain stem, arteries with drawn shadows (vector.py); hx: strokes that run over a fold from its crest into the furrow, ha: strokes along the folds, fo: the leaves of the cerebellum; v: tone of every point; tm, oc: small maps of tone and depth; face: the outline of the head in profile"""
import sys, os, base64
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body import *
from vector import *
OUT = os.environ.get("OUT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../data")); S = 4300
VW = View(yaw=-90, s=S, c=(0, 1.585, -.028), w=1400, h=1560); L_ = np.array((-.42, .62, .66)); L_ /= np.linalg.norm(L_)
B = [i for i in find(r"gyrus|lobe$|lobule|^Cerebellum$|^Pons$|^Medulla oblongata$|^Midbrain$|insula|colliculus|occipital lobe") if PARTS[i]["system"] == "nervous" and verts(i)[:, 0].mean() > -.004 and "Right" not in PARTS[i]["name"] and "right" not in PARTS[i]["name"]]
A_ = [i for i in find(r"cerebral artery|central sulcus|angular gyrus|cerebellar artery|central branch|temporal branch|occipital branch|parietal branch|frontal branch") if PARTS[i]["system"] == "arterial" and verts(i)[:, 0].mean() > .004 and verts(i)[:, 1].min() > 1.5 and not re.search("Insular|Sphenoid|central branch|communicating", PARTS[i]["name"])]
D = plate(B, VW, fib=0, ao=(11., 9.), light=tuple(L_), rim=(.9, .2, -.05), tone=(.40, .02, .84)); idm, zb, n = buffers(B, VW); fg = idm > 0
n = np.stack([cv2.GaussianBlur(n[..., a].astype(np.float32), (0, 0), 3.0) for a in range(3)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; z = np.where(fg, zb, 0); f = lambda s: cv2.GaussianBlur(z.astype(np.float32), (0, 0), s) / np.maximum(cv2.GaussianBlur(fg.astype(np.float32), (0, 0), s), 1e-3); occ = np.clip((f(12) - z) / 11., -.6, 1.) * fg; tone = n @ L_ - .50 * np.maximum(occ, 0) - .12 * np.minimum(occ, 0)
q = lambda M, p: M[np.clip(p[:, 1].round().astype(int), 0, M.shape[0] - 1), np.clip(p[:, 0].round().astype(int), 0, M.shape[1] - 1)]; dig = lambda M, p, lo, hi: "".join(str(int(v)) for v in np.clip((q(M, p) - lo) / (hi - lo) * 9.99, 0, 9))
def field_lines(m, dx, dy, sep, minl, step, seed=1):
    dx, dy = (cv2.GaussianBlur(a.astype(np.float32), (0, 0), 2.4).astype(np.float64) for a in (dx, dy)); o = np.random.default_rng(seed).permutation(np.flatnonzero(m.ravel()))[:60000]; pts, st = trace(m, dx, dy, sep, minl, o); st = np.r_[st, len(pts)]; K = []
    for a, b in zip(st[:-1], st[1:]):
        p = pts[a:b]; T = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
        if T[-1] < minl: continue
        k = max(3, int(T[-1] / step)); t = np.linspace(0, T[-1], k); K.append(np.stack([np.interp(t, T, p[:, 0]), np.interp(t, T, p[:, 1])], 1))
    return K
HX, HA, FO = [], [], []
for i in np.unique(idm):
    if not i: continue
    m = idm == i; nm = PARTS[i - 1]["name"]
    if m.sum() < 300: continue
    er = cv2.erode(m.astype(np.uint8), np.ones((3, 3))) > 0
    if re.search("Cerebellum", nm): t = np.cross(n, np.array([.10, 1., .0])); FO += field_lines(er, t[..., 0], -t[..., 1], 3.0, 20, 11); continue
    if re.search("Pons", nm): t = np.cross(n, np.array([-.35, 1., 0.])); HA += field_lines(er, t[..., 0], -t[..., 1], 7, 20, 11); continue
    if re.search("Medulla|Midbrain", nm): HA += field_lines(er, np.full(m.shape, .16), np.full(m.shape, 1.), 7, 24, 11); continue
    gx, gy = cv2.Sobel(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 5), cv2.CV_32F, 1, 0), cv2.Sobel(cv2.GaussianBlur(z.astype(np.float32), (0, 0), 5), cv2.CV_32F, 0, 1); HX += field_lines(er, n[..., 0], -n[..., 1], 6.0, 13, 7); HA += field_lines(er, n[..., 1], n[..., 0], 8.5, 34, 11, 2)
c = 6; dn = lambda M: cv2.resize(M.astype(np.float32), (VW.w // c, VW.h // c), interpolation=cv2.INTER_AREA); by = lambda M, lo, hi: base64.b64encode(np.clip((dn(M) - lo) / (hi - lo) * 255, 0, 255).astype(np.uint8).tobytes()).decode()
sk = find("^Skin$")[0]; ids, _, _ = buffers([sk], VW); fc = polys(ids > 0, np.zeros(2, np.float32), 1.0, 9000, 2.); fc = [max(fc, key=len)]
ART = plate(A_, VW, fib=0, light=tuple(L_), least=8); vis = idm; keep = []
for d in ART:
    P = VW(verts(d["i"])); ok = [q2 for q2 in P if zb[int(np.clip(q2[1], 0, VW.h - 1)), int(np.clip(q2[0], 0, VW.w - 1))] < q2[2] + 14]
    if len(ok) > .4 * len(P): keep.append(d)
E9 = lambda L: [dict(p=enc([p])[0], v=dig(tone, p, -.45, 1.0)) for p in L]; SIL = polys(fg, np.zeros(2, np.float32), .8, 400, 1.)
data = dict(w=VW.w, h=VW.h, s=S, parts=pack(D), art=pack(keep), hx=[enc(HX), [dig(tone, p, -.45, 1.) for p in HX]], ha=[enc(HA), [dig(tone, p, -.45, 1.) for p in HA]], fo=[enc(FO), [dig(tone, p, -.45, 1.) for p in FO]], tm=dict(c=c, w=VW.w // c, h=VW.h // c, d=by(tone, -.45, 1.)), sil=enc(SIL), face=enc(fc))
print(len(HX), len(HA), len(FO), len(keep), [d["n"] for d in D][:40]); write(os.path.join(OUT, "at_bn_brain.js"), "bn_brain", data)
im = np.clip((tone + .45) / 1.45 * 255, 0, 255).astype(np.uint8); im = np.where(fg, im, np.where(ids > 0, 60, 20)).astype(np.uint8); im = cv2.cvtColor(im, cv2.COLOR_GRAY2BGR)
for L, col in ((HX, (90, 90, 230)), (FO, (90, 200, 90)), (HA, (230, 160, 60))):
    for p in L: cv2.polylines(im, [p.round().astype(np.int32)], False, col, 1)
if os.environ.get("PROOF"): cv2.imwrite(os.environ["PROOF"], im)
