"""AACHEN 1374, the dancing leg: python3 build_leg.py  ->  ../data/at_an_leg.js      (ATLAS=<ashemag/human-atlas>/public/models; needs numpy numba opencv-python scikit-image scipy)
The left leg from its outer side and a little from behind, knee bent 58 degrees (the middle of what the dance asks for). Every muscle is laid flat ALONE, so that nothing is missing behind it when it moves;
v = how light the place is, u = how fleshy (0 sinew .. 9 belly) for every point of a fibre."""
import sys, os, json
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from body import *
from vector import *
OUT = os.environ.get("OUT", os.path.join(os.path.dirname(os.path.abspath(__file__)), "../data")); S = 2600
P = Pose(kneeL=Rx(58), ankleL=Rx(-6)); VW = View(yaw=-100, s=S, c=(.09, .52, -.16), w=1700, h=2700)
RX = [("sartorius", 6), ("gracilis", 7), ("semimembranosus", 6), ("adductor magnus", 7), ("vastus medialis", 6), ("femur$", 0), ("tibialis posterior", 7), ("flexor hallucis longus", 7), ("tibia$", 0), ("fibula$", 0), ("popliteus", 7),
      ("Medial head of left gastrocnemius", 5.5), ("soleus", 5.5), ("calcaneal tendon", 5), ("Lateral head of left gastrocnemius", 5.5), ("semitendinosus", 6), ("Short head of left biceps femoris", 6), ("extensor hallucis longus", 6), ("Long head of left biceps femoris", 5.5),
      ("vastus intermedius", 7), ("rectus femoris", 5.5), ("vastus lateralis", 5.5), ("tibialis anterior", 5.5), ("extensor digitorum longus", 5.5), ("fibularis tertius", 6), ("fibularis brevis", 6), ("fibularis longus", 5.5), ("patella$", 0), ("gluteus medius", 6), ("gluteus maximus", 6), ("tensor fasciae", 5), ("iliotibial tract", 5),
      ("abductor hallucis$", 7), ("flexor hallucis brevis$", 7), ("calcaneus|talus|navicular|cuboid|cuneiform bone|metatarsal bone$", 0), ("phalanx of left .*toe", 0), ("plantar interosseous of left foot", 7), ("flexor digitorum brevis$", 6), ("small saphenous vein", 0)]
L_ = np.array((-.50, .58, .64)); L_ /= np.linalg.norm(L_)
def one(ix, fib):
    D = plate(ix, VW, P, fib=fib or 7, ao=(8., 1e9), light=tuple(L_), rim=(.92, .15, -.05)); idm, zb, n = buffers(ix, VW, P); n = np.stack([cv2.GaussianBlur(n[..., a].astype(np.float32), (0, 0), 5) for a in range(3)], -1); n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-9; s = n @ L_
    fg = (idm > 0).astype(np.float32); dist = cv2.distanceTransform((fg > 0).astype(np.uint8), cv2.DIST_L2, 5)
    for d in D:
        if not d.get("f"): continue
        V, F = P(d["i"]); _, th = flow(d["i"]); uu = np.zeros(idm.shape); g = np.zeros((len(V), 2)); a, b = np.zeros(idm.shape), np.zeros(idm.shape); rast_dir(VW(V), F, g, th, d["i"] + 1, idm, zb, a, b, uu); uu = cv2.GaussianBlur((uu * (idm == d["i"] + 1)).astype(np.float32), (0, 0), 6) / np.maximum(cv2.GaussianBlur((idm == d["i"] + 1).astype(np.float32), (0, 0), 6), 1e-3)
        q = lambda M, p: M[np.clip(p[:, 1].round().astype(int), 0, M.shape[0] - 1), np.clip(p[:, 0].round().astype(int), 0, M.shape[1] - 1)]
        K = []
        for p in d["f"]:                                                       # points every 14 pixels: enough to bend, enough to carry the tone
            T = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]
            if T[-1] < 24: continue
            m = max(3, int(T[-1] / 14)); t = np.linspace(0, T[-1], m); K.append(np.stack([np.interp(t, T, p[:, 0]), np.interp(t, T, p[:, 1])], 1))
        d["f"] = K; dig = lambda M, lo, hi: ["".join(str(int(v)) for v in np.clip((q(M, p) - lo) / (hi - lo) * 9.99, 0, 9)) for p in K]; d["v"] = dig(s, -.35, 1.); d["u"] = dig(uu, .04, .34)
    return D
parts = []
for rx, fib in RX:
    ix = [i for i in find(rx) if re.search("left", PARTS[i]["name"], re.I) and mesh(i)[0][:, 1].max() < 1.1 and not re.search("artery|nerve|branch|right", PARTS[i]["name"])]
    D = one(ix, fib); print(rx, [d["n"] for d in D][:3], sum(len(d.get("f", [])) for d in D)); parts += D
J = {k: VW(P.M[m][:3, :3] @ np.array(Pose.LIMB[k]) + P.M[m][:3, 3])[:2].round(1).tolist() for k, m in (("hip", "hipL"), ("knee", "kneeL"), ("ankle", "ankleL"))}; at = lambda rx, f: VW(np.concatenate([P(i)[0] for i in find(rx)]))[f]
cal = VW(P(find("^Left calcaneus$")[0])[0]); toe = VW(np.concatenate([P(i)[0] for i in find("Distal phalanx of left (big|second) toe")])); mt = VW(np.concatenate([P(i)[0] for i in find("^Left (first|second|third) metatarsal bone$")])); fo = VW(P.M["ankleL"][:3, :3] @ np.array([.09, .012, .10]) + P.M["ankleL"][:3, 3])[:2]
J["heel"] = VW((P.M["ankleL"] @ np.array([.075, .010, -.070, 1]))[:3])[:2].round(1).tolist(); J["ball"] = VW((P.M["ankleL"] @ np.array([.095, .010, .066, 1]))[:3])[:2].round(1).tolist(); J["tip"] = VW((P.M["ankleL"] @ np.array([.095, .010, .125, 1]))[:3])[:2].round(1).tolist()
for d in parts:
    if d["k"] == "b": d.pop("f", None)
data = dict(w=VW.w, h=VW.h, s=S, J=J, parts=[{**q, **{k: d[k] for k in ("v", "u") if d.get(k)}} for q, d in zip(pack(parts), parts)])
write(os.path.join(OUT, "at_an_leg.js"), "an_leg", data)
# the skin: everything together, a little wider, the hollows filled as fat and fascia fill them
ix = [i for i in range(len(PARTS)) if any(d["i"] == i for d in parts) and not re.search("iliotib|tensor", PARTS[i]["name"])]; idm, _, _ = buffers(ix, VW, P); m = (idm > 0).astype(np.uint8); [cv2.circle(m, (int(x), int(y)), int(r), 1, -1) for x, y, r in [(392, 1350, 46), (398, 1420, 58), (418, 1492, 60), (452, 1552, 54), (506, 1600, 40), (574, 1638, 31), (430, 1520, 58), (478, 1576, 47), (540, 1620, 35)]]; e = lambda r: cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * r + 1, 2 * r + 1)); m = cv2.morphologyEx(cv2.copyMakeBorder(m, 80, 80, 80, 80, cv2.BORDER_CONSTANT), cv2.MORPH_CLOSE, e(60)); m = cv2.dilate(m, e(11)); m = cv2.GaussianBlur(m.astype(np.float32), (0, 0), 14) > .5; sk = polys(m, np.array([-80, -80], np.float32), 1.2, 9000, 2.); sk = [max(sk, key=len)]
data["skin"] = enc(sk); write(os.path.join(OUT, "at_an_leg.js"), "an_leg", data)
